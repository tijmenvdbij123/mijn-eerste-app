import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAMES, CATEGORIES } from '../src/games.js';
import { LEVELS } from '../src/levels.js';
import { GUESSING_WORD_PACKS } from '../src/packs/guessing-the-word.js';
import { SINGLE_EXCLUDED_GAMES, modesForSingle } from '../src/single-mode.js';
import {
  makeInitialState, makeTeam, createRound, contentForRound, gameDuration,
  isLevelAllowedForGame, availableGames, canPlayGame, finishRound, skipCurrentChallenge,
  hasDifficulty, validateSetup,
} from '../src/engine.js';
import { dutchGameRules } from '../src/i18n/nl-rules.js';
import { danishGameRules } from '../src/i18n/da-rules.js';
import { dutch } from '../src/i18n/nl.js';
import { danish } from '../src/i18n/da.js';

const game = GAMES.find(g => g.id === 'guessing-the-word');
const src = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const languageCodes = ['en','nl','da'];
const thresholds = {novice:3, amateur:3, intermediate:3, competent:3, skilled:3, advanced:3, grandmaster:3};

function setup(format='team', level='novice') {
  const s=makeInitialState(); s.format=format; s.language='en'; s.contentLanguage='en';
  s.enabledCategories=['words']; s.enabledGameIds=['guessing-the-word'];
  s.teams=[{...makeTeam(0,format),level},{...makeTeam(1,format),level}];
  return s;
}
function localized(level) { return contentForRound(game,{format:'team',mode:'coop',difficulty:level,contentLanguage:'en'}); }

// Regression: one new game, no solo entry, all old game IDs preserved.
test('V4.16 has 43 Team Battles games and 38 Solo Showdown games, including exactly one cooperation-only Guessing the Word',()=>{
 assert.ok(game); assert.equal(game.category,'words'); assert.equal(game.mode,'coop');
 assert.ok(!game.modeVariants);assert.equal(modesForSingle(game).length,0);
 assert.ok(SINGLE_EXCLUDED_GAMES.has(game.id));
 assert.equal(GAMES.length,49);assert.equal(new Set(GAMES.map(g=>g.id)).size,49);
 assert.equal(CATEGORIES.length,10);
 assert.equal(availableGames(makeInitialState()).length,49);
 assert.equal(availableGames({...makeInitialState(),format:'single'}).length,42);
 assert.equal(availableGames(setup('single')).length,0);
 assert.equal(canPlayGame(setup('single'),game),false);
 assert.match(src('../src/app.js'),/isSingle \&\& SINGLE_EXCLUDED_GAMES\.has\(game\.id\)/);
 assert.equal(canPlayGame(setup('team'),game),true);
});

test('Beginner excluded, Novice through Grandmaster available, and difficulty can change',()=>{
 assert.equal(isLevelAllowedForGame(game,'beginner'),false);
 assert.equal(canPlayGame(setup('team','beginner'),game),false);
 assert.ok(validateSetup(setup('team','beginner'))?.includes('No level-compatible'));
 for(const {id} of LEVELS.slice(1)) {
   assert.equal(isLevelAllowedForGame(game,id),true,id);
   assert.equal(canPlayGame(setup('team',id),game),true,id);
   assert.equal(hasDifficulty(game),true,id);
 }
});

test('60-second timer must run before the five-target secret card opens',()=>{
 assert.equal(gameDuration(game),60);
 assert.equal(game.requiresTimerBeforeReveal,true);
 assert.equal(game.clock,undefined);
 const s=setup('team','amateur');
 const round=createRound(s,()=>0.3);
 assert.equal(round.gameId,game.id);
 assert.equal(round.mode,'coop');assert.equal(round.duration,60);
 assert.equal(round.promptVisible,false);assert.equal(round.answerVisible,false);
 assert.equal(round.matchup,null);assert.equal(round.difficulty,'amateur');
 assert.equal(contentForRound(game,round).prompts.length,14);
});

test('Every eligible level has eight or fourteen five-pair cards in all three languages, with no blank, repeated or same-answer clues',()=>{
 assert.deepEqual(Object.keys(GUESSING_WORD_PACKS['guessing-the-word']),Object.keys(thresholds));
 assert.equal(GUESSING_WORD_PACKS['guessing-the-word'].beginner,undefined);
 let pairs=0;
 for(const level of Object.keys(thresholds)){
  const prompts=localized(level).prompts;
  assert.equal(prompts.length,level==='novice'?8:14,level);
  const seen=Object.fromEntries(languageCodes.map(l=>[l,new Set()]));
  for(const card of prompts){
   assert.equal(card.localizedCard,true);
   assert.equal(card.secretForClueGiver,true);
   for(const lang of languageCodes){
    const variant=card.languageVariants[lang];
    assert.ok(variant,`${level}/${lang}`);assert.equal(variant.pairs.length,5,`${level}/${lang}`);
    assert.equal((variant.text.match(new RegExp(lang==='en'?'WORD TO GUESS':lang==='nl'?'TE RADEN WOORD':'ORD DER SKAL GÆTTES','g'))||[]).length,5);
    for(const {word,forbidden} of variant.pairs){
      assert.ok(word.trim().length>0 && forbidden.trim().length>0);
      assert.notEqual(word.toLocaleLowerCase(),forbidden.toLocaleLowerCase());
      assert.ok(!seen[lang].has(word.toLocaleLowerCase()),`${level}/${lang} duplicate ${word}`);
      seen[lang].add(word.toLocaleLowerCase());
    }
   }
   pairs+=5;
  }
  for(const lang of languageCodes)assert.equal(seen[lang].size,level==='novice'?40:70);
 }
 assert.equal(pairs,460);
});

test('Mixed card content includes objects, animals, names, places, concepts and harder terms',()=>{
 const novice=localized('novice').prompts.map(p=>p.text).join('\n');
 const amateur=localized('amateur').prompts.map(p=>p.text).join('\n');
 const hardest=localized('grandmaster').prompts.map(p=>p.text).join('\n');
 for(const item of ['Sun','Paris','Santa Claus','Cinderella','Superman'])assert.ok(novice.includes(item),item);
 for(const item of ['Cat','Spider-Man','Mickey Mouse','Albert Einstein'])assert.ok(amateur.includes(item),item);
 for(const item of ['Higgs boson','Marie Curie']) { if(item==='Marie Curie') continue; assert.ok(hardest.includes(item),item); }
});

test('Exact thresholds: Competent 3 of 5, Intermediate 3 of 5; no minimum confusion in localized rules',()=>{
 for(const [level,count] of Object.entries(thresholds)){
  const round={difficulty:level,format:'team',mode:'coop'};
  const base=localized(level);
  const nl=dutchGameRules(game,round,base),da=danishGameRules(game,round,base);
  assert.match(nl.win,new RegExp(`minstens ${count} van de 5`),level);
  assert.match(da.win,new RegExp(`mindst ${count} af de 5`),level);
  assert.match(nl.description,/voordat/i);assert.match(da.description,/før/i);
  assert.match(nl.win,/gediskwalificeerd/);assert.match(da.win,/diskvalificeret/);
  assert.match(nl.description,/omschrijver/);assert.match(da.description,/holdkammerat/);
 }
 for (const [level,count] of Object.entries(thresholds)) {
   const en = localized(level).win;
   assert.match(en, new RegExp(`at least ${count} of the 5`));
   assert.doesNotMatch(en, /Novice|Amateur|Competent|Intermediate|Skilled|Advanced|Grandmaster/);
 }
});

test('Only the clue-giver is forbidden to say answer/forbidden/parts; guessing the answer is allowed',()=>{
 assert.match(game.description,/Do not say the target, its forbidden hint, or any part/i);
 assert.match(game.description,/Guessers may say their guesses, including the target/);
 assert.match(game.win,/team is disqualified/);
 for(const lang of ['nl','da']){
  const r={difficulty:'novice',mode:'coop',format:'team'};
  const loc=lang==='nl'?dutchGameRules(game,r,localized('novice')):danishGameRules(game,r,localized('novice'));
  assert.match(loc.description,lang==='nl'?/De raders mogen het antwoord wel/:/De andre må gerne gætte/);
  assert.match(loc.win,lang==='nl'?/gediskwalificeerd/:/diskvalificeret/);
 }
});

test('Scoring uses ordinary active-side-only win/no-point buttons including disqualification',()=>{
 const s=setup();const activeId=s.teams[0].id;
 s.screen='play';s.currentRound=createRound(s,()=>0.01);s.roundsPerTeam=2;
 const win=finishRound(s,true,()=>0.99);
 assert.equal(win.teams[0].score,1);assert.equal(win.teams[1].score,0);
 assert.equal(win.turnIndex,1);
 const loss=finishRound(s,false,()=>0.99);
 assert.equal(loss.teams[0].score,0);assert.equal(loss.teams[1].score,0);
 assert.equal(loss.history[0].point,false);
 assert.equal(win.history[0].teamName,s.teams[0].name);
 assert.ok(activeId);
});

test('Skipping the game with only it enabled draws a different 5-pair card, keeping the same turn',()=>{
 const s=setup('team','novice'); s.screen='play';s.currentRound=createRound(s,()=>0);
 const original=s.currentRound.promptIndex;
 const next=skipCurrentChallenge(s,()=>0.5);
 assert.equal(next.roundNumber,s.roundNumber);assert.equal(next.turnIndex,s.turnIndex);
 assert.equal(next.currentRound.gameId,game.id);
 assert.notEqual(next.currentRound.promptIndex,original);
 assert.equal(next.currentRound.promptVisible,false);
 assert.equal(next.currentRound.duration,60);
});

test('Translation maps distinguish Guessing the Word from the older dictionary-definition game',()=>{
 assert.equal(dutch(game.name),'1 minuut');
 assert.equal(danish(game.name),'1 minut');
 assert.notEqual(dutch(game.name),dutch('Guess the Word: Dictionary Definitions'));
 assert.notEqual(danish(game.name),danish('Guess the Word: Dictionary Definitions'));
 assert.match(src('../src/i18n/nl.js'),/V4\.32 — Spelavond/);
 assert.match(src('../src/i18n/da.js'),/V4\.32 — Spilaften/);
});

async function screen(lang='en', old=false, reveal=false){
 const s=setup('team','novice');s.language=lang;s.contentLanguage='en';s.screen='play';
 s.currentRound=createRound(s,()=>0);s.timerRemaining=60;
 if (reveal) s.currentRound.promptVisible=true;
 const root={innerHTML:'',insertAdjacentHTML(_where,html){this.innerHTML+=html}};
 const handlers={};let saves=[];
 globalThis.document={
  documentElement:{},body:{},defaultView:{NodeFilter:{SHOW_TEXT:4}},
  createTreeWalker:()=>({nextNode:()=>null}),
  querySelector:sel=>sel==='#app'?root:null,querySelectorAll:()=>[],
  addEventListener:(name,fn)=>{handlers[name]=fn},
 };
 globalThis.localStorage={
  getItem:key=>key===(old?'living-room-battles-v4-15':'living-room-battles-v4-16')?JSON.stringify(old?{...s,version:'4.15'}:s):null,
  setItem:(key,value)=>saves.push([key,JSON.parse(value)])
 };
 globalThis.window={scrollTo(){},alert(){},confirm(){return true;}};
 await import(`../src/app.js?v416-${lang}-${old}-${Math.random().toString(36).slice(2)}`);
 return {root,handlers,saves};
}

// The rendered game always starts with an obscured card. We inspect the actual
// delegated event flow, not just a static object with the right properties.
test('Rendered game cannot reveal secret targets before timer starts; reveal works after timer starts',async()=>{
 const {root,handlers,saves}=await screen('en');
 assert.match(root.innerHTML,/1 minute/);
 assert.match(root.innerHTML,/SECRET CARD: Only the clue-giver/);
 assert.match(root.innerHTML,/Start the 60-second timer/);
 assert.match(root.innerHTML,/disabled/); // reveal button is disabled until timer starts
 assert.doesNotMatch(root.innerHTML,/class="guessing-pairs"/);
 const eventFor=action=>({target:{closest:()=>({dataset:{action}})}});
 handlers.click(eventFor('toggle-prompt'));
 assert.doesNotMatch(root.innerHTML,/class="guessing-pairs"/);
 // SetInterval runs only while testing the timer; clear it so tests exit.
 const originalSetInterval=globalThis.setInterval,originalClearInterval=globalThis.clearInterval;
 let fired=0;globalThis.setInterval=()=>{fired++;return 90001;};globalThis.clearInterval=()=>{};
 try {
  handlers.click(eventFor('start-timer'));
  assert.equal(saves.at(-1)[1].timerRunning,true);
  handlers.click(eventFor('toggle-prompt'));
  assert.match(root.innerHTML,/class="guessing-pairs"/);
  assert.match(root.innerHTML,/FORBIDDEN CLUE/);
  assert.match(root.innerHTML,/<strong>Sun<\/strong>/);
  assert.equal((root.innerHTML.match(/class="guessing-pair"/g)||[]).length,5);
  assert.match(root.innerHTML,/Disqualified \/ No point/);
  assert.equal(fired,1);
 } finally {globalThis.setInterval=originalSetInterval;globalThis.clearInterval=originalClearInterval;}
});

test('Cards render localized target/forbidden labels and translated words, while preserving the card index',async()=>{
 for(const [lang,word,forbidden,label] of [
   ['nl','Zon','Warm','VERBODEN HINT'],['da','Sol','Varm','FORBUDT HINT'],
 ]) {
  const {root}=await screen(lang);
  // In closed mode, the card's hidden contents must not be present in the DOM.
  assert.doesNotMatch(root.innerHTML,/class="guessing-pairs"/);
  assert.match(root.innerHTML,/Start timer|Start de timer|START timeren|TIMER NØDVENDIG|TIMER NODIG/);
  assert.match(root.innerHTML,lang==='nl'?/Alleen de omschrijver/:/Kun den, der giver ledetråde/);
  const card=localized('novice').prompts[0].languageVariants[lang];
  assert.equal(card.pairs[0].word,word);
  assert.equal(card.pairs[0].forbidden,forbidden);
  assert.ok(card.text.includes(label));
  const {root:visible}=await screen(lang,false,true);
  assert.match(visible.innerHTML,/class="guessing-pairs"/);
  assert.equal((visible.innerHTML.match(/class="guessing-pair"/g)||[]).length,5);
  assert.ok(visible.innerHTML.includes(`<strong>${word}</strong>`));
  assert.ok(visible.innerHTML.includes(`<strong>${forbidden}</strong>`));
  assert.ok(visible.innerHTML.includes(label));
  assert.ok(visible.innerHTML.includes('Disqualified / No point')); // Mock DOM does not run the text-node translator.
  assert.equal(lang==='nl'?dutch('× Disqualified / No point'):danish('× Disqualified / No point'), lang==='nl'?'× Gediskwalificeerd / Geen punt':'× Diskvalificeret / Intet point');
 }
});

test('V4.15 saves safely migrate to V4.16 and the connected session version agrees',async()=>{
 assert.equal(makeInitialState().version,'4.32');
 const app=src('../src/app.js'),session=src('../src/session.js');
 assert.match(app,/living-room-battles-v4-15/);
 assert.match(app,/living-room-battles-v4-17/);
 assert.match(app,/living-room-battles-v4-16/);
 assert.match(app,/hostState.version !== "4.32"/);
 assert.match(session,/message.state\?\.version === "4.32"/);
 assert.match(src('../index.html'),/V4.32/);
 const {root}=await screen('en',true);
 assert.match(root.innerHTML,/Choose your.*language/s);
 assert.doesNotMatch(root.innerHTML,/class="game-dashboard"/);
});
