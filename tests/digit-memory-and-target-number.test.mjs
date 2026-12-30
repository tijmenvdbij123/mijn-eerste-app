import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAMES } from '../src/games.js';
import {
  makeInitialState, makeTeam, contentForRound, gameDuration,
  isLevelAllowedForGame, allowedDefenders, canPlayGame, createRound, availableGames,
} from '../src/engine.js';
import { dutchGameRules } from '../src/i18n/nl-rules.js';
import { danishGameRules } from '../src/i18n/da-rules.js';
import { dutchCodebreakerPrompt } from '../src/i18n/nl-puzzles.js';
import { danishCodebreakerPrompt } from '../src/i18n/da-puzzles.js';
import { EXAMPLE_GAME_IDS, workedExample } from '../src/examples.js';

const game = (id) => GAMES.find(g => g.id === id);
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const allLevels = ['beginner','novice','amateur','intermediate','competent','skilled','advanced','grandmaster'];
const card = (id,level,format='team',mode='duel') => contentForRound(game(id),{gameId:id,format,mode,difficulty:level,contentLanguage:'en'});
const state = (format='team',activeLevel='amateur',defenderLevel='amateur',gameId='target-number') => {
  const s=makeInitialState();s.format=format;s.enabledGameIds=[gameId];
  s.enabledCategories=[game(gameId).category];s.language='en';s.contentLanguage='en';
  s.teams=[{...makeTeam(0,format),level:activeLevel},{...makeTeam(1,format),level:defenderLevel}];
  return s;
};

test('Digit Memory has the exact V4.32 lengths at all levels, for all five live cards',()=>{
  const expected=[3,4,5,6,7,8,10,12];
  for(let i=0;i<allLevels.length;i++){
    const level=allLevels[i];const c=card('digit-duel',level);
    assert.equal(c.prompts.length,5);
    for(const prompt of c.prompts){
      const visible=prompt.text.split('\n').at(-1);
      assert.match(visible,/^\d+$/);
      assert.equal(visible.length,expected[i],level);
      assert.equal(prompt.answer,visible,`answer must match the ${level} digits`);
    }
    assert.match(c.description,new RegExp(`\\b${expected[i]} digits\\b`),level);
    for(const [fn,language] of [[dutchGameRules,'nl'],[danishGameRules,'da']]){
      const translated=fn(game('digit-duel'),{format:'team',mode:'duel',difficulty:level},c);
      assert.match(translated.description,new RegExp(`\\b${expected[i]}\\b`),`${language}/${level}`);
    }
  }
});

test('Digit Memory still uses 20-second view then 30-second writing, including solo',()=>{
  assert.equal(game('digit-duel').clock,'staged');
  assert.deepEqual(game('digit-duel').stages.map(x=>x.seconds),[20,30]);
  assert.equal(gameDuration(game('digit-duel')),20);
  for(const level of allLevels){
    assert.equal(card('digit-duel',level,'single','solo').prompts[0].answer.length,
      card('digit-duel',level,'team','duel').prompts[0].answer.length);
  }
});

test('Target Number excludes Beginner and Novice, including opponents, in both modes',()=>{
  const g=game('target-number');
  for(const level of ['beginner','novice'])assert.equal(isLevelAllowedForGame(g,level),false);
  for(const level of allLevels.slice(2))assert.equal(isLevelAllowedForGame(g,level),true);
  for(const format of ['single','team']){
    for(const level of ['beginner','novice']){
      const s=state(format,level,'amateur');assert.equal(canPlayGame(s,g),false);
      const defender=state(format,'amateur',level);assert.deepEqual(allowedDefenders(defender,g),[]);
      assert.equal(canPlayGame(defender,g),false);
    }
    const eligible=state(format,'amateur','intermediate');
    assert.equal(canPlayGame(eligible,g),true);
    assert.equal(allowedDefenders(eligible,g).length,1);
    assert.ok(availableGames(eligible).includes(g));
  }
});

test('Target Number app countdown and created rounds are 90 seconds in team and solo',()=>{
  const g=game('target-number');
  assert.equal(g.duration,90); assert.equal(gameDuration(g),90);
  assert.equal(g.requiresTimerBeforeReveal,true);
  for(const format of ['single','team']){
    const s=state(format); const round=createRound(s,()=>0);
    assert.equal(round.gameId,g.id);
    assert.equal(round.duration,90);assert.equal(round.promptVisible,false);
    assert.equal(card('target-number','amateur',format).prompts.length,5);
  }
});

test('Target Number instructions display 90 seconds in English, Dutch and Danish',()=>{
  const g=game('target-number'),round={format:'team',mode:'battle',difficulty:'skilled'};
  const base=card(g.id,'skilled');
  assert.match(base.description,/90-second timer/);
  assert.match(g.description,/90-second timer/);
  assert.match(g.win,/90 seconds/);
  assert.doesNotMatch(base.description,/60-second timer/);
  assert.match(dutchGameRules(g,round,base).description,/90 seconden/);
  assert.match(danishGameRules(g,round,base).description,/90 sekunder/);
  assert.match(read('../src/app.js'),/round\.duration/);
});

test('Skilled Missing Numbers uses five slightly easier eight-sequence cards with valid answers',()=>{
  const skilled=card('missing-numbers','skilled','team','coop').prompts;
  assert.equal(skilled.length,5);
  for(let pack=0;pack<skilled.length;pack++){
    const rows=skilled[pack].text.split('\n');
    const answers=skilled[pack].answer.split('\n');
    assert.equal(rows.length,8);assert.equal(answers.length,8);
    for(let i=0;i<8;i++){
      const start=pack+i+1;
      const expected= i%2 ? start+4*4 : start*16;
      const actual=Number(answers[i].split('. ')[1]);
      assert.equal(actual,expected,`skilled card ${pack+1} / question ${i+1}`);
      const numbers=rows[i].replace(/^\d+\.\s*/,'').split(', ');
      assert.equal(numbers.length,5);
      assert.equal(numbers.at(-1),'?');
      const reference=Array.from({length:4},(_,n)=>i%2?start+n*n:start*2**n);
      assert.deepEqual(numbers.slice(0,4).map(Number),reference);
    }
  }
  assert.match(skilled[0].text,/\?/);
});

test('Missing Numbers still requires six of eight in 150 seconds in solo and team play',()=>{
  const g=game('missing-numbers');assert.equal(gameDuration(g),150);
  assert.equal(g.requiresTimerBeforeReveal,true);
  assert.match(card(g.id,'skilled','single','solo').win,/SIX of the EIGHT/);
  assert.match(dutchGameRules(g,{format:'team',mode:'coop',difficulty:'skilled'},card(g.id,'skilled')).win,/zes van de acht/);
});

test('Skilled Codebreaker shows four same-difficulty words, fully answerable from A=1',()=>{
  const team=card('codebreaker','skilled','team','coop');
  assert.equal(team.prompts.length,5);
  for(const c of team.prompts){
    const coded=c.text.split('\n').filter(x=>/^\d+\./.test(x));
    const answers=c.answer.split('\n');
    assert.equal(coded.length,4);assert.equal(answers.length,4);
    for(let i=0;i<4;i++){
      const decode=coded[i].split('. ')[1].split('-').map(x=>String.fromCharCode(64+Number(x))).join('');
      assert.equal(decode,answers[i].split('. ')[1],`wrong code ${i+1}`);
    }
  }
  assert.match(team.description,/Decode 4 words/);
  assert.match(team.win,/all 4 words/);
});

test('Skilled Codebreaker requires all four in Team Battles and three of four in Solo Showdown',()=>{
  const g=game('codebreaker'), team=card(g.id,'skilled','team','coop'),solo=card(g.id,'skilled','single','solo');
  assert.equal(solo.prompts[0].answer.split('\n').length,4);
  assert.match(team.win,/all 4 words/);
  assert.match(solo.win,/THREE out of 4/);
  assert.match(solo.description,/Answer THREE of the 4 puzzles/);
  for(const [language,fn] of [['nl',dutchGameRules],['da',danishGameRules]]){
    const t=fn(g,{format:'team',mode:'coop',difficulty:'skilled'},team);
    const s=fn(g,{format:'single',mode:'solo',difficulty:'skilled'},solo);
    assert.match(t.win,language==='nl'?/alle 4/:/alle 4/);
    assert.match(s.win,language==='nl'?/3 van de 4/:/3 af 4/);
  }
});

test('Translated Skilled Codebreaker cards still encode their translated answers (NL/DA)',()=>{
  const en=card('codebreaker','skilled');
  for(const prompt of en.prompts)for(const convert of [dutchCodebreakerPrompt,danishCodebreakerPrompt]){
    const converted=convert(prompt,'skilled');
    assert.equal(converted.answer.split('\n').length,4);
    assert.equal(converted.text.split('\n').filter(x=>/^\d+\./.test(x)).length,4);
  }
});

test('Missing Numbers now has a localized example help popup in all languages',()=>{
  assert.ok(EXAMPLE_GAME_IDS.includes('missing-numbers'));
  for(const language of ['en','nl','da']){
    const e=workedExample('missing-numbers',language,{difficulty:'skilled'});
    assert.ok(e.title && e.intro && e.task && e.why);
    assert.equal(e.task,'2, 5, 8, 11, ?');
    assert.match(e.answer,/14/);
    assert.match(e.why,/14/);
    assert.match(e.intro,/150/);
  }
  const app=read('../src/app.js');
  assert.match(app,/EXAMPLE_GAME_IDS\.includes\(game\.id\)/);
  assert.match(app,/data-action="open-example"/);
  assert.match(app,/data-action="close-example"/);
});

test('V4.32 upgrade path retains V4.16 setups, versioned network and minigame counts',()=>{
  assert.equal(makeInitialState().version,'4.32');
  const app=read('../src/app.js');
  assert.match(app,/const STORAGE_KEY = "living-room-battles-v4-32"/);
  assert.match(app,/localStorage\.getItem\("living-room-battles-v4-16"\)/);
  assert.match(app,/"4\.16", "4\.17", "4\.18", "4\.19", "4\.20", "4\.21", "4\.22", "4\.23", "4\.24", "4\.25", "4\.26", "4\.27", "4\.28", "4\.29", "4\.30", "4\.31", "4\.32"/);
  assert.match(app,/hostState\.version !== "4\.32"/);
  assert.match(read('../src/session.js'),/message\.state\?\.version === "4\.32"/);
  assert.match(read('../index.html'),/V4\.32/);
  assert.equal(GAMES.length,49);
  assert.equal(availableGames(makeInitialState()).length,49);
  assert.equal(availableGames({...makeInitialState(),format:'single'}).length,42);
});
