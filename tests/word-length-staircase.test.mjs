import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CATEGORIES, GAMES } from '../src/games.js';
import { LEVELS } from '../src/levels.js';
import {
  makeInitialState, makeTeam, availableGames, allowedDefenders, isLevelAllowedForGame,
  canPlayGame, createRound, contentForRound, gameDuration, finishRound, validateSetup,
} from '../src/engine.js';
import { modesForSingle } from '../src/single-mode.js';
import { EXAMPLE_GAME_IDS, workedExample } from '../src/examples.js';
import { dutch } from '../src/i18n/nl.js';
import { danish } from '../src/i18n/da.js';
import { dutchGameRules } from '../src/i18n/nl-rules.js';
import { danishGameRules } from '../src/i18n/da-rules.js';

const game = GAMES.find(g => g.id === 'word-length-staircase');
const source = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const locales = ['en','nl','da'];

function gameState(format = 'team', levels = ['amateur','amateur'], extraPlayers = false) {
  const s = makeInitialState();
  s.format = format;
  s.language = 'en';
  s.contentLanguage = 'en';
  s.enabledCategories = ['words'];
  s.enabledGameIds = [game.id];
  s.teams = levels.map((level, i) => {
    const t = { ...makeTeam(i, format), level };
    if (extraPlayers && format === 'team') t.players.push(`Third teammate ${i+1}`);
    return t;
  });
  return s;
}

test('V4.16 adds exactly one Word Length Staircase and retains all 40 former games', () => {
  assert.ok(game);
  assert.equal(new Set(GAMES.map(g => g.id)).size,49);
  assert.equal(GAMES.length,49);
  assert.equal(availableGames(makeInitialState()).length,49);
  assert.equal(availableGames({...makeInitialState(),format:'single'}).length,42);
  assert.equal(CATEGORIES.length, 10);
  assert.equal(game.category, 'words');
  assert.equal(game.name, 'Word Length Staircase');
  assert.equal(game.clock, 'none');
  assert.equal(gameDuration(game), 0);
  assert.equal(game.noGameCard, true);
  assert.equal(game.equipment, 'No extra equipment');
  assert.equal(game.mode, 'duel');
  assert.deepEqual(game.modeVariants,['duel','battle']);
  assert.deepEqual(modesForSingle(game), ['duel']);
  assert.equal(game.prompts.length, 1);
  assert.equal(game.prompts[0].text,'');
});

test('Beginner and Novice may neither play nor defend; Amateur through Grandmaster can', () => {
  assert.deepEqual(LEVELS.map(l => l.id).filter(level => isLevelAllowedForGame(game,level)),
    ['amateur','intermediate','competent','skilled','advanced','grandmaster']);
  for(const format of ['team','single']){
    for(const level of ['beginner','novice']) {
      assert.equal(canPlayGame(gameState(format, [level,'amateur']),game),false,format+'/'+level);
      assert.equal(allowedDefenders(gameState(format,['amateur',level]),game).length,0,format+'/'+level);
    }
    assert.equal(canPlayGame(gameState(format,['amateur','amateur']),game),true,format);
  }
});

test('Every matchup must be within one level, whether assigned or chosen', () => {
  for (const format of ['team','single']) for (const [a,b,allowed] of [
    ['amateur','amateur',true],['amateur','intermediate',true],['intermediate','amateur',true],
    ['intermediate','competent',true],['skilled','competent',true],
    ['advanced','grandmaster',true],['amateur','competent',false],
    ['grandmaster','skilled',false],['competent','beginner',false],['skilled','novice',false],
  ]) {
    const s=gameState(format,[a,b]);
    assert.equal(allowedDefenders(s,game).length,allowed?1:0,`${format}: ${a} vs ${b}`);
    assert.equal(canPlayGame(s,game),allowed,`${format}: ${a} vs ${b}`);
    if(!allowed) assert.ok(validateSetup(s),`Invalid matchup may not start: ${a}/${b}`);
  }
});

test('A game is not assigned if this turn has no level-compatible defender, even if someone else is eligible', () => {
  const s=gameState('team',['amateur','grandmaster','intermediate']);
  assert.deepEqual(allowedDefenders(s,game).map(t=>t.level),['intermediate']);
  assert.equal(canPlayGame(s,game),true);
  s.turnIndex=1;
  assert.deepEqual(allowedDefenders(s,game),[]);
  assert.equal(canPlayGame(s,game),false);
});

test('In team battles, both 1v1 and 2v2 are possible; in Solo Showdown only 1v1', () => {
  const teamModes=new Set(), soloModes=new Set();
  for(const random of [0,0.25,0.75,0.99]) {
    const team=createRound(gameState('team',['amateur','intermediate']),()=>random);
    const single=createRound(gameState('single',['amateur','intermediate']),()=>random);
    teamModes.add(team.mode); soloModes.add(single.mode);
    assert.equal(team.gameId,game.id);
    assert.equal(single.gameId,game.id);
    assert.equal(team.duration,0);
    assert.equal(single.duration,0);
    assert.equal(team.matchup.defenderTeamId != null,true);
    assert.equal(single.matchup.defenderTeamId != null,true);
    assert.equal(team.difficulty,'amateur');
    assert.equal(team.defenderDifficulty,'intermediate');
    assert.equal(single.mode,'duel');
  }
  assert.deepEqual(teamModes,new Set(['duel','battle']));
  assert.deepEqual(soloModes,new Set(['duel']));
});

test('Automatic and player-chosen 2v2 participants are distinct and both sides have two players', () => {
  const s=gameState('team',['amateur','amateur'],true);
  const seq=[0,0.99,0,0.1,0.99,0,0.99,0];let i=0;
  const assigned=createRound(s,()=>seq[i++]??0);
  assert.equal(assigned.mode,'battle');
  assert.equal(assigned.matchup.method,'assigned');
  for(const pair of [assigned.matchup.activePairIndices,assigned.matchup.defenderPairIndices]) {
    assert.equal(pair.length,2);
    assert.equal(new Set(pair).size,2);
    assert.ok(pair.every(idx=>Number.isInteger(idx)&&idx>=0&&idx<3));
  }
  const chosen=createRound(s,()=>0.99);
  assert.equal(chosen.mode,'battle');
  assert.equal(chosen.matchup.method,'chosen');
  assert.deepEqual(chosen.matchup.activePairIndices,[0,1]);
  assert.deepEqual(chosen.matchup.defenderPairIndices,[0,1]);
  const duel=createRound(s,()=>0.01);
  assert.equal(duel.mode,'duel');
  assert.equal(duel.matchup.activePlayerIndex,0);
  assert.equal(duel.matchup.defenderPlayerIndex,0);
});

test('All three languages explain 3 to 9 in order, repeating from 3, five seconds and no names', () => {
  assert.equal(dutch(game.name),'Woordlengtetrap');
  assert.equal(danish(game.name),'Ordtrappe');
  for(const format of ['team','single'])for(const mode of format==='team'?['duel','battle']:['duel']) {
    const round={format,mode,difficulty:'amateur'};
    const en=contentForRound(game,round);
    assert.match(en.description,/3-letter word|3-letter/);
    assert.match(en.description,/4, 5, 6, 7, 8, 9/);
    assert.match(en.description,/back to 3|repeat from 3/);
    assert.match(en.description,/five seconds/i);
    assert.match(en.description,/No names/i);
    assert.match(en.win,/defend/i);
    assert.match(en.win,/wrong|incorrect|length|letters/i);
    assert.match(en.win,/name/);
    assert.match(en.win,/five seconds/i);
    assert.match(en.win,/no point|no point is earned/i);
    for(const [lang,rule] of [['nl',dutchGameRules(game,round,en)],['da',danishGameRules(game,round,en)]]) {
      assert.match(rule.description,/3/);
      assert.match(rule.description,/4, 5, 6, 7, 8 en 9|4, 5, 6, 7, 8 og 9/);
      assert.match(rule.description,/5 seconden|5 sekunder/);
      assert.match(rule.description,/namen|egennavne/);
      assert.match(rule.win,lang==='nl'?/geen punt/:/intet point/);
    }
  }
});

test('The help icon opens three accurate worked examples: 3,4,5,6,7,8,9 letters', () => {
  assert.ok(EXAMPLE_GAME_IDS.includes(game.id));
  for(const lang of locales) {
    const example=workedExample(game.id,lang,{mode:'duel',format:'single',difficulty:'amateur'});
    assert.ok(example?.title && example?.intro && example?.task && example?.why);
    const lines=example.answer.split('\n');
    assert.equal(lines.length,7);
    for(let i=0;i<7;i++) {
      const m=lines[i].match(/^(\d) — ([\p{L}]+) \(([^)]+)\)$/u);
      assert.ok(m,`${lang}: line ${i+1}: ${lines[i]}`);
      assert.equal(Number(m[1]),i+3);
      assert.equal(Array.from(m[2]).length,i+3,`${lang}: ${m[2]} is wrong length`);
    }
    assert.match(example.why,/3/);
  }
});

test('Scoring uses existing active-side-only point system, without awarding a defending winner', () => {
  const s=gameState('team',['amateur','amateur']);
  s.screen='play';s.roundsPerTeam=2;s.currentRound=createRound(s,()=>0);
  const success=finishRound(s,true,()=>0);
  assert.equal(success.teams[0].score,1);
  assert.equal(success.teams[1].score,0);
  const fail=finishRound(s,false,()=>0);
  assert.equal(fail.teams[0].score,0);
  assert.equal(fail.teams[1].score,0);
  assert.equal(fail.history[0].point,false);
});

async function renderStaircase({format='team',mode='battle',lang='en',method='chosen',extraPlayers=false,oldState=false}={}) {
  const s=gameState(format,['amateur','amateur'],extraPlayers);
  s.language=lang;s.contentLanguage=lang;s.screen='play';
  s.currentRound={...createRound(s,()=>0.99), mode, format, difficulty:'amateur',
    contentLanguage:lang, promptVisible:true, matchup:{
      method,defenderTeamId:s.teams[1].id,activePlayerIndex:0,defenderPlayerIndex:0,
      activePairIndices:[0,1],defenderPairIndices:[0,1]}};
  s.timerRunning=false;s.timerRemaining=0;
  const root={innerHTML:'',insertAdjacentHTML(_where,html){this.innerHTML+=html}};
  const handlers={};const saves=[];
  globalThis.document={
    body:{},documentElement:{},defaultView:{NodeFilter:{SHOW_TEXT:4}},
    createTreeWalker:()=>({nextNode:()=>null}),
    querySelector:sel=>sel==='#app'?root:null,querySelectorAll:()=>[],
    addEventListener:(name,handler)=>{handlers[name]=handler},
  };
  globalThis.localStorage={getItem:key=>key===(oldState?'living-room-battles-v4-14':'living-room-battles-v4-15')?
    JSON.stringify(oldState?{...s,version:'4.14'}:s):null,
    setItem:(key,value)=>saves.push([key,JSON.parse(value)])};
  globalThis.window={scrollTo(){},alert(){},confirm(){return true}};
  await import(`../src/app.js?staircase-${lang}-${mode}-${format}-${Math.random().toString(36).slice(2)}`);
  return {root,handlers,saves,state:s};
}

test('Rendered Team Battles / Solo Showdown include no timer, no game card and example-help icon',async()=>{
  for(const lang of locales)for(const [format,mode] of [['team','battle'],['team','duel'],['single','duel']]){
    const {root,handlers}=await renderStaircase({lang,format,mode});
    const html=root.innerHTML;
    assert.match(html,/Word Length Staircase/); // DOM mock does not run the text walker.
    assert.match(html,lang==='nl'?/De actieve speler begint met|Het actieve team begint met/:lang==='da'?/Den aktive spiller begynder|Det aktive hold begynder/:/The active (team|player) starts/);
    assert.match(html,/NO CLOCK NEEDED/);
    assert.match(html,/example-help-icon/);
    assert.doesNotMatch(html,/<div class="prompt-section"/);
    assert.doesNotMatch(html,/<div class="timer-disc"/);
    assert.match(html,/five seconds|5 seconden|5 sekunder/i);
    handlers.click({target:{closest:()=>({dataset:{action:'open-example'}})}});
    assert.match(root.innerHTML,/example-dialog/);
    assert.match(root.innerHTML,lang==='nl'?/BROMFIETS/:lang==='da'?/SOMMERHUS/:/PINEAPPLE/);
    assert.match(root.innerHTML,lang==='nl'?/geen speelkaart/:lang==='da'?/ikke noget spilkort/:/no game card/i);
    handlers.click({target:{closest:()=>({dataset:{action:'close-example'}})}});
    assert.doesNotMatch(root.innerHTML,/<section class="example-dialog"/);
  }
});

test('Chosen 2v2 selection can update either pair but cannot choose one participant twice',async()=>{
  const {root,handlers,saves}=await renderStaircase({mode:'battle',extraPlayers:true});
  assert.match(root.innerHTML,/Two players per team: 2v2/);
  for(const side of ['active','defender'])for(const slot of [0,1])
    assert.match(root.innerHTML,new RegExp(`data-role="no-e-${side}-${slot}"`));
  handlers.change({target:{dataset:{role:'no-e-active-1'},value:'2'}});
  assert.deepEqual(saves.at(-1)[1].currentRound.matchup.activePairIndices,[0,2]);
  handlers.change({target:{dataset:{role:'no-e-defender-1'},value:'2'}});
  assert.deepEqual(saves.at(-1)[1].currentRound.matchup.defenderPairIndices,[0,2]);
  const before=saves.length;
  handlers.change({target:{dataset:{role:'no-e-defender-1'},value:'0'}});
  assert.equal(saves.length,before);
});

test('V4.14 saves are recognized as an upgrade to V4.32; host and guest version checks match',async()=>{
  assert.equal(makeInitialState().version,'4.32');
  const app=source('../src/app.js');
  assert.match(app,/living-room-battles-v4-14/);
  assert.match(app,/living-room-battles-v4-15/);
  assert.match(app,/hostState\.version !== "4\.32"/);
  assert.match(source('../src/session.js'),/message\.state\?\.version === "4\.32"/);
  assert.match(source('../index.html'),/V4\.32/);
  const {root}=await renderStaircase({oldState:true});
  assert.match(root.innerHTML,/Choose your.*language/s);
  assert.doesNotMatch(root.innerHTML,/class="game-dashboard"/);
});
