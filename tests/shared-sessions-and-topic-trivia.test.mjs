import test from "node:test";
import assert from "node:assert/strict";
import { makeInitialState } from "../src/engine.js";
import { games } from "../src/drinking/content.js";
import { advance, createDrinking, drawTurn } from "../src/drinking/game.js";
import { drinkingLocale } from "../src/drinking/locale.js";
import { renderDrinking } from "../src/drinking/view.js";

const players = ["John", "Asha", "Liv", "Sam"];
const host = { expanded: new Set(["numbers", "words", "acting", "people"]), session: "", cardOpen: true };

function gameState(id, language = "en") {
  const drinking = { ...createDrinking(), selected: [id], players };
  drinking.turn = drawTurn(drinking, () => 0);
  return { ...makeInitialState(), screen: "drinking-play", language, drinking };
}

test("All four editions have named rules, openable descriptions and named examples", () => {
  for (const language of ["en", "nl", "da", "sv"]) {
    const l = drinkingLocale(language);
    const setup = { ...gameState("simon", language), screen: "drinking-setup" };
    const picker = renderDrinking(setup, host);
    assert.equal((picker.match(/class="drinking-info"/g) || []).length, 7);
    for (const game of games) {
      const state = gameState(game.id, language);
      if (game.id === "truths") state.drinking.turn.third = 2;
      const html = renderDrinking(state, host);
      const rules = html.match(/<p class="challenge-description">(.*?)<\/p>/)[1];
      assert.match(rules, /John/);
      if (game.partner) assert.match(rules, /Asha/);
      if (game.id === "truths") assert.match(rules, /Liv/);
      assert.doesNotMatch(html, /\(A\)|\(B\)|\(C\)/);
      if (game.id === "one-in-ten") assert.match(html, /<h3>[^<]*John[^<]*<\/h3>[\s\S]*<h3>[^<]*Asha[^<]*<\/h3>/);
      if (game.id === "simon") assert.ok(html.includes(l.preview));
    }
    for (const sips of [1, 3, 5]) {
      const state = gameState("laugh", language);
      state.drinking.sips = sips;
      assert.match(renderDrinking(state, host), new RegExp(`John[^<.]* ${sips * 2} `));
    }
  }
});

test("Guests see the shared timer and rules, with play controls and secret content restricted to the host", () => {
  const now = Date.now();
  const state = gameState("simon");
  state.drinking.turn.pausedMs = 65_000;
  const guest = { ...host, guest: true };
  const html = renderDrinking(state, guest);
  assert.match(html, /01:05/);
  assert.match(html, /--progress:45/);
  assert.match(html, /Timer paused/);
  assert.match(html, /data-action="drinking-home"/);
  assert.doesNotMatch(html, /data-action="drinking-(timer|reset-timer|restart|edit-games|skip-round)"/);
  state.drinking.turn.deadline = now - 1;
  assert.match(renderDrinking(state, guest), /00:00/);
  assert.doesNotMatch(renderDrinking(gameState("knows-me"), guest), /drinking-skip-item|favourite snack/);
});

async function appHarness(t, initial, storageVersion = "4-25") {
  const events = {};
  const root = { innerHTML: "" };
  const currentKey = "living-room-battles-v4-32";
  const storage = new Map([[`living-room-battles-v${storageVersion}`, JSON.stringify(initial)]]);
  const globals = {
    document: {
      body: {}, documentElement: {},
      querySelector: id => id === "#app" ? root : null,
      querySelectorAll: () => [],
      addEventListener: (type, cb) => { events[type] = cb; },
    },
    window: { addEventListener() {}, scrollTo() {}, confirm: () => true },
    localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
  };
  for (const [key, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, writable: true, configurable: true });
    t.after(() => previous ? Object.defineProperty(globalThis, key, previous) : delete globalThis[key]);
  }
  await import(`../src/app.js?test=${encodeURIComponent(t.name)}`);
  return {
    root,
    click: (action, attrs = {}) => events.click({ target: { closest: () => ({ dataset: { action, ...attrs } }) } }),
    change: (role, value, checked) => events.change({ target: { dataset: { role }, value, checked } }),
    state: () => JSON.parse(storage.get(currentKey)),
  };
}

test("Host can migrate a running clock, resume, pause, reset, change minigames and restart", async t => {
  let now = 100_000;
  t.mock.method(Date, "now", () => now);
  const initial = gameState("simon");
  initial.version = "4.23";
  initial.drinking = advance(initial.drinking, () => 0);
  initial.drinking.turn.deadline = now + 90_000;
  const { root, click, change, state } = await appHarness(t, initial, "4-23");
  assert.match(root.innerHTML, /01:30/);
  click("drinking-timer");
  assert.equal(state().drinking.turn.deadline, now + 90_000);
  now += 10_400;
  click("drinking-pause");
  assert.equal(state().drinking.turn.pausedMs, 79_600);
  assert.equal(state().drinking.turn.deadline, null);
  assert.match(root.innerHTML, /01:20/);
  now += 7_000;
  click("drinking-timer");
  assert.equal(state().drinking.turn.deadline, now + 79_600);
  click("drinking-reset-timer");
  assert.match(root.innerHTML, /02:00/);
  assert.equal(state().drinking.turn.deadline, null);

  click("drinking-edit-games");
  click("drinking-expand", { category: "people" });
  change("drinking-game", "simon", false);
  assert.deepEqual(state().drinking.selected, ["simon"]);
  change("drinking-game", "truths", true);
  change("drinking-game", "simon", false);
  assert.equal(state().drinking.turn.game, "simon");
  click("drinking-skip-round");
  assert.equal(state().drinking.completed, 2);
  assert.equal(state().drinking.turn.game, "truths");
  let { turn } = state().drinking;
  for (const index of [turn.player, turn.partner]) {
    change("drinking-third", String(index));
    assert.equal(state().drinking.turn.third, null);
  }
  const third = players.findIndex((_, i) => i !== turn.player && i !== turn.partner);
  change("drinking-third", String(third));
  assert.equal(state().drinking.turn.third, third);
  click("drinking-restart");
  turn = state().drinking.turn;
  assert.equal(state().drinking.completed, 0);
  assert.equal(turn.player, 0);
  assert.equal(turn.third, null);
  assert.equal(turn.game, "truths");
  assert.deepEqual(state().drinking.players, players);
  click("drinking-home");
  assert.equal(state().screen, "home");
  assert.equal(state().drinking, null);
});

test("Who Knows Me replaces the whole card without advancing the round", async t => {
  const initial = gameState("knows-me");
  initial.drinking.turn.skipped = [0];
  const { root, state, click } = await appHarness(t, initial, "4-31");
  click("drinking-card");
  assert.match(root.innerHTML, /favourite snack/);
  assert.match(root.innerHTML, /data-action="drinking-skip-card"/);
  assert.doesNotMatch(root.innerHTML.split("</article>")[0], /drinking-skip-card/);
  assert.doesNotMatch(root.innerHTML, /data-action="drinking-skip-item"/);
  click("drinking-skip-item", { index: "0" });
  assert.match(root.innerHTML, /favourite snack/);
  click("drinking-skip-card");
  assert.doesNotMatch(root.innerHTML, /favourite snack/);
  assert.match(root.innerHTML, /favourite (colour|fruit)/);
  assert.notEqual(state().drinking.turn.card, initial.drinking.turn.card);
  assert.equal(state().drinking.turn.player, initial.drinking.turn.player);
  assert.equal(state().drinking.completed, 0);
  assert.deepEqual(state().drinking.turn.skipped, []);
  const second = state().drinking.turn.card;
  click("drinking-skip-card");
  assert.notEqual(state().drinking.turn.card, initial.drinking.turn.card);
  assert.notEqual(state().drinking.turn.card, second);
  const third = state().drinking.turn.card;
  click("drinking-skip-card");
  assert.notEqual(state().drinking.turn.card, third);
  assert.equal(state().drinking.completed, 0);
});

test("The active label has a space and the third guesser's penalty is singular", () => {
  const state = gameState("truths");
  state.drinking.players = ["", "", "", ""];
  state.drinking.turn.third = 2;
  for (const sips of [1, 3, 5]) {
    state.drinking.sips = sips;
    const html = renderDrinking(state, host);
    assert.match(html, /<strong>On turn Player 1<\/strong>/);
    assert.match(html, new RegExp(`If Player 3 misses, he/she takes ${2 * sips} sips`));
  }
  assert.doesNotMatch(renderDrinking(gameState("knows-me"), { ...host, guest: true }), /drinking-skip-card/);
  assert.match(renderDrinking(gameState("guess"), host), /drinking-skip-item/);
});
