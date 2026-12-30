import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeInitialState,selectFormat,contentForRound,gameDuration } from '../src/engine.js';
import {GAMES} from '../src/games.js';
import {LEVELS} from '../src/levels.js';
import {danish,translateDanishPage} from '../src/i18n/da.js';
import {DANISH_QUESTION_OVERRIDES} from '../src/i18n/da-questions.js';
import {REVIEWED_DANISH_TOPIC_QUESTIONS} from '../src/i18n/da-reviewed-topic.js';
import {danishGameRules} from '../src/i18n/da-rules.js';
import {DANISH_RIDDLE_PACKS} from '../src/i18n/da-riddles.js';
import {DANISH_REBUS_PACKS,danishCodebreakerPrompt,plainDanish} from '../src/i18n/da-puzzles.js';
import {danishWordplayPrompts} from '../src/i18n/da-wordplay.js';
import {RIDDLE_POOLS,RIDDLE_REQUIREMENTS} from '../src/packs/new-challenges.js';
import {dutch} from '../src/i18n/nl.js';
const source=rel=>readFileSync(new URL(rel,import.meta.url),'utf8');
const game=id=>GAMES.find(g=>g.id===id);
const round=(id,level='novice',format='team')=>({difficulty:level,format,mode:format==='single'?'solo':'battle'});

test('V4.13 supports English, Dutch and Danish without losing the format selector',()=>{
 assert.equal(makeInitialState().version,'4.32');
 for(const format of ['team','single'])assert.equal(selectFormat(makeInitialState(),format).screen,'language');
 const app=source('../src/app.js');
 assert.ok(app.includes('language-danish'));assert.ok(app.includes('state.language = "da"'));
 for(const term of ['language-dutch','language-other','language-english'])assert.ok(app.includes(term));
 assert.match(app,/hostState\.version !== "4\.32"/);
 assert.match(source('../src/session.js'),/message\.state\?\.version === "4\.32"/);
 assert.match(source('../index.html'),/V4\.32/);
 assert.match(source('../assets/style.css'),/\.language-tile\s*\{[^}]*aspect-ratio:\s*1\s*\/\s*1/);
});
test('Danish translation handles core text and does not affect the English/Dutch versions',()=>{
 assert.equal(danish('What is the capital of France?'),'Hvad er hovedstaden i Frankrig?');
 assert.equal(danish('Which country has Paris as its capital?'),'Hvilket land har Paris som hovedstad?');
 assert.equal(danish('Write as many birds as possible.'),'Skriv så mange fugle som muligt.');
 assert.equal(danish('What do we call a person who sings?'),'Hvad kalder man en person, der synger?');
 assert.equal(danish('Finding Nemo'),'Finding Nemo');assert.equal(danish('Frozen'),'Frozen');
 assert.equal(dutch('What is the capital of France?'),'Wat is de hoofdstad van Frankrijk?');
 assert.equal(danish('Team Battles'),'Holdkamp');assert.equal(danish('Solo Showdown'),'Solodyst');
 assert.equal(danish('Reveal answers'),'Vis svar');
 assert.equal(danish('1. A — France'),'1. A — Frankrig');
 assert.equal(danish('A) Paris B) London C) Rome D) Oslo'),'A) Paris B) London C) Rom D) Oslo');
 assert.equal(danish('Which planet is the Red Planet?'),'Hvilken planet kaldes den røde planet?');
});
test('Danish page walker translates text, attributes and document language, respecting puzzle blocks',()=>{
 const nodes=[
 {nodeValue:'What is the capital of France?',parentElement:{closest:()=>false}},
 {nodeValue:'HEMMELIGT ORD: KAT',parentElement:{closest:s=>s.includes('[data-no-translate]')}},
 {nodeValue:'Team Battles',parentElement:{closest:()=>false}},
 ];let i=0;const aria={value:'Reveal answers',hasAttribute:a=>a==='aria-label',getAttribute:()=>aria.value,setAttribute:(k,v)=>aria.value=v};
 const doc={documentElement:{lang:'en'},body:{},title:'',defaultView:{NodeFilter:{SHOW_TEXT:4}},createTreeWalker(){i=0;return {nextNode:()=>nodes[i++]||null}},querySelectorAll(){return [aria]}};
 translateDanishPage(doc,'da');
 assert.equal(doc.documentElement.lang,'da');assert.match(doc.title,/V4\.32/);
 assert.equal(nodes[0].nodeValue,'Hvad er hovedstaden i Frankrig?');
 assert.equal(nodes[1].nodeValue,'HEMMELIGT ORD: KAT');
 assert.equal(nodes[2].nodeValue,'Holdkamp');assert.equal(aria.value,'Vis svar');
});
test('all 80 manually reviewed topic-trivia starter questions have Danish translations',()=>{
 assert.equal(Object.keys(DANISH_QUESTION_OVERRIDES).length,80);
 for(const [original,translation] of Object.entries(DANISH_QUESTION_OVERRIDES)){
  assert.match(original,/\?$/);assert.match(translation,/\?$/);
  assert.equal(danish(original),REVIEWED_DANISH_TOPIC_QUESTIONS[original] || translation);
 }
});
test('Danish codebreakers encode exactly their shown Danish answers at all levels and formats',()=>{
 for(const {id:level} of LEVELS){for(const format of ['single','team']){
  const content=contentForRound(game('codebreaker'),round('codebreaker',level,format));
  for(const card of content.prompts){const p=danishCodebreakerPrompt(card,level);
   const lines=p.text.split('\n').filter(x=>/^\d+\./.test(x));
   const answers=p.answer.split('\n').map(x=>x.replace(/^\d+\.\s*/,''));
   assert.equal(lines.length,answers.length);
   for(let n=0;n<lines.length;n++){
    const cipher=lines[n].replace(/^\d+\.\s*/,'').split(' (tip:')[0].trim();
    const dec=['beginner','novice'].includes(level)?cipher.replace(/\((\d+)\)/g,(_,x)=>String.fromCharCode(Number(x)+64)).replace(/\d+/g,x=>String.fromCharCode(Number(x)+64)):cipher.split('-').map(x=>String.fromCharCode(Number(x)+64)).join('');
    assert.equal(dec,answers[n]);
   }
  }
 }}
});
test('all 56 Danish rebus cards build valid secret words from Danish clue answers',()=>{
 const lengths={novice:3,amateur:4,intermediate:4,competent:5,skilled:5,advanced:6,grandmaster:7};
 for(const [level,size] of Object.entries(lengths)){
  const pack=DANISH_REBUS_PACKS[level];assert.equal(pack.prompts.length,8);
  for(const card of pack.prompts){
   assert.equal(card.secretWord.length,size);assert.equal(card.clues.length,size);
   assert.ok(card.text.startsWith('HEMMELIGT ORD:'));
   assert.equal(card.clues.map(c=>c.letter).join(''),card.secretWord);
   assert.equal(card.answer.split('\n').at(-1),'HEMMELIGT ORD: '+card.secretWord);
   for(const clue of card.clues){assert.ok(clue.question.includes('?'));assert.equal(plainDanish(clue.answer)[clue.index-1],clue.letter);}
  }
 }
});
test('all 135 Danish riddles and their answers are translated without changing card counts',()=>{
 let total=0;
 for(const [level,pack] of Object.entries(DANISH_RIDDLE_PACKS)){
  const [count,need]=RIDDLE_REQUIREMENTS[level];assert.equal(pack.count,count);assert.equal(pack.need,need);
  assert.equal(pack.prompts.length,RIDDLE_POOLS[level].length/count);
  for(const card of pack.prompts){assert.equal(card.text.split('\n').length,count);assert.equal(card.answer.split('\n').length,count);assert.doesNotMatch(card.text,/\bWhat am I\?|\bWhich month\b|\bWhat has\b/i);total+=count;}
 }
 assert.equal(total,135);
});
test('every game has Danish rules; both game formats preserve original scoring',()=>{
 assert.equal(GAMES.length,49);
 for(const g of GAMES)for(const format of ['team','single']){
  if(format==='single'&&['sketch-guess','mime-relay','silent-charades','picture-race','guessing-the-word','guess-with-yes-no','blind-shape-builder'].includes(g.id))continue;
  const level=g.id==='clock-duel'?'amateur':'novice';const r=round(g.id,level,format),content=contentForRound(g,r);
  const translated=danishGameRules(g,r,content);
  assert.ok(translated.description.length>12,g.id);assert.ok(translated.win.length>12,g.id);
 }
 for(const [id,soloNeed,teamNeed] of [['team-trivia','3 af 5','4 af 5'],['quickfire-facts','3 af 6','4 af 6'],['trivia-board','3 af 6','4 af 6']]){
  for(const [format,target] of [['single',soloNeed],['team',teamNeed]]){
   let content=contentForRound(game(id),round(id,'grandmaster',format));
   assert.ok(danishGameRules(game(id),round(id,'grandmaster',format),content).win.includes(target),id+' '+format);
  }
 }
});
test('Danish rhyme, last-letter and alliteration cards use Danish playable examples',()=>{
 for(const id of ['rhyme-rally','last-letter-duel','alliteration-duel']){
  for(const {id:level} of LEVELS){if(id==='alliteration-duel'&&level==='beginner')continue;
   const r=round(id,level),c=danishWordplayPrompts(game(id),r,contentForRound(game(id),r));
   for(const p of c.prompts){assert.match(p.text,/^(Startord|Kategori|DIT BOGSTAV)/);assert.doesNotMatch(p.text,/Starting rhyme word|YOUR LETTER|Starting word/);}
  }
 }
});

// Browser-less integration smoke test checks the actual initial HTML generated by app.js.
test('language list renders both Dutch and Danish and existing format home remains intact',async()=>{
 const mock=state=>{
  const root={innerHTML:''};const listeners={};
  globalThis.document={querySelector:q=>q==='#app'?root:null,addEventListener:(name,fn)=>listeners[name]=fn,querySelectorAll:()=>[],documentElement:{lang:'en'},body:{},title:'',defaultView:{NodeFilter:{SHOW_TEXT:4}},createTreeWalker:()=>({nextNode:()=>null})};
  globalThis.window={scrollTo(){},alert(){},confirm(){return true}};
  globalThis.localStorage={getItem:k=>k==='living-room-battles-v4-3'?JSON.stringify(state):null,setItem(){}};
  return root;
 };
 const state=makeInitialState();state.screen='language-list';const list=mock(state);await import('../src/app.js?v4-3-list');assert.match(list.innerHTML,/data-action="language-danish"/);assert.match(list.innerHTML,/data-action="language-dutch"/);assert.match(list.innerHTML,/>Dansk</);assert.match(list.innerHTML,/>Nederlands</);
 const p=makeInitialState();p.screen='play';p.language='da';p.currentRound={gameId:'team-trivia',format:'team',difficulty:'novice',mode:'coop',duration:150,stageIndex:0,soloPlayerIndex:0,promptIndex:0,defenderPromptIndex:0,promptVisible:false,revealUsed:false,revealRemaining:null,answerVisible:false,timerExpired:false,matchup:null};p.timerRemaining=150;p.screen='play';p.roundsPerTeam=5;
 const play=mock(p);await import('../src/app.js?v4-3-play');assert.match(play.innerHTML,/mindst 4 af de 5|Mindst 4 af 5/);assert.doesNotMatch(play.innerHTML,/Work together on five questions/);
});
