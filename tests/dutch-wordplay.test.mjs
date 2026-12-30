import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GAMES} from '../src/games.js';
import {LEVELS} from '../src/levels.js';
import {contentForRound,makeInitialState} from '../src/engine.js';
import {dutch} from '../src/i18n/nl.js';
import {dutchCodebreakerPrompt} from '../src/i18n/nl-puzzles.js';
import {dutchGameRules} from '../src/i18n/nl-rules.js';
import {danishGameRules} from '../src/i18n/da-rules.js';
import {REVIEWED_DUTCH_STORY_THEMES} from '../src/i18n/nl-reviewed-stories.js';
import {REVIEWED_DUTCH_HEADLINES} from '../src/i18n/nl-reviewed-headlines.js';
import {REVIEWED_DUTCH_DRAW_ITEMS} from '../src/i18n/nl-reviewed-visual.js';
const path=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const g=id=>GAMES.find(x=>x.id===id);
const cards=(id,level,mode='duel',format='team')=>contentForRound(g(id),{difficulty:level,style:'normal',mode,format}).prompts;
const levels=LEVELS.map(x=>x.id);

test('V4.13 retains all 40 minigames and shared state / guest protocol',()=>{
 assert.equal(makeInitialState().version,'4.32'); assert.equal(GAMES.length,49);
 for(const source of ['../src/app.js','../src/session.js','../index.html'])assert.match(path(source),/4\.32/);
 assert.match(path('../src/app.js'),/living-room-battles-v4-8/,'previous setups can migrate');
});
test('Dutch Category Flood: all 48 tiered cards translate without English category names',()=>{
 let n=0;
 for(const level of levels)for(const p of cards('category-flood',level,'coop')){
  const v=dutch(p.text);n++;assert.match(v,/^NOEM (8|10) /);assert.ok(!/NAME |EXAMPLE |FOODS|KITCHEN ITEMS|JOBS|THING(?:S)? AT /.test(v),`${level}: ${v}`);
  if(level==='beginner'||level==='novice')assert.match(v,/VOORBEELD \(TELT MEE\): [A-ZÀ-ÿ]+\. NOEM ER NOG 7\./);
 }
 assert.equal(n,48);assert.equal(dutch('NAME 10 KITCHEN ITEMS.'),'NOEM 10 VOORWERPEN IN EEN KEUKEN.');
 assert.equal(dutch('Write as many birds as possible.'),'Schrijf zo veel mogelijk vogels op.');
});
test('Last-Letter Duel and Rhyme Rally have native Dutch starting words and categories',()=>{
 for(const id of ['last-letter-duel','rhyme-rally']){
  let count=0;
  for(const level of levels.slice(1)){
   const round={difficulty:level,format:'single',mode:'duel',contentLanguage:'nl'};
   const content=dutchGameRules(g(id),round,contentForRound(g(id),round));
   for(const p of content.prompts){
    count++;
    assert.match(p.text,id==='last-letter-duel'?/Beginwoord:/:/Beginrijmwoord:/);
    assert.ok(!/Starting word|rhyme word/i.test(p.text));
    if(id==='last-letter-duel'&&level!=='novice')assert.match(p.text,/Categorie:/);
   }
  }
  assert.equal(count,id==='last-letter-duel'?35:56);
 }
});
test('All 48 Shopping Basket cards translate, including every user-specified word',()=>{
 let n=0;for(const level of levels)for(const p of cards('shopping-basket',level)){
  n++;const tr=dutch(p.text);assert.match(tr,/^Begin met: .+\. Voeg elke beurt één nieuw artikel toe\.$/);assert.ok(!/Start with|Add one new item/i.test(tr));
 } assert.equal(n,48);
 for(const [english,nl] of [['TRAVEL ADAPTER','adapter'],['SNOW GLOBE','wereldbol'],['THERMOS FLASK','thermosfles'],['MICROTOME','microtoom']])
  assert.equal(dutch(`Start with: ${english}. Add one new item every turn.`),`Begin met: ${nl}. Voeg elke beurt één nieuw artikel toe.`);
});
test('All 40 Word Recall cards and answer keys have identical Dutch word lists',()=>{
 let n=0; for(const level of levels)for(const p of cards('word-recall-battle',level)){
  n++;const text=dutch(p.text);const answer=dutch(p.answer);
  assert.match(text,/^GEHEIME WOORDEN — 25 SECONDEN ONTHOUDEN\n/);
  assert.equal(text.split('\n').slice(1).join('\n'),answer,level);
  assert.equal(answer.split(' • ').length,16);
 } assert.equal(n,40);
});
test('All 40 Reaction Rules prompts translate rules and preserve number sequences',()=>{
 let n=0;for(const level of levels)for(const p of cards('reaction-rules',level)){
  n++;const translated=dutch(p.text);
  assert.match(translated,/^VOORLEZER: NOEM ELKE \d+ SECONDEN ÉÉN GETAL\./);
  assert.ok(!/ODD|EVEN|JUMP|TOUCH|READ ONE NUMBER|SWITCH NOW/.test(translated),`${level}: ${translated}`);
  const enNums=p.text.split('\n\n').at(-1).replaceAll('← SWITCH NOW','');
  const nlNums=translated.split('\n\n').at(-1).replaceAll('← WISSEL NU VAN REGEL','');
  assert.equal(nlNums,enNums);
 }assert.equal(n,40);
});
test('Alphabet Story and Headline Challenge have reviewed Dutch themes/scenarios',()=>{
 assert.equal(Object.keys(REVIEWED_DUTCH_STORY_THEMES).length,25);
 for(const [en,nl] of Object.entries(REVIEWED_DUTCH_STORY_THEMES)){assert.equal(dutch(en),nl);assert.ok(nl.length>10);}
 assert.equal(dutch('A school opens a playground'),'Een school opent een nieuw schoolplein');
 for(const [en,nl] of Object.entries(REVIEWED_DUTCH_HEADLINES)){assert.equal(dutch(en),nl);}
});
test('Codebreaker Dutch letter codes and answer key align across every tier',()=>{
 let count=0;
 for(const level of levels)for(const original of cards('codebreaker',level,'coop')){
  count++; const translated=dutchCodebreakerPrompt(original,level); const answers=translated.answer.split('\n').map(row=>row.replace(/^\d+\.\s*/,'').trim());
  assert.ok(answers.length>=2); assert.ok(answers.every(w=>/^[A-Z]+$/.test(w)));
  const lines=translated.text.split('\n').filter(x=>/^\d+\.\s*/.test(x));
  assert.equal(lines.length,answers.length);
  for(let i=0;i<lines.length;i++){
   const line=lines[i].replace(/^\d+\.\s*/,'').replace(/\s+\(tip:.*$/,'');
   if(level==='beginner'||level==='novice'){
    const nums=[...line.matchAll(/\(?(\d+)\)?/g)].map(x=>Number(x[1]));
    assert.ok(nums.length>=1);assert.ok(nums.every(x=>x>=1&&x<=26));
   }else{
    assert.equal(line,Array.from(answers[i],c=>c.charCodeAt(0)-64).join('-'));
   }
  }
 }assert.equal(count,40);
});
test('Dancing Competition is shorter in all three languages without losing neutral solo judging',()=>{
 const game=g('dance-competition');
 assert.ok(!game.description.includes('Any proficiency levels can compete'));
 assert.equal(game.win,'Only the active player/team earns a point. A defender win or tie earns no point.');
 for(const localize of [dutchGameRules,danishGameRules])for(const format of ['team','single']){
  const s=localize(game,{difficulty:'amateur',format,mode:'duel'}, {description:game.description,win:game.win,prompts:game.prompts});
  assert.ok(s.description.includes(format==='single'? (localize===dutchGameRules?'neutrale derde speler':'neutral tredje spiller') : (localize===dutchGameRules?'teamgenoten':'holdkammerater')),s.description);
  assert.ok(s.win.length>20&&!s.win.includes('Any proficiency levels'));
 }
});
test('V4.13 homepage and four V4.7 Dutch terminology decisions are resolved',()=>{
 const app=path('../src/app.js');
 for(const wanted of ['Bij intellectuele en strategische duels','Deze speler behoort tot zijn eigen team','Elke speler behoort tot precies één team en ontvangt een individuele score','Iedereen heeft zijn eigen score en komt even vaak aan de beurt'])assert.ok(app.includes(wanted));
 assert.equal(dutch("Who's playing?"),'Wie spelen?');assert.equal(dutch('GAME LENGTH'),'SPEELDUUR');assert.equal(dutch('How many rounds?'),'Hoeveel rondes?');
 assert.equal(dutch('3 GAMES'),'3 SPELLEN');assert.equal(dutch('40 turns overall · ~6 minutes per full round'),'40 beurten in totaal · ~6 minuten per ronde');
 assert.match(app,/categorieën geselecteerd/);assert.match(app,/state\.teams\.length < 6/);
 assert.ok(path('../src/packs/word-duels.js').includes('halfrijm, klinkerrijm'));
 assert.equal(dutch('corbelled arch'),'kraagboog');
 assert.equal(dutch('escapement mechanism'),'echappement / gangmechanisme');
});
