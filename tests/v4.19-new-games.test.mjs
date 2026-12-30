import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAMES } from '../src/games.js';
import { LEVELS } from '../src/levels.js';
import { makeInitialState, makeTeam, availableGames, canPlayGame, createRound, contentForRound, gameDuration, isLevelAllowedForGame } from '../src/engine.js';
import { SINGLE_EXCLUDED_GAMES, modesForSingle } from '../src/single-mode.js';
import { requiredSupplies, excludedGames, suppliesForGame } from '../src/equipment.js';
import { THREE_NEW_GAME_PACKS } from '../src/packs/three-new-games.js';
import { dutchGameRules } from '../src/i18n/nl-rules.js';
import { danishGameRules } from '../src/i18n/da-rules.js';

const byId=id=>GAMES.find(g=>g.id===id);
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const setUp=(id,format='team',level='skilled')=>{
 const state=makeInitialState();state.format=format;state.teams=[makeTeam(0,format),makeTeam(1,format)];
 state.teams.forEach(t=>t.level=level);
 state.enabledCategories=[byId(id).category];state.enabledGameIds=[id];state.language=state.contentLanguage='en';
 return state;
};

test('Expanded V4.32 retains old games plus three new games: 49 team / 42 solo',()=>{
 assert.equal(GAMES.length,49);
 assert.equal(new Set(GAMES.map(g=>g.id)).size,49);
 assert.equal(availableGames(makeInitialState()).length,49);
 assert.equal(availableGames({...makeInitialState(),format:'single'}).length,42);
 for(const id of ['guess-with-yes-no','odd-clue-out','blind-shape-builder'])assert.ok(byId(id));
});

test('Yes/No and Blind Shape are team-only cooperative games; Odd Clue solo is not a duel',()=>{
 for(const id of ['guess-with-yes-no','blind-shape-builder']){
  assert.equal(byId(id).mode,'coop');assert.equal(byId(id).modeVariants,undefined);
  assert.ok(SINGLE_EXCLUDED_GAMES.has(id));assert.deepEqual(modesForSingle(byId(id)),[]);
  assert.equal(availableGames(setUp(id)).length,1);
  assert.equal(availableGames(setUp(id,'single')).length,0);
 }
 const odd=byId('odd-clue-out');
 assert.equal(odd.mode,'coop');assert.equal(odd.modeVariants,undefined);
 assert.deepEqual(modesForSingle(odd),['solo']);
 const team=createRound(setUp('odd-clue-out'),()=>0);
 assert.equal(team.mode,'coop');assert.equal(team.matchup,null);
 const solo=createRound(setUp('odd-clue-out','single'),()=>0);
 assert.equal(solo.mode,'solo');assert.equal(solo.matchup,null);
 for(const id of ['guess-with-yes-no','blind-shape-builder']){
  const r=createRound(setUp(id),()=>0);
  assert.equal(r.mode,'coop');assert.equal(r.matchup,null);
 }
});

test('Every level can play all three games, including Beginner and disparate team levels',()=>{
 for(const game of ['guess-with-yes-no','odd-clue-out','blind-shape-builder']){
  for(const level of LEVELS.map(x=>x.id)){
   assert.ok(isLevelAllowedForGame(byId(game),level));
   assert.equal(canPlayGame(setUp(game,'team',level),byId(game)),true);
  }
 }
});

test('Odd Clue Out has four related and one odd word per set; count rises by one every level',()=>{
 LEVELS.forEach(({id},idx)=>{
  const cards=THREE_NEW_GAME_PACKS['odd-clue-out'][id].prompts;
  assert.equal(cards.length,5);
  for(const card of cards){
   assert.equal(card.setCount,idx+3);assert.equal(card.requiredCorrect,idx+2);
   for(const lang of ['en','nl','da']){
    const p=card.languageVariants[lang];
    const lines=p.text.split('\n').slice(1);
    const answers=p.answer.split('\n');
    assert.equal(lines.length,idx+3);assert.equal(answers.length,idx+3);
    lines.forEach((line,i)=>{
     const words=line.slice(line.indexOf('. ')+2).split(' · ');
     assert.equal(words.length,5);
     assert.equal(new Set(words).size,5);
     assert.ok(words.includes(answers[i].split(" — ")[0].replace(/^\d+\.\s*/,'')),`${id}/${lang}/${i}: correct odd answer must be in set`);
    });
   }
  }
  const round={difficulty:id,format:'team',mode:'coop'};
  const content=contentForRound(byId('odd-clue-out'),round);
  assert.match(content.win,new RegExp(`${idx+2} of ${idx+3}`));
 });
});

test('Odd Clue solo and team both keep timer and correct score targets',()=>{
 const game=byId('odd-clue-out');assert.equal(gameDuration(game),game.id==='guess-with-yes-no'?180:150);assert.equal(game.requiresTimerBeforeReveal,true);
 for(const format of ['team','single'])for(const level of ['beginner','novice','grandmaster']){
  const state=setUp('odd-clue-out',format,level);
  const round=createRound(state,()=>0);
  const content=contentForRound(game,round);
  const expected=LEVELS.findIndex(l=>l.id===level)+3;
  assert.equal(content.prompts[round.promptIndex].setCount,expected);
  assert.match(content.win,new RegExp(`${expected-1} of ${expected}`));
  assert.equal(round.promptVisible,false);
 }
});

test('Guess with Yes and No has familiar localized objects, no automatic answer key and a secret 180-second card',()=>{
 const game=byId('guess-with-yes-no');assert.equal(gameDuration(game),180);
 assert.equal(game.requiresTimerBeforeReveal,true);
 for(const {id} of LEVELS){
  const prompts=THREE_NEW_GAME_PACKS['guess-with-yes-no'][id].prompts;
  assert.equal(prompts.length,12);
  for(const p of prompts){
   assert.equal(p.secretForQuestioner,true);assert.equal(p.localizedCard,true);
   for(const language of ['en','nl','da']){
    assert.match(p.languageVariants[language].text,/\n\S+/);
    assert.equal(p.languageVariants[language].answer,undefined);
   }
  }
  assert.equal(createRound(setUp('guess-with-yes-no','team',id),()=>0).promptVisible,false);
 }
});

test('Blind Shape Builder uses seven recognizable localized items and 5-of-7 scoring',()=>{
 const game=byId('blind-shape-builder');assert.equal(gameDuration(game),game.id==='guess-with-yes-no'?180:150);
 assert.equal(game.requiresTimerBeforeReveal,true);
 for(const {id} of LEVELS){
  for(const p of THREE_NEW_GAME_PACKS['blind-shape-builder'][id].prompts){
   assert.equal(p.shapeCount,7);
   for(const language of ['en','nl','da']){
    const lines=p.languageVariants[language].text.split('\n');
    assert.equal(lines.length,8);assert.equal(new Set(lines.slice(1)).size,7);
   }
  }
  const content=contentForRound(game,{difficulty:id,mode:'coop',format:'team'});
  assert.match(content.win,/FIVE of the SEVEN/);
 }
});

test('Supplies checklist includes paper and pen only for Blind Shape Builder',()=>{
 assert.deepEqual(suppliesForGame(byId('guess-with-yes-no')),[]);
 assert.deepEqual(suppliesForGame(byId('odd-clue-out')),[]);
 assert.deepEqual(suppliesForGame(byId('blind-shape-builder')),['paper','pen']);
 const state=setUp('blind-shape-builder');
 assert.deepEqual(requiredSupplies(state),['paper','pen']);
 state.uncheckedSupplies=['pen'];
 assert.deepEqual(excludedGames(state).map(g=>g.id),['blind-shape-builder']);
});

test('Original three-language rule and scoring UI is tailored to each game',()=>{
 for(const id of ['guess-with-yes-no','odd-clue-out','blind-shape-builder']){
  const game=byId(id);const round={difficulty:'novice',format:'team',mode:'coop'};
  const base=contentForRound(game,round);
  const nl=dutchGameRules(game,round,base);
  const da=danishGameRules(game,round,base);
  assert.ok(nl.description.length>50 && nl.win.length>25);
  assert.ok(da.description.length>50 && da.win.length>25);
  assert.equal(gameDuration(game),game.id==='guess-with-yes-no'?180:150);
 }
 for(const format of ['team','single']){
  const round={difficulty:'grandmaster',format,mode:format==='single'?'solo':'coop'};
  const base=contentForRound(byId('odd-clue-out'),round);
  const nl=dutchGameRules(byId('odd-clue-out'),round,base);
  const da=danishGameRules(byId('odd-clue-out'),round,base);
  assert.match(nl.win,/9 van de 10/);assert.match(da.win,/9 af 10/);
 }
});

test('Localized puzzle text is marked to avoid double translation, and cards are gated behind timer',()=>{
 const app=read('../src/app.js');
 assert.match(app,/displayDenmarkPrompt\(p, state\.language\)/);
 assert.match(app,/prompt\?\.localizedCard/);
 assert.match(app,/guess-with-yes-no/);
 assert.match(app,/blind-shape-builder/);
 assert.match(app,/mustStart \|\|/);
 assert.match(app,/mustFinishToAnswer = .*odd-clue-out/);
 assert.match(app,/49 minigames/);assert.match(app,/42 minigames/);
});

// Verify actual generated HTML and delegated button actions, with the same
// minimal DOM mocks already used for the established V4.16/V4.32 UI tests.
async function gameScreen(id,lang='en',format='team') {
 const state=setUp(id,format,'novice');state.screen='play';state.language=lang;state.contentLanguage='en';
 state.currentRound=createRound(state,()=>0);state.timerRemaining=150;
 const root={innerHTML:'',insertAdjacentHTML(_where,value){this.innerHTML+=value}};
 const handlers={};const saves=[];
 globalThis.document={documentElement:{},body:{},defaultView:{NodeFilter:{SHOW_TEXT:4}},
   createTreeWalker:()=>({nextNode:()=>null}),
   querySelector:query=>query==='#app'?root:null,querySelectorAll:()=>[],
   addEventListener:(name,fn)=>{handlers[name]=fn}};
 globalThis.localStorage={getItem:key=>key==='living-room-battles-v4-32'?JSON.stringify(state):null,
   setItem:(key,value)=>{saves.push([key,JSON.parse(value)])}};
 globalThis.window={scrollTo(){},alert(){},confirm(){return true},addEventListener(){}};
 await import(`../src/app.js?v419-games-${id}-${lang}-${format}-${Math.random().toString(36).slice(2)}`);
 const click=action=>handlers.click({target:{closest:()=>({dataset:{action}})}});
 return {root,click,saves};
}

test('Actual Yes/No card cannot open before start and uses selected Dutch word when revealed',async()=>{
 const {root,click,saves}=await gameScreen('guess-with-yes-no','nl');
 assert.match(root.innerHTML,/GEHEIME KAART: Alleen de speler die ja of nee antwoordt/);
 assert.doesNotMatch(root.innerHTML,/GEHEIM VOORWERP OF BEGRIP/);
 click('toggle-prompt');assert.doesNotMatch(root.innerHTML,/GEHEIM VOORWERP OF BEGRIP/);
 const originalSet=globalThis.setInterval,originalClear=globalThis.clearInterval;
 globalThis.setInterval=()=>123456;globalThis.clearInterval=()=>{};
 try {
  click('start-timer');assert.equal(saves.at(-1)[1].timerRunning,true);
  click('toggle-prompt');
  assert.match(root.innerHTML,/GEHEIM VOORWERP OF BEGRIP/);
  assert.match(root.innerHTML,/fiets/);
  assert.doesNotMatch(root.innerHTML,/SECRET THING/);
 } finally {globalThis.setInterval=originalSet;globalThis.clearInterval=originalClear;}
});

test('Odd Clue Out renders Danish sets in solo, without revealing the answers early',async()=>{
 const {root,click,saves}=await gameScreen('odd-clue-out','da','single');
 assert.match(root.innerHTML,/Soloudfordring/);
 assert.doesNotMatch(root.innerHTML,/FIND ORDET DER IKKE PASSER — 4 RÆKKER/);
 const originalSet=globalThis.setInterval,originalClear=globalThis.clearInterval;
 globalThis.setInterval=()=>123457;globalThis.clearInterval=()=>{};
 try {
  click('start-timer');click('toggle-prompt');
  assert.match(root.innerHTML,/FIND ORDET DER IKKE PASSER — 4 RÆKKER/);
  assert.doesNotMatch(root.innerHTML,/Reveal answers/);
  assert.equal(saves.at(-1)[1].currentRound.mode,'solo');
 } finally {globalThis.setInterval=originalSet;globalThis.clearInterval=originalClear;}
});

test('Blind Shape Builder displays its seven Danish shapes after timer starts',async()=>{
 const {root,click}=await gameScreen('blind-shape-builder','da','team');
 assert.match(root.innerHTML,/TEGNEREN HOLDER ØJNENE LUKKEDE/);
 assert.doesNotMatch(root.innerHTML,/SYV FORMER DER SKAL BESKRIVES/);
 const originalSet=globalThis.setInterval,originalClear=globalThis.clearInterval;
 globalThis.setInterval=()=>123458;globalThis.clearInterval=()=>{};
 try {
  click('start-timer');click('toggle-prompt');
  assert.match(root.innerHTML,/SYV FORMER DER SKAL BESKRIVES/);
  assert.match(root.innerHTML,/1\. femtakket stjerne/);
  assert.match(root.innerHTML,/7\. sky/);
 } finally {globalThis.setInterval=originalSet;globalThis.clearInterval=originalClear;}
});

test('Old V4.32 setups gain only the three previously unknown games, without re-enabling disabled existing games',async()=>{
 const s=setUp('make-laugh');s.screen='setup';s.catalogueRevision=undefined;
 const root={innerHTML:'',insertAdjacentHTML(_w,html){this.innerHTML+=html}};
 const handlers={},saves=[];
 globalThis.document={documentElement:{},body:{},defaultView:{NodeFilter:{SHOW_TEXT:4}},
   createTreeWalker:()=>({nextNode:()=>null}),querySelector:q=>q==='#app'?root:null,
   querySelectorAll:()=>[],addEventListener:(event,fn)=>handlers[event]=fn};
 globalThis.localStorage={getItem:key=>key==='living-room-battles-v4-32'?JSON.stringify(s):null,
   setItem:(key,value)=>saves.push(JSON.parse(value))};
 globalThis.window={scrollTo(){},alert(){},confirm(){return true},addEventListener(){}};
 await import(`../src/app.js?old-v419-${Math.random().toString(36).slice(2)}`);
 handlers.click({target:{closest:()=>({dataset:{action:'start-game'}})}});
 const saved=saves.at(-1);
 assert.equal(saved.catalogueRevision,'4.19-three-new-games');
 assert.deepEqual(saved.enabledGameIds,['make-laugh','guess-with-yes-no','odd-clue-out','blind-shape-builder']);
 assert.deepEqual(saved.enabledCategories,['party-challenges']);
});

test('Session ID namespace is distinct from previous 4.19 to avoid mixed game catalogs',()=>{
 const code=read('../src/session.js');
 assert.match(code,/living-room-battles-432-/);
 assert.doesNotMatch(code,/const PREFIX = 'living-room-battles-40-'/);
});
