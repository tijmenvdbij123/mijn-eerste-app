// No-E Parade introduced in 4.14; current acceptance rules revised in 4.32.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES } from '../src/games.js';
import { NO_E_LEVELS, noESettings } from '../src/packs/no-e-parade.js';
import { LEVELS } from '../src/levels.js';
import { makeInitialState, makeTeam, canPlayGame, allowedDefenders, isLevelAllowedForGame, contentForRound, gameDuration, createRound, finishRound } from '../src/engine.js';
import { modesForSingle } from '../src/single-mode.js';
import { wordDuelContent, noETurnSeconds } from '../src/packs/word-duels.js';
import { workedExample } from '../src/examples.js';

const game = GAMES.find(game => game.id === 'no-e-parade');
function setup(format, first = 'amateur', second = first) {
  const state = makeInitialState();
  state.format = format;
  state.language = state.contentLanguage = 'en';
  state.enabledCategories = ['words'];
  state.enabledGameIds = [game.id];
  state.teams = [first, second].map((level, index) => ({...makeTeam(index, format), level}));
  return state;
}

test('No-E has no live card or main clock and offers only opponent modes', () => {
  assert.equal(game.noGameCard, true);
  assert.equal(gameDuration(game), 0);
  assert.deepEqual(game.modeVariants, ['duel', 'battle']);
  assert.deepEqual(modesForSingle(game), ['duel']);
});
test('All eight levels can play No-E against a compatible opponent', () => {
  for (const {id} of LEVELS) for (const format of ['team', 'single']) {
    assert.equal(isLevelAllowedForGame(game, id), true);
    assert.equal(canPlayGame(setup(format, id), game), true);
  }
});
test('No-E opponent selection retains same-level and adjacent-level matchups', () => {
  for (const format of ['team', 'single']) for (const [a,b,count] of [
    ['beginner','novice',1], ['novice','amateur',1], ['amateur','intermediate',1],
    ['intermediate','amateur',1], ['novice','intermediate',0], ['competent','advanced',0],
    ['grandmaster','advanced',1], ['grandmaster','beginner',0],
  ]) {
    assert.equal(allowedDefenders(setup(format,a,b),game).length,count);
    assert.equal(canPlayGame(setup(format,a,b),game),Boolean(count));
  }
});
test('First three levels have ten seconds; remaining five have five seconds', () => {
  LEVELS.forEach(({id},index) => {
    assert.equal(noESettings(id).seconds,index < 3 ? 10 : 5);
    assert.equal(noESettings(id).target,undefined);
  });
  assert.deepEqual(Object.keys(NO_E_LEVELS),LEVELS.map(level=>level.id));
});
test('Each side keeps its own time allowance across the Amateur–Intermediate boundary', () => {
  assert.deepEqual(noETurnSeconds({difficulty:'amateur',defenderDifficulty:'intermediate'}),{active:10,defender:5});
  assert.deepEqual(noETurnSeconds({difficulty:'intermediate',defenderDifficulty:'amateur'}),{active:5,defender:10});
});
test('Every level offers several native categories with no answer list or quota', () => {
  for(const {id:level} of LEVELS) for(const language of ['en','nl','da','sv']) {
    const c=wordDuelContent(game,{difficulty:level,format:'team',mode:'battle',contentLanguage:language},language);
    assert.equal(c.prompts.length,4);
    assert.equal(new Set(c.prompts.map(p=>p.categoryId)).size,4);
    for(const prompt of c.prompts) {
      assert.ok(prompt.categoryName);
      assert.ok(prompt.text);
      assert.equal(prompt.answer,undefined);
    }
    assert.doesNotMatch(c.description,/undefined|\[object Object\]/);
  }
});
test('First failure ends a No-E battle and only the active side can score', () => {
  for (const format of ['team','single']) {
    const state=setup(format);state.screen='play';state.currentRound=createRound(state,()=>0);
    const content=contentForRound(game,state.currentRound);
    assert.match(content.description,/category without the letter E/);
    assert.match(content.win,/first.*invalid or repeated.*too late.*loses/);
    assert.deepEqual(finishRound(state,true,()=>0).teams.map(t=>t.score),[1,0]);
    assert.deepEqual(finishRound(state,false,()=>0).teams.map(t=>t.score),[0,0]);
  }
});
test('Examples retain E, repetition and time failures, and add wrong-category failures', () => {
  for(const language of ['en','nl','da','sv']) {
    const e=workedExample(game.id,language,{difficulty:'beginner'});
    assert.match(e.intro,/10/);
    assert.equal((e.answer.match(/✓/g)||[]).length,3);
    assert.equal((e.answer.match(/✕/g)||[]).length,4);
    for(const word of NO_E_LEVELS.beginner.examples[language]) assert.doesNotMatch(word,/e/i);
  }
});
test('Generator only chooses 1v1/2v2 in Team Battles and 1v1 in Solo Showdown', () => {
  const team=new Set(),solo=new Set();
  for(const random of [0,.25,.5,.75,.99]) {
    team.add(createRound(setup('team'),()=>random).mode);
    solo.add(createRound(setup('single'),()=>random).mode);
  }
  assert.deepEqual(team,new Set(['duel','battle']));
  assert.deepEqual(solo,new Set(['duel']));
});
test('No compatible opponent means No-E cannot silently become a cooperative challenge', () => {
  for(const format of ['team','single']) {
    const state=setup(format,'amateur','grandmaster');
    assert.equal(canPlayGame(state,game),false);
    assert.throws(()=>createRound(state),/no playable games/i);
  }
});
test('Assigned two-versus-two pair selection stays unique for three-person teams', () => {
  const state=setup('team');state.teams.forEach(t=>t.players.push('Third player'));
  // Pick battle, then use an assigned matchup.
  const values=[0,.9,0,0,.8,.2,.3,.1,.4,.6];
  const round=createRound(state,()=>values.shift()??0);
  assert.equal(round.mode,'battle');
  for(const key of ['activePairIndices','defenderPairIndices']) {
    assert.equal(round.matchup[key].length,2);
    assert.equal(new Set(round.matchup[key]).size,2);
    assert.ok(round.matchup[key].every(n=>n>=0&&n<3));
  }
});
