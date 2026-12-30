import test from "node:test";
import assert from "node:assert/strict";
import { games, personalCards, wordDeck } from "../src/drinking/content.js";
import { createDrinking, advance, drawTurn } from "../src/drinking/game.js";
import { drinkingLocale } from "../src/drinking/locale.js";
import { renderDrinking, remainingTime } from "../src/drinking/view.js";

test("Each enabled game has the same chance and general turns preserve player order", () => {
  const catalogue = [...games.slice(0, 5), { id: "general", kind: "general" }];
  const state = { ...createDrinking(), selected: catalogue.map(game => game.id), rounds: 8 };
  for (const [i, game] of catalogue.entries()) {
    assert.equal(drawTurn(state, () => (i + 0.5) / 6, catalogue).game, game.id);
  }
  state.turn = drawTurn(state, () => 0, catalogue);
  assert.equal(state.turn.player, 0);
  assert.equal(state.turn.partner, 1);
  const middle = advance(state, () => 0.99, catalogue);
  assert.equal(middle.turn.player, null);
  const next = advance(middle, () => 0, catalogue);
  assert.equal(next.turn.player, 1);
  assert.equal(drawTurn({ ...next, completed: next.rounds }, () => 0, catalogue), null);
  assert.equal(drawTurn({ ...next, players: ["A", "B"], selected: ["truths"] }), null);
});

test("Every card is localized and the guest view keeps private cards hidden", () => {
  const ui = { expanded: new Set(), session: "", cardOpen: true, guest: false };
  for (const language of ["en", "nl", "da", "sv"]) {
    const l = drinkingLocale(language);
    assert.equal(personalCards[language].every(card => card.length === 5), true);
    for (const card of wordDeck) {
      assert.equal(card[language].length, 5);
      assert.equal(new Set(card[language].map(pair => pair.word.toLowerCase())).size, 5);
    }
    const drinking = { ...createDrinking(), selected: ["guess"] };
    drinking.turn = drawTurn(drinking, () => 0);
    const state = { screen: "drinking-play", language, drinking };
    const host = renderDrinking(state, ui);
    const guest = renderDrinking(state, { ...ui, guest: true });
    assert.match(host, /class="guessing-pairs drinking-word-list"/);
    assert.ok(guest.includes(l.guestPrivate));
    assert.doesNotMatch(guest, /guessing-pairs|data-action="drinking-card"/);
    const warning = renderDrinking(state, { ...ui, guest: true, mustAcknowledge: true });
    assert.ok(warning.includes(l.age));
    assert.doesNotMatch(warning, /turn-banner/);
    assert.equal(l.rules.length, games.length);
  }
});

test("Other games opens four-player setup after language and age acknowledgement", async t => {
  const eventHandlers = {};
  const root = { innerHTML: "" };
  const storage = new Map();
  const fakeDocument = {
    body: {}, documentElement: {}, title: "",
    createTreeWalker: () => ({ nextNode: () => null }),
    querySelector: id => id === "#app" ? root : null,
    querySelectorAll: () => [],
    addEventListener: (type, callback) => { eventHandlers[type] = callback; },
  };
  const globals = {
    document: fakeDocument,
    window: { addEventListener() {}, scrollTo() {} },
    localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
  };
  for (const [key, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, writable: true, configurable: true });
    t.after(() => previous ? Object.defineProperty(globalThis, key, previous) : delete globalThis[key]);
  }
  const click = (action, attrs = {}) =>
    eventHandlers.click({ target: { closest: () => ({ dataset: { action, ...attrs } }) } });
  const input = (role, value, attrs = {}) =>
    eventHandlers.input({ target: { dataset: { role, ...attrs }, value } });
  const change = (role, value, checked) =>
    eventHandlers.change({ target: { dataset: { role }, value, checked } });
  const state = () => JSON.parse(storage.get("living-room-battles-v4-32"));
  await import("../src/app.js");
  assert.doesNotMatch(root.innerHTML, /Drinking Edition/);
  click("drinking-other");
  assert.match(root.innerHTML, /Drinking Edition/);
  click("drinking-choose");
  click("language-other");
  click("language-dutch");
  assert.match(root.innerHTML, /wettelijke leeftijd/);
  assert.doesNotMatch(root.innerHTML, /data-action="drinking-start"/);
  click("drinking-accept");
  assert.equal(state().drinking.players.length, 4);
  for (let i = 0; i < 8; i++) click("drinking-add");
  assert.equal(state().drinking.players.length, 10);
  click("drinking-remove", { index: "9" });
  assert.equal(state().drinking.players.length, 9);
  click("drinking-expand", { category: "acting" });
  assert.match(root.innerHTML, /aria-expanded="true"/);
  input("drinking-name", "<Ada>", { index: "0" });
  input("drinking-rounds", "2");
  change("drinking-sips", "5");
  assert.match(root.innerHTML, /Ongeveer 6 minuten/);
  for (const game of games) change("drinking-game", game.id, game.id === "simon");
  click("drinking-start");
  assert.match(root.innerHTML, /&lt;Ada&gt;/);
  assert.match(root.innerHTML, /10 slokken/);
  assert.doesNotMatch(root.innerHTML, /scoreboard|guessing-pairs/);
  click("drinking-timer");
  const deadline = state().drinking.turn.deadline;
  assert.equal(remainingTime(deadline, 120, deadline - 120000), 120);
  assert.equal(remainingTime(deadline, 120, deadline + 1), 0);
  click("set-device-language", { lang: "sv" });
  assert.match(root.innerHTML, /Simon säger/);
  assert.equal(state().drinking.turn.deadline, deadline);
  click("drinking-next");
  assert.equal(state().drinking.turn.player, 1);
  click("drinking-next");
  assert.match(root.innerHTML, /Spelet är slut/);
  assert.doesNotMatch(root.innerHTML, /scoreboard|winner-card/);
});
