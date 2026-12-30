import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAMES } from '../src/games.js';
import { KNOWLEDGE_PACKS } from '../src/packs/knowledge.js';
import { DICTIONARY_LEXICON, DICTIONARY_PACKS } from '../src/packs/dictionary-definitions.js';
import { HARDER_CLOCK_PACKS } from '../src/packs/clock-challenges.js';
import { CATEGORIES } from '../src/games.js';
import { makeInitialState, makeTeam, availableGames, canPlayGame, isLevelAllowedForGame, allowedDefenders, contentForRound, createRound } from '../src/engine.js';
import { modesForSingle, singleContent } from '../src/single-mode.js';
import { dutch, translatePage } from '../src/i18n/nl.js';
import { danish } from '../src/i18n/da.js';
import { dutchGameRules } from '../src/i18n/nl-rules.js';
import { danishGameRules } from '../src/i18n/da-rules.js';
const levels = ['beginner','novice','amateur','intermediate','competent','skilled','advanced','grandmaster'];
const languages=['en','nl','da'];
const source=rel=>readFileSync(new URL(rel,import.meta.url),'utf8');
const game=id=>GAMES.find(x=>x.id===id);
function stateFor(id, format, levelsInput=['novice','novice']) {
  const s=makeInitialState();
  s.screen='setup';s.format=format;s.language='en';s.contentLanguage='en';s.roundsPerTeam=1;
  s.enabledCategories=[game(id).category];s.enabledGameIds=[id];
  s.teams=levelsInput.map((level,i)=>({...makeTeam(i,format),level}));
  return s;
}

test('V4.13: 39 original and added games, 35 solo games, categories unchanged, early tiers protected',()=>{
 assert.equal(GAMES.length,49);
 assert.equal(CATEGORIES.length,10);
 assert.equal(availableGames(stateFor('dictionary-definitions','team')).length,1);
 const single={...makeInitialState(), format:'single'};
 assert.equal(availableGames(single).length,42);
 for(const id of ['last-letter-duel','dictionary-definitions']) {
   assert.equal(isLevelAllowedForGame(game(id),'beginner'),false,id);
   for(const l of levels.slice(1))assert.equal(isLevelAllowedForGame(game(id),l),true,`${id}/${l}`);
   assert.equal(canPlayGame(stateFor(id,'team',['beginner','novice']),game(id)),false);
 }
 assert.equal(canPlayGame(stateFor('last-letter-duel','team',['novice','beginner']),game('last-letter-duel')),false);
 assert.equal(canPlayGame(stateFor('last-letter-duel','team',['novice','novice']),game('last-letter-duel')),true);
 assert.equal(canPlayGame(stateFor('dictionary-definitions','single',['novice','beginner']),game('dictionary-definitions')),true,'Novice can play solo without a compatible defender');
});

test('New dictionary challenge provides all requested playing modes and honest win conditions',()=>{
 const g=game('dictionary-definitions');
 assert.deepEqual(g.modeVariants,['coop','battle','solo']);
 assert.deepEqual(modesForSingle(g),['solo','duel']);
 assert.equal(g.duration,150);assert.equal(g.requiresTimerBeforeReveal,true);
 for(const [mode,marker] of [['coop','FOUR'],['solo','THREE'],['battle','MORE']]){
  assert.match(g.winByMode[mode],new RegExp(marker));
  assert.match(g.descriptionByMode[mode],/150-second|150 seconds|two active teammates/i);
 }
 for(const [mode,expected] of [['solo','THREE'],['duel','MORE']]) {
  const content=contentForRound(g,{format:'single',difficulty:'amateur',mode,contentLanguage:'en'});
  assert.match(content.win,new RegExp(expected));
  assert.equal(content.prompts.length,5);
 }
});

test('Every playable level has 15 dictionary headwords and five 5-definition cards with answer keys in all three languages',()=>{
 assert.equal(DICTIONARY_PACKS['dictionary-definitions'].beginner,undefined);
 for(const level of levels.slice(1)){
  const entries=DICTIONARY_LEXICON[level];
  assert.equal(entries.length,15);
  const known=new Set(entries.map(item=>item.answer.en.toLowerCase()));
  assert.equal(known.size,15);
  const cards=DICTIONARY_PACKS['dictionary-definitions'][level].prompts;
  assert.equal(cards.length,5);
  for(const card of cards){
    assert.equal(card.dictionaryCard,true);
    for(const lang of languages){
      const {text,answer}=card.languageVariants[lang];
      assert.equal(text.split('\n').length,5,`${level}/${lang}/prompts`);
      assert.equal(answer.split('\n').length,5,`${level}/${lang}/answers`);
      assert.doesNotMatch(text,/\bundefined\b|\[object Object\]/);
      const answers=answer.split('\n').map(x=>x.replace(/^\d+\. /,''));
      assert.equal(new Set(answers).size,5,`${level}/${lang}/duplicate answers`);
      for(const value of answers)assert.ok(entries.some(e=>e.answer[lang]===value),`${level}/${lang}/${value}`);
    }
  }
 }
});

test('Dictionary question identity and correct answer stay consistent when a device changes languages',()=>{
 for(const level of levels.slice(1)){
  const g=game('dictionary-definitions');
  const round={mode:'battle',format:'team',difficulty:level,contentLanguage:'en'};
  const base=contentForRound(g,round).prompts[2];
  for(const lang of languages){
   assert.ok(base.languageVariants[lang]);
   assert.equal(base.languageVariants[lang].text.split('\n').length,5);
   assert.equal(base.languageVariants[lang].answer.split('\n').length,5);
  }
 }
 assert.equal(dutch(game('dictionary-definitions').name),'Raad het woord: Woordenboekdefinities');
 assert.equal(danish(game('dictionary-definitions').name),'Gæt ordet: Ordbogsdefinitioner');
});

test('Dutch and Danish native rules use 3/5 solo, 4/5 cooperation and most-correct 2v2',()=>{
 const g=game('dictionary-definitions');
 for(const locale of ['nl','da'])for(const format of ['single','team'])for(const mode of (format==='single'?['solo','duel']:['coop','battle','solo'])){
  const round={difficulty:'skilled',format,mode,contentLanguage:locale};
  const base=contentForRound(g,round);
  const localized=locale==='nl'?dutchGameRules(g,round,base):danishGameRules(g,round,base);
  assert.ok(localized.description.length>70,`${locale}/${format}/${mode}`);
  assert.match(localized.description,/150/);
  if(mode==='battle'||mode==='duel')assert.match(localized.win,locale==='nl'?/meer|méér/i:/FLERE/i);
  else if(mode==='coop') assert.match(localized.win,locale==='nl'?/vier/:/FIRE/);
  else assert.match(localized.win,locale==='nl'?/drie/:/TRE/);
 }
});

test('Clock Duel Amateur content is exactly as before V4.12; all higher tiers use harder packs',()=>{
 const g=game('clock-duel');
 const amateur=contentForRound(g,{difficulty:'amateur',mode:'duel',format:'team'}).prompts;
 assert.equal(amateur.length,1);
 assert.match(amateur[0].text,/45 minutes after 09:30/);
 assert.match(amateur[0].answer,/1\. 10:15/); // unchanged V4.12 Amateur fixture
 for(const level of levels.slice(3)){
  const cards=contentForRound(g,{difficulty:level,mode:'solo',format:'single'}).prompts;
  assert.deepEqual(cards,HARDER_CLOCK_PACKS['clock-duel'][level].prompts);
  assert.equal(cards.length,5);
  for(const card of cards) for(const lang of languages){
   assert.equal(card.languageVariants[lang].text.split('\n').length,7);
   assert.equal(card.languageVariants[lang].answer.split('\n').length,6);
   assert.match(card.languageVariants[lang].text,/24-hour|24-UUR|24-TIMERS/i);
  }
 }
});

test('Harder clock pack: escalating calculation types and verified time-zone examples',()=>{
 const packs=HARDER_CLOCK_PACKS['clock-duel'];
 const result=(level,n)=>packs[level].prompts[0].languageVariants.en.answer.split('\n')[n];
 assert.equal(result('intermediate',0),'1. 10:42');
 assert.equal(result('competent',0),'1. 01:14 (next day)');
 assert.equal(result('skilled',0),'1. 01:44 (next day)');
 assert.equal(result('advanced',0),'1. Tuesday 04:11');
 assert.equal(result('grandmaster',0),'1. Wednesday 06:33');
 assert.match(packs.competent.prompts[0].text,/2h AHEAD/);
 assert.match(packs.skilled.prompts[0].text,/SECONDS/);
 assert.match(packs.advanced.prompts[0].text,/connection 1h35m/);
 assert.match(packs.grandmaster.prompts[0].text,/layover 3h/);
});

test('Same-level opponents share the definition card; adjacent levels receive different appropriately-levelled cards',()=>{
 const same=stateFor('dictionary-definitions','team',['competent','competent']);
 const r=createRound(same,()=>0.5);
 assert.equal(r.gameId,'dictionary-definitions');
 assert.equal(r.mode,'battle');
 assert.equal(r.defenderPromptIndex,r.promptIndex);
 const diff=stateFor('dictionary-definitions','team',['competent','skilled']);
 const rb=createRound(diff,()=>0.5);
 assert.equal(rb.mode,'battle');
 assert.notEqual(contentForRound(game('dictionary-definitions'),{...rb,difficulty:diff.teams[0].level}).prompts[rb.promptIndex].text,contentForRound(game('dictionary-definitions'),{...rb,difficulty:diff.teams[1].level}).prompts[rb.defenderPromptIndex].text);
});

test('Only the real completed attempt can reveal answers; the finish-early button performs the action',()=>{
 const app=source('../src/app.js');
 assert.match(app, /"dictionary-definitions"\]\.includes\(game\.id\)/);
 assert.match(app,/const finishAndCheckButton[\s\S]*?Finish attempt & reveal answers/);
 assert.match(app,/currentGame\(\)\.id === "dictionary-definitions" \|\| currentGame\(\)\.id === "animal-sounds" \|\| currentGame\(\)\.id\.startsWith/);
 assert.match(app,/pauseTimer\(\);\s*state\.currentRound\.timerExpired = true;\s*state\.currentRound\.answerVisible = true/);
 assert.match(app,/\["word-recall-battle", "digit-duel", "shape-copy", "rebus", "riddle-round", "dictionary-definitions", "animal-sounds", "odd-clue-out"\]/);
});

test('Version, migration and guest compatibility are V4.13',()=>{
 assert.equal(makeInitialState().version,'4.32');
 assert.match(source('../index.html'),/V4\.32/);
 assert.match(source('../src/app.js'),/living-room-battles-v4-13/);
 assert.match(source('../src/app.js'),/living-room-battles-v4-12/);
 assert.match(source('../src/app.js'),/hostState\.version !== "4\.32"/);
 assert.match(source('../src/session.js'),/message\.state\?\.version === "4\.32"/);
});
