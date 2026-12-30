import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { DENMARK_TRIVIA, DENMARK_TRIVIA_COUNTS } from '../src/packs/denmark-trivia.js';
import { NETHERLANDS_TRIVIA } from '../src/packs/netherlands-trivia.js';
import { GAMES } from '../src/games.js';
import { makeInitialState, contentForRound, startGame, createRound, skipCurrentChallenge } from '../src/engine.js';
const dirnameHere=dirname(fileURLToPath(import.meta.url));
const src=(p)=>readFileSync(resolve(dirnameHere, '..', p),'utf8');
const levels=['beginner','novice','amateur','intermediate','competent','skilled','advanced','grandmaster'];
const topics=['history','sports','movies-tv','culture','geography','science-nature','arts-literature','music'];
const trivia=['team-trivia','quickfire-facts','trivia-board'];

const game=(id)=>GAMES.find(g=>g.id===id);
const stateFor=(language,id,level='novice',format='team')=>{
 const state=makeInitialState();
 state.language=language;state.contentLanguage=language;state.screen='setup';state.format=format;
 state.teams=state.teams.map(team=>({...team,level}));
 state.enabledCategories=[game(id).category];state.enabledGameIds=[id];state.roundsPerTeam=2;
 return state;
};

test('4.13 has exactly 1600 Denmark-specific questions with 3 translated question and answer versions',()=>{
 let total=0;
 for(const id of [...trivia,...topics.map(t=>'topic-trivia-'+t)]) {
  for(const level of levels) {
   const cards=DENMARK_TRIVIA[id]?.[level];
   if(id.startsWith('topic-trivia-') && level==='beginner') {assert.equal(cards,undefined);continue;}
   assert.equal(DENMARK_TRIVIA_COUNTS[id][level],20,`${id}/${level}`);
   assert.equal(cards.length,10,`${id}/${level}`);
   const all=new Set();
   const n=id==='team-trivia'||id.startsWith('topic-trivia-')?5:6;
   for(const c of cards){
    assert.equal(c.questionIds.length,n);
    c.questionIds.forEach(i=>all.add(i));
    assert.equal(c.danishExclusive,true);
    for(const locale of ['da','en','nl']) {
     const t=c.languageVariants[locale];
     assert.equal(t.text.split('\n').length,n);
     assert.equal(t.answer.split('\n').length,n);
     assert.ok(!t.text.includes('undefined'));
     assert.ok(!t.answer.includes('undefined'));
    }
   }
   assert.equal(all.size,20,`${id}/${level} did not expose all twenty questions`);
   total+=20;
  }
 }
 assert.equal(total,1600);
});

test('English starts stay original; Dutch starts use Dutch, never Danish additions',()=>{
 for(const lang of ['en','nl']) for(const id of ['team-trivia','quickfire-facts','trivia-board','topic-trivia-geography']) {
  const state=stateFor(lang,id);
  const round=createRound(state,()=>0.99);
  const prompt=contentForRound(game(id),round).prompts[round.promptIndex];
  assert.equal(round.contentLanguage,lang);
  assert.equal(prompt.danishExclusive,undefined,lang+'/'+id);
  if(lang==='nl') assert.equal(prompt.dutchExclusive,true, id);
  else assert.equal(prompt.dutchExclusive,undefined,id);
 }
});

test('Dutch-specific trivia also has exactly 1600 translated questions and 20 per eligible level',()=>{
 let total=0;
 for (const id of [...trivia,...topics.map(t=>'topic-trivia-'+t)]) for (const level of levels) {
  const cards=NETHERLANDS_TRIVIA[id]?.[level];
  if(id.startsWith('topic-trivia-') && level==='beginner') {assert.equal(cards,undefined);continue;}
  assert.equal(cards.length,10);
  const set=new Set();
  for(const c of cards) {
   assert.equal(c.dutchExclusive,true);
   c.questionIds.forEach(id=>set.add(id));
   for(const l of ['da','en','nl']) {
    assert.ok(c.languageVariants[l].text);
    assert.ok(c.languageVariants[l].answer);
   }
  }
  assert.equal(set.size,20);
  total+=20;
 }
 assert.equal(total,1600);
});

test('Danish starts select exclusive questions at all eligible levels in team and solo modes',()=>{
 for(const id of [...trivia,'topic-trivia-history','topic-trivia-science-nature']) for(const format of ['team','single']) for(const level of (id.startsWith('topic-trivia-')?levels.slice(1):levels)) {
  const state=stateFor('da',id,level,format);
  const round=createRound(state,()=>0.99);
  const prompt=contentForRound(game(id),round).prompts[round.promptIndex];
  assert.equal(round.contentLanguage,'da');
  assert.equal(prompt.danishExclusive,true,`${id}/${level}/${format}`);
  for(const locale of ['da','en','nl']) assert.ok(prompt.languageVariants[locale].text);
 }
});

test('Switching device display language does not change the origin and shared questions',()=>{
 const original=startGame(stateFor('da','topic-trivia-music','competent'),()=>0.38);
 const round=original.currentRound;
 const before=contentForRound(game(round.gameId),round).prompts[round.promptIndex];
 assert.equal(round.contentLanguage,'da');
 for(const deviceLanguage of ['en','nl','da']) {
  const deviceState={...original,language:deviceLanguage};
  const after=contentForRound(game(round.gameId),deviceState.currentRound).prompts[round.promptIndex];
  assert.deepEqual(after.questionIds,before.questionIds);
  assert.deepEqual(after.languageVariants,before.languageVariants);
 }
});

test('Danish per-level question card is preserved by skip-a-question',()=>{
 const started=startGame(stateFor('da','team-trivia','amateur'),()=>0.99);
 const original=started.currentRound;
 const next=skipCurrentChallenge(started,()=>0.23);
 assert.equal(next.turnIndex,started.turnIndex);
 assert.equal(next.roundNumber,started.roundNumber);
 assert.equal(next.contentLanguage,'da');
 assert.equal(next.currentRound.contentLanguage,'da');
 assert.notEqual(next.currentRound.promptIndex,original.promptIndex);
 assert.ok(contentForRound(game('team-trivia'),next.currentRound).prompts.length>10);
});

test('4.13 migration and shared guest protocol are consistent',()=>{
 assert.equal(makeInitialState().version,'4.32');
 assert.match(src('src/app.js'), /hostState\.version !== "4\.32"/);
 assert.match(src('src/session.js'),/message\.state\?\.version === "4\.32"/);
 assert.match(src('src/app.js'),/contentLanguage/);
 assert.match(src('index.html'),/V4\.32/);
});
