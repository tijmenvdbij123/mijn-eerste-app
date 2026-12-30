import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GAMES, CATEGORIES} from '../src/games.js';
import {LEVELS, OPEN_MATCHUP_GAME_IDS} from '../src/levels.js';
import {GUESSING_WORD_PACKS} from '../src/packs/guessing-the-word.js';
import {makeInitialState, makeTeam, isLevelAllowedForGame, allowedDefenders, canPlayGame, createRound, gameDuration, contentForRound, finishRound, availableGames} from '../src/engine.js';
import {modesForSingle, SINGLE_EXCLUDED_GAMES} from '../src/single-mode.js';
import {EXAMPLE_GAME_IDS,workedExample} from '../src/examples.js';
import {dutchGameRules} from '../src/i18n/nl-rules.js';
import {danishGameRules} from '../src/i18n/da-rules.js';
const game=id=>GAMES.find(g=>g.id===id);
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const levels=LEVELS.map(x=>x.id);
function state(id,format='team',a='beginner',b='grandmaster'){
 const s=makeInitialState();s.format=format;s.contentLanguage='en';s.language='en';
 s.enabledGameIds=[id];s.enabledCategories=[game(id).category];s.teams=[{...makeTeam(0,format),level:a},{...makeTeam(1,format),level:b}];
 return s;
}
const content=(id,level,mode='coop',format='team')=>contentForRound(game(id),{gameId:id,difficulty:level,mode,format,contentLanguage:'en'});

test('V4.32 preserves the earlier games: 49 Team Battles / 42 Solo Showdown',()=>{
 assert.equal(makeInitialState().version,'4.32');
 assert.equal(GAMES.length,49);assert.equal(new Set(GAMES.map(g=>g.id)).size,49);
 assert.equal(CATEGORIES.length,10);
 assert.equal(availableGames(makeInitialState()).length,49);
 assert.equal(availableGames({...makeInitialState(),format:'single'}).length,42);
 assert.equal(game('paper-plane-flight').category,'party-challenges');
});

test('Paper planes: every player in two matched teams, 150s, no live card or example',()=>{
 const g=game('paper-plane-flight');
 assert.equal(g.mode,'battle');assert.equal(g.noGameCard,true);
 assert.equal(gameDuration(g),150);assert.equal(g.requiresTimerBeforeReveal,undefined);
 assert.deepEqual(modesForSingle(g),['duel']);
 assert.ok(!SINGLE_EXCLUDED_GAMES.has(g.id));
 assert.ok(OPEN_MATCHUP_GAME_IDS.has(g.id));
 assert.ok(!EXAMPLE_GAME_IDS.includes(g.id));assert.equal(workedExample(g.id,'en'),null);
 assert.match(g.description,/Every player on both matched teams folds ONE paper plane/);
 assert.match(g.win,/furthest-flying plane belongs to one of its players/);
 assert.ok(!g.win.includes('defending team earns'));
});

test('Paper-plane Beginner can face Grandmaster and vice versa in team battle or solo',()=>{
 const g=game('paper-plane-flight');
 for(const level of levels)assert.ok(isLevelAllowedForGame(g,level),level);
 for(const fmt of ['team','single']){
  for(const [a,b] of [['beginner','grandmaster'],['grandmaster','beginner']]){
   const s=state(g.id,fmt,a,b);
   assert.equal(canPlayGame(s,g),true);
   assert.equal(allowedDefenders(s,g).length,1);
   const round=createRound(s,()=>0);
   assert.equal(round.gameId,g.id);
   assert.equal(round.duration,150);
   assert.equal(round.mode,fmt==='team'?'battle':'duel');
   assert.equal(round.matchup.defenderTeamId,s.teams[1].id);
   assert.equal(round.promptVisible,false);
  }
 }
});

test('Paper-plane Team Battles never limits 3-person teams to a 2v2 pair; active team alone scores',()=>{
 const s=state('paper-plane-flight','team');s.teams[0].players=['A','B','C'];s.teams[1].players=['D','E','F'];
 s.screen='play';s.roundsPerTeam=2;s.currentRound=createRound(s,()=>0.25);
 assert.equal(s.currentRound.mode,'battle');
 assert.equal(s.currentRound.matchup.activePairIndices,undefined);
 assert.equal(s.currentRound.matchup.defenderPairIndices,undefined);
 const win=finishRound(s,true,()=>0);const loss=finishRound(s,false,()=>0);
 assert.equal(win.teams[0].score,1);assert.equal(win.teams[1].score,0);
 assert.equal(loss.teams[0].score,0);assert.equal(loss.teams[1].score,0);
});

test('Paper planes instructions and outcomes are translated into Dutch and Danish for both modes',()=>{
 for(const lang of ['nl','da'])for(const format of ['team','single']){
  const round={format,mode:format==='team'?'battle':'duel',difficulty:'beginner'};
  const result=(lang==='nl'?dutchGameRules:danishGameRules)(game('paper-plane-flight'),round,content('paper-plane-flight','beginner',round.mode,format));
  assert.match(result.description,/150/);assert.match(result.description,lang==='nl'?/vouw|vouwen|vliegtuig/i:/fold|papirfly/i);
  assert.match(result.win,lang==='nl'?/verst|punt/:/længst|point/);
 }
 const en=read('../src/app.js');assert.match(en,/game\.id === "paper-plane-flight"/);
 assert.match(en,/noGameCard/);
 const nl=read('../src/i18n/nl.js'),da=read('../src/i18n/da.js');
 assert.match(nl,/Fold a Paper Plane/);assert.match(da,/Fold a Paper Plane/);
 assert.match(nl,/43 huiskamerspellen/);assert.match(da,/43 stuespil/);
});

test('No-E Parade now includes Beginner and Novice and retains worked explanations',()=>{
 const g=game('no-e-parade');assert.equal(g.noGameCard,true);assert.equal(gameDuration(g),0);
 assert.equal(isLevelAllowedForGame(g,'beginner'),true);assert.equal(isLevelAllowedForGame(g,'novice'),true);
 for(const level of levels.slice(2))assert.equal(isLevelAllowedForGame(g,level),true);
 assert.equal(canPlayGame(state(g.id,'single','novice','amateur'),g),true);
 assert.equal(allowedDefenders(state(g.id,'team','amateur','novice'),g).length,1);
 assert.ok(EXAMPLE_GAME_IDS.includes(g.id));
 for(const lang of ['en','nl','da','sv']){
  const e=workedExample(g.id,lang);
  assert.ok(e?.intro&&e?.task&&e?.answer&&e?.why);
  assert.match(e.answer,/✕/);assert.match(e.answer,/✓/);
 }
 assert.match(read('../src/app.js'),/\["word-length-staircase", "no-e-parade"\]\.includes\(examplePopup\.gameId\)/);
});

test('No-E Parade correct per-level rules and grammatical Dutch / Danish variants',()=>{
 for(const language of ['nl','da'])for(const level of levels.slice(2)){
  for(const mode of ['duel','battle']){
   const round={format:mode==='solo'?'single':'team',difficulty:level,mode};
   const translated=(language==='nl'?dutchGameRules:danishGameRules)(game('no-e-parade'),round,content('no-e-parade',level,mode));
   assert.match(translated.description,/(?:10|5) (?:seconden|sekunder)/);
   assert.ok(translated.win);
  }
 }
});

test('Guessing the Word now has new Novice pack and previous Novice moved into Amateur',()=>{
 const novice=content('guessing-the-word','novice').prompts;
 const amateur=content('guessing-the-word','amateur').prompts;
 assert.equal(novice.length,8);assert.equal(amateur.length,14);
 assert.ok(novice.some(x=>/Sun/i.test(x.text)));
 assert.ok(!novice.some(x=>x.text.includes('Mickey Mouse')));
 assert.ok(amateur.some(x=>x.text.includes('Mickey Mouse')));
 assert.ok(novice.some(x=>x.text.includes('Santa Claus')));
 for(const level of levels.slice(2))assert.equal(content('guessing-the-word',level).prompts.length,14);
 assert.equal(content('guessing-the-word','beginner').prompts.length,0);
 assert.equal(modesForSingle(game('guessing-the-word')).length,0);
});

test('The easier packs remain five-pair multilingual cards across all playable levels',()=>{
 let total=0;const packs=GUESSING_WORD_PACKS['guessing-the-word'];
 for(const level of levels.slice(1)){
  const list=packs[level].prompts;assert.equal(list.length,level==='novice'?8:14);
  for(const prompt of list){
   for(const lang of ['en','nl','da','sv']){
    const variant=prompt.languageVariants[lang];assert.equal(variant.pairs.length,5);
    for(const pair of variant.pairs){assert.ok(pair.word&&pair.forbidden);assert.notEqual(pair.word.toLowerCase(),pair.forbidden.toLowerCase());}
   }
   total+=5;
  }
 }
 assert.equal(total,460);
});

test('Guessing the Word worked example in each language demonstrates an allowed hint and forbidden words',()=>{
 assert.ok(EXAMPLE_GAME_IDS.includes('guessing-the-word'));
 for(const lang of ['en','nl','da','sv']){
  const e=workedExample('guessing-the-word',lang);
  assert.ok(e?.intro&&e?.task&&e?.answer&&e?.why);
  assert.match(e.task,/1\./);assert.match(e.task,/5\./);
  assert.match(e.answer,lang==='en'?/Not allowed/:lang==='nl'?/Verboden/:lang==='sv'?/Förbjudet/:/Forbudt/);
 }
});

test('Dutch staircase rules use names, never eigennamen; dictionary solo sentence exactly adjusted',()=>{
 const stair=game('word-length-staircase'),defs=game('dictionary-definitions');
 for(const mode of ['duel','battle']){
  const round={difficulty:'amateur',format:'team',mode};
  const translated=dutchGameRules(stair,round,content('word-length-staircase','amateur',mode));
  assert.match(translated.description,/namen van personen, plaatsen of merken/);
  assert.doesNotMatch(translated.description,/eigennam/i);
  assert.doesNotMatch(translated.win,/eigennam/i);
 }
 const round={format:'single',mode:'solo',difficulty:'amateur'};
 const translated=dutchGameRules(defs,round,content('dictionary-definitions','amateur','solo','single'));
 assert.match(translated.description,/Eerder klaar\? Je kunt de antwoorden voordat de tijd op is al tonen\./);
});

test('V4.32 release stores new version and upgrades V4.17 setup safely',()=>{
 assert.match(read('../src/app.js'),/living-room-battles-v4-18/);
 assert.match(read('../src/app.js'),/"4\.17"/);
 assert.match(read('../src/session.js'),/version === "4\.32"/);
 assert.match(read('../index.html'),/4\.32/);
});
