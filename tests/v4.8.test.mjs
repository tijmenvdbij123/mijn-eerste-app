import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {danish} from '../src/i18n/da.js';
import {REVIEWED_DANISH_TOPIC_QUESTIONS} from '../src/i18n/da-reviewed-topic.js';
import {REVIEWED_DANISH_CLASSIC_QUESTIONS} from '../src/i18n/da-reviewed-classic.js';
import {REVIEWED_DANISH_ANSWERS} from '../src/i18n/da-reviewed-answers.js';
import {REVIEWED_DANISH_ACTIONS} from '../src/i18n/da-reviewed-actions.js';
import {REVIEWED_DANISH_HEADLINES} from '../src/i18n/da-reviewed-headlines.js';
import {REVIEWED_DANISH_SHAPES} from '../src/i18n/da-reviewed-shapes.js';
import {REVIEWED_DANISH_DRAW_ITEMS} from '../src/i18n/da-reviewed-visual.js';
import {REVIEWED_DANISH_DESCRIPTIONS} from '../src/i18n/da-reviewed-descriptions.js';
import {DANISH_REBUS_PACKS, danishCodebreakerPrompt} from '../src/i18n/da-puzzles.js';
import {GAMES} from '../src/games.js';
import {contentForRound} from '../src/engine.js';

test('V4.13 contains all topic and classic Danish question translations',()=>{
 assert.equal(Object.keys(REVIEWED_DANISH_TOPIC_QUESTIONS).length,1440);
 assert.equal(Object.keys(REVIEWED_DANISH_CLASSIC_QUESTIONS).length,336);
 for(const [source,translation] of [...Object.entries(REVIEWED_DANISH_TOPIC_QUESTIONS),...Object.entries(REVIEWED_DANISH_CLASSIC_QUESTIONS)]){
  assert.ok(translation.includes('?') || /[.!]$/.test(translation),source);
  assert.equal(danish(source),REVIEWED_DANISH_TOPIC_QUESTIONS[source] ?? REVIEWED_DANISH_CLASSIC_QUESTIONS[source],source);
 }
});
test('Reviewed action, shape, drawing, headlines and description dictionaries load',()=>{
 assert.equal(Object.keys(REVIEWED_DANISH_ACTIONS).length,171);
 assert.equal(Object.keys(REVIEWED_DANISH_SHAPES).length,75);
 assert.equal(Object.keys(REVIEWED_DANISH_DRAW_ITEMS).length,250);
 assert.equal(Object.keys(REVIEWED_DANISH_HEADLINES).length,148);
 assert.ok(Object.keys(REVIEWED_DANISH_DESCRIPTIONS).length>=220);
 assert.equal(danish('Start the 150-second timer before revealing. Work together to name 8 distinct answers. A player from another team counts valid answers and checks for repeats.'),REVIEWED_DANISH_DESCRIPTIONS['Start the 150-second timer before revealing. Work together to name 8 distinct answers. A player from another team counts valid answers and checks for repeats.']);
});
test('Danish category examples and multiple-choice options contain no residual English',()=>{
 assert.match(danish('NAME 8 COLORS.\nEXAMPLE (COUNTS AS ONE): RED. NAME 7 MORE.'),/RØD/);
 assert.match(danish('NAME 8 THINGS YOU CAN WEAR.\nEXAMPLE (COUNTS AS ONE): SHIRT. NAME 7 MORE.'),/SKJORTE/);
 assert.equal(danish('A) Cherry B) Banana C) Apple D) Grape'),'A) Kirsebær B) Banan C) Æble D) Drue');
});
test('Danish clock time-zone card is a complete readable sentence',()=>{
 const t=danish('USE 24-HOUR TIME\n5. A flight leaves at 16:05, flies 10h 12m, and its destination is 7 hours ahead. What is the local arrival time?');
 assert.match(t,/Et fly afgår/);assert.match(t,/Hvad er den lokale ankomsttid/);assert.doesNotMatch(t,/flight leaves|lands|ahead/);
});
test('Correct translated names and terms never corrupt question answers',()=>{
 for(const [original,expected] of Object.entries({'Freddie Mercury':'Freddie Mercury','La Monte Young':'La Monte Young','Cherry':'Kirsebær','Minor third':'Lille terts','Colored powder or flower petals':'Farvet pulver eller blomsterblade'})){
  assert.equal(danish(original),expected);
  assert.equal(REVIEWED_DANISH_ANSWERS[original],expected);
 }
});
test('Danish rebus and codebreaker stay solvable',()=>{
 for(const level of Object.keys(DANISH_REBUS_PACKS))for(const card of DANISH_REBUS_PACKS[level].prompts){
   assert.equal(card.clues.map(x=>x.normalized[x.index-1]).join(''),card.secretWord);
 }
 const game=GAMES.find(g=>g.id==='codebreaker');
 const src=contentForRound(game,{difficulty:'novice',format:'single',mode:'solo'}).prompts[0];
 const card=danishCodebreakerPrompt(src,'novice');
 assert.match(card.text,/A=1/);
});
test('V4.13 release state and guest protocol agree',()=>{
 for(const name of ['src/app.js','src/engine.js','src/session.js','index.html'])assert.match(readFileSync(new URL(`../${name}`,import.meta.url),'utf8'),/4\.32/);
});
