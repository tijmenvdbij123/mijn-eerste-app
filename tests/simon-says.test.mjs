import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES } from '../src/games.js';
import { DIFFICULTIES, makeInitialState, makeTeam, startGame, finishRound } from '../src/engine.js';
import { simonSaysCopy } from '../src/simon-says.js';

const setup = (format, language = 'nl') => {
  const state = makeInitialState();
  state.format = format;
  state.language = state.contentLanguage = language;
  state.screen = 'setup';
  state.teams = [makeTeam(0, format), makeTeam(1, format), makeTeam(2, format)];
  state.teams[0].players[0] = 'Sam <3';
  state.enabledCategories = ['party-challenges'];
  state.enabledGameIds = ['simon-says'];
  return state;
};

test('Simon Says starts without a card at any level and awards a point exclusively to the active side', () => {
  assert.equal(GAMES.find(game => game.id === 'simon-says').noGameCard, true);
  for (const format of ['team', 'single']) {
    for (const level of DIFFICULTIES) {
      const state = setup(format);
      state.teams[0].level = level;
      state.teams[1].level = 'grandmaster';
      state.teams[2].level = 'beginner';
      const round = startGame(state, () => 0);
      assert.equal(round.currentRound.gameId, 'simon-says');
      assert.equal(round.currentRound.matchup, null);
      assert.equal(round.currentRound.soloPlayerIndex, 0);
      assert.equal(round.timerRemaining, 120);
      assert.deepEqual(finishRound(round, true, () => 0).teams.map(team => team.score), [1, 0, 0]);
      const noPoint = finishRound(round, false, () => 0);
      assert.deepEqual(noPoint.teams.map(team => team.score), [0, 0, 0]);
      assert.equal(noPoint.turnIndex, 1);
    }
  }
});

async function openApp(state, version = '29') {
  const root = { innerHTML: '', insertAdjacentHTML(_where, html) { this.innerHTML += html; } };
  const handlers = {};
  let saved;
  globalThis.document = {
    documentElement: {}, body: {}, defaultView: { NodeFilter: { SHOW_TEXT: 4 } },
    createTreeWalker: () => ({ nextNode: () => null }),
    querySelector: query => query === '#app' ? root : null,
    querySelectorAll: () => [],
    addEventListener: (event, fn) => { handlers[event] = fn; },
  };
  globalThis.localStorage = {
    getItem: key => key === `living-room-battles-v4-${version}` ? JSON.stringify(state) : null,
    setItem: (key, value) => { if (key === 'living-room-battles-v4-32') saved = JSON.parse(value); },
  };
  globalThis.window = { scrollTo() {}, alert() {}, confirm() { return true; }, addEventListener() {} };
  await import(`../src/app.js?simon-test-${Math.random()}`);
  const click = action => handlers.click({ target: { closest: () => ({ dataset: { action } }) } });
  return { root, click, saved: () => saved };
}

test('Both game screens show the named caller and localized rules, with manual early-win and time-out outcomes', async () => {
  const { setInterval, clearInterval } = globalThis;
  const originalNow = Date.now;
  let clock = 0;
  let tick;
  globalThis.setInterval = fn => { tick = fn; return 123; };
  globalThis.clearInterval = () => {};
  Date.now = () => clock;
  try {
    for (const format of ['team', 'single']) {
      for (const language of ['en', 'nl', 'da', 'sv']) {
        const state = setup(format, language);
        state.teams[0].players = state.teams[0].players.map(() => 'Sam <3');
        const { root, click, saved } = await openApp(state);
        click('start-game');
        click('confirm-equipment');
        assert.equal(saved().currentRound.gameId, 'simon-says');
        const copy = simonSaysCopy(language);
        for (const text of [copy.description, copy.win, copy.clock, copy.caller, copy.mode]) {
          assert.ok(root.innerHTML.includes(text), text);
        }
        assert.match(root.innerHTML, /Sam &lt;3/);
        assert.match(root.innerHTML, /02:00/);
        assert.doesNotMatch(root.innerHTML, /data-action="toggle-prompt"/);
        click('start-timer');
        clock += 1000;
        click('point-earned');
        assert.deepEqual(saved().teams.map(team => team.score), [1, 0, 0]);
        assert.equal(saved().timerRunning, false);

        click('start-timer');
        clock += 120000;
        tick();
        assert.equal(saved().currentRound.timerExpired, true);
        assert.equal(saved().timerRemaining, 0);
        click('dismiss-time-up');
        click('no-point');
        assert.deepEqual(saved().teams.map(team => team.score), [1, 0, 0]);
      }
    }
  } finally {
    globalThis.setInterval = setInterval;
    globalThis.clearInterval = clearInterval;
    Date.now = originalNow;
  }
});

test('V4.26 saved games gain Simon Says only when Party Challenges is enabled', async () => {
  for (const selected of [true, false]) {
    const state = setup('team');
    state.version = '4.26';
    state.enabledCategories = selected ? ['party-challenges'] : ['words'];
    state.enabledGameIds = selected ? ['make-laugh'] : ['category-flood'];
    const { click, saved } = await openApp(state, '26');
    click('start-game');
    assert.equal(saved().version, '4.32');
    assert.deepEqual(saved().enabledGameIds, selected ? ['make-laugh', 'simon-says'] : ['category-flood']);
    assert.equal(saved().teams[0].players[0], 'Sam <3');
  }
});
