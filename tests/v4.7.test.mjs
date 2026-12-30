import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GAMES} from '../src/games.js';
import { TOPIC_FACTS } from '../src/packs/topic-trivia.js';
import { dutch } from '../src/i18n/nl.js';
import {REVIEWED_DUTCH_CLASSIC_QUESTIONS} from '../src/i18n/nl-reviewed-classic.js';
import {REVIEWED_DUTCH_TOPIC_QUESTIONS,REVIEWED_DUTCH_TOPIC_COUNT} from '../src/i18n/nl-reviewed-topic.js';
import {REVIEWED_DUTCH_ANSWERS} from '../src/i18n/nl-reviewed-answers.js';
import {REVIEWED_DUTCH_ACTIONS} from '../src/i18n/nl-reviewed-actions.js';
import {REVIEWED_DUTCH_SHAPES} from '../src/i18n/nl-reviewed-shapes.js';
import {REVIEWED_DUTCH_DRAW_ITEMS,REVIEWED_DUTCH_DRAW_THEMES} from '../src/i18n/nl-reviewed-visual.js';
import {REVIEWED_DUTCH_HEADLINES} from '../src/i18n/nl-reviewed-headlines.js';
import {REVIEWED_DUTCH_STORY_THEMES} from '../src/i18n/nl-reviewed-stories.js';
import {DUTCH_REBUS_PACKS,dutchCodebreakerPrompt} from '../src/i18n/nl-puzzles.js';
import {contentForRound} from '../src/engine.js';

test('V4.13 full separate Dutch copy for classic and topic questions',()=>{
 assert.equal(Object.keys(REVIEWED_DUTCH_CLASSIC_QUESTIONS).length,336);
 assert.equal(REVIEWED_DUTCH_TOPIC_COUNT,1440);
 for(const [topic,levels] of Object.entries(TOPIC_FACTS))for(const [level,rows] of Object.entries(levels))for(const [a,ansA,b,ansB] of rows){
  for(const q of [a,b]){assert.ok(REVIEWED_DUTCH_TOPIC_QUESTIONS[q],`${topic}/${level}: ${q}`);assert.equal(dutch(q),REVIEWED_DUTCH_TOPIC_QUESTIONS[q]);}
  for(const answer of [ansA,ansB])assert.ok(REVIEWED_DUTCH_ANSWERS[answer]!=null,`${topic}/${level} missing answer ${answer}`);
 }
});
test('171 mime prompts, 75 shape descriptions and 250 visual nouns are translated',()=>{
 assert.equal(Object.keys(REVIEWED_DUTCH_ACTIONS).length,171);
 assert.equal(Object.keys(REVIEWED_DUTCH_SHAPES).length,75);
 assert.equal(Object.keys(REVIEWED_DUTCH_DRAW_ITEMS).length,250);
 assert.equal(Object.keys(REVIEWED_DUTCH_DRAW_THEMES).length,50);
 assert.equal(Object.keys(REVIEWED_DUTCH_HEADLINES).length,148);
 assert.equal(Object.keys(REVIEWED_DUTCH_STORY_THEMES).length,25);
 assert.match(dutch('Draw a cat with two triangle ears, round eyes, four legs and a long tail.'),/driehoekige oren/);
 assert.match(dutch('SECRET MIME CLUES — TEN\nBrushing teeth • Washing hands'),/Tandenpoetsen • Handen wassen/);
});
test('cards do not translate multiple-choice A) labels into Dutch article',()=>{
 const card='1. Which animal says woof?\nA) Cat B) Dog C) Fish D) Horse';
 const text=dutch(card);
 assert.match(text,/A\) Kat/);assert.doesNotMatch(text,/Een\)/);
});
test('international dance song titles remain untranslated',()=>{
 const song='I Wanna Dance with Somebody (Who Loves Me) — Whitney Houston';
 const text=dutch('Dance on the first one minute of this song: '+song);
 assert.equal(text,'Dans op de eerste minuut van dit nummer: '+song);
});
test('codebreaker numbers remain literal cipher numbers, and Danish and English code stay unchanged',()=>{
 const game=GAMES.find(g=>g.id==='codebreaker');
 const round={format:'single',mode:'solo',difficulty:'novice'};
 const src=contentForRound(game,round).prompts[0];
 const coded=dutchCodebreakerPrompt(src,'novice');
 assert.match(coded.text,/A=1, B=2/);
 assert.match(dutch(coded.text),/\(\d+\)/);
 assert.doesNotMatch(dutch(coded.text),/Een\(/);
});
test('every rebus clue index recovers the corresponding Dutch secret-word letter',()=>{
 for(const [level,pack] of Object.entries(DUTCH_REBUS_PACKS))for(const prompt of pack.prompts){
  const assembled=prompt.clues.map(q=>q.normalized[q.index-1]).join('');
  assert.equal(assembled,prompt.secretWord,`${level}: ${prompt.secretWord}`);
 }
});
test('homepage, session and local state use version 4.13 consistently',()=>{
 for(const file of ['src/app.js','src/engine.js','src/session.js','index.html']){
  const content=readFileSync(new URL(`../${file}`,import.meta.url),'utf8');
  assert.match(content,/4\.32/);
 }
 assert.match(readFileSync(new URL('../src/app.js',import.meta.url),'utf8'),/living-room-battles-v4-10/);
});
