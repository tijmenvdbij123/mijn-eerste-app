import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAMES } from '../src/games.js';
import { LEVELS } from '../src/levels.js';
import { contentForRound, makeInitialState, selectFormat } from '../src/engine.js';
import { dutch, translatePage } from '../src/i18n/nl.js';
import { dutchGameRules } from '../src/i18n/nl-rules.js';
const get=(id)=>GAMES.find(g=>g.id===id);
const r=(id,format='team',mode='battle',difficulty='skilled')=>({id,format,mode,difficulty,style:'normal'});
const localized=(id,format='team',mode='battle',difficulty='skilled')=>dutchGameRules(get(id),r(id,format,mode,difficulty),contentForRound(get(id),r(id,format,mode,difficulty)));
const src=path=>readFileSync(new URL(path,import.meta.url),'utf8');

test('Version 4.13 and original 38 games, 3 languages and game format choice are preserved',()=>{
 assert.equal(makeInitialState().version,'4.32');assert.equal(GAMES.length,49);
 for(const f of ['team','single'])assert.equal(selectFormat(makeInitialState(),f).screen,'language');
 assert.match(src('../src/app.js'),/language-dutch/);assert.match(src('../src/app.js'),/language-danish/);
 assert.match(src('../src/session.js'),/version === "4\.32"/);
 assert.match(src('../index.html'),/V4\.32/);
});

test('Dutch setup labels, ages, square-card heading and equipment are polished',()=>{
 assert.equal(dutch('Player 1'),'Speler 1');assert.equal(dutch('Choose your side'),'Kies je team');
 assert.equal(dutch('Player proficiency'),'Spelersniveau');
 assert.equal(dutch('Team proficiency'),'Teamniveau');
 assert.equal(dutch('Skilled · ages 18+'),'Skilled · leeftijd 18+');
 assert.equal(dutch('LAST 0 RESULTS'),'LAATSTE 0 RESULTATEN');
 assert.equal(dutch('GAME CARD'),'SPEELKAART');
 assert.equal(dutch('No extra equipment'),'Geen extra benodigdheden');
 assert.equal(dutch('Text card, paper optional'),'Pen/potlood en papier (optioneel)');
 assert.equal(dutch('Stable table; clear space'),'Stabiele, opgeruimde tafel');
 assert.match(src('../assets/style.css'),/\.setup-intro\.solo-intro h1/);
 assert.match(src('../src/app.js'),/Voer 2 tot 6 namen van spelers in/);
 assert.match(src('../src/app.js'),/Hernoem je team en voer elke spelersnaam in/);
});

test('Dutch clocks, matchup, score and warning use direct reviewed phrasing',()=>{
 const app=src('../src/app.js');
 for(const text of [
 'Het verdedigende team kan het punt voorkomen, maar nooit verdienen.',
 'Geen verdedigend team in deze ronde.',
 'START de timer voordat je de speelkaart opent.',
 'Volg de regels op de speelkaart.',
 'Heeft ${escapeHtml(active.name)} gewonnen?',
 'Gebruik dan de resetknop',
 ])assert.ok(app.toLowerCase().includes(text.toLowerCase().replace('gebruik dan','gebruik dan')) || text.startsWith('Gebruik dan') && app.includes('gebruik dan'),text);
 assert.match(app,/judgeGame && \(neutralJudge \|\| state\.language !== "nl" \|\| currentGame\(\)\.id === "dance-competition"\)/);
 assert.match(app,/mode === "battle" && state\.language !== "nl"/);
});

test('All eight Trivia Board levels and both formats score by more correct answers only',()=>{
 for(const {id:level} of LEVELS){for(const [format,mode] of [['team','battle'],['single','duel']]){
  const data=contentForRound(get('trivia-board'),r('trivia-board',format,mode,level));
  assert.match(data.win,/MORE correct answers than the defender/i);
  assert.doesNotMatch(data.win,/at least (?:FOUR|THREE)|\b4 of 6\b/i);
  const nl=dutchGameRules(get('trivia-board'),r('trivia-board',format,mode,level),data);
  assert.match(nl.win,/meer vragen goed beantwoordt dan de tegenstander/);
  assert.doesNotMatch(nl.win,/minstens [34] van de 6/);
 }}
});

test('Dutch shopping card is natural and avoids the unwanted 5-second lead-in',()=>{
 const prompt=dutch('Start with: TOMATO. Add one new item every turn.');
 assert.equal(prompt,'Begin met: TOMAAT. Voeg elke beurt één nieuw item toe.');
 const rules=localized('shopping-basket','team','duel');
 assert.doesNotMatch(rules.description,/Je hebt vijf seconden om te beginnen/);
});

test('Dutch revised minigames follow requested instructions',()=>{
 assert.match(localized('category-flood','team','coop').description,/10 verschillende woorden uit de categorie/);
 assert.match(localized('last-letter-duel','team','battle').description,/Wissel de teams af/);
 assert.match(localized('quickfire-facts','team','duel').description,/zes vragen op het eigen niveau/);
 assert.match(localized('shape-copy','team','duel').description,/omschrijving van de tekening/);
 assert.match(localized('picture-race','team','coop').description,/tonen van de speelkaart/);
 assert.doesNotMatch(localized('sketch-guess','team','coop').win,/hogere doelstelling/);
 assert.doesNotMatch(localized('digit-duel','team','duel').description,/geen timer van 150/);
 assert.doesNotMatch(localized('clock-duel','team','duel').description,/middernacht/);
 assert.match(localized('clock-duel','team','duel').win,/tijdsvragen/);
 assert.match(localized('mime-relay','team','coop').description,/speel de acties één voor één uit/);
 assert.doesNotMatch(localized('count-to-thirty','team','duel').description,/Geen hoofdtimer en geen aparte kaart/);
 assert.match(localized('arm-wrestling','team','duel').description,/Tel af en begin tegelijk/);
 assert.match(localized('riddle-round','team','coop').win,/als minstens 2 van de 3 raadsels goed geraden is/);
 assert.match(localized('rebus','team','battle').description,/beide teams de speelkaart te zien krijgen/);
 assert.match(localized('rebus','single','duel').description,/beide spelers de speelkaart te zien krijgen/);
});

test('Dutch page translator preserves quiz content and returns V4.13 title',()=>{
 let i=0;const textNodes=[{nodeValue:'GAME CARD',parentElement:{closest:()=>false}},{nodeValue:'Skilled · ages 18+',parentElement:{closest:()=>false}}];
 const doc={documentElement:{lang:'en'},body:{},title:'',defaultView:{NodeFilter:{SHOW_TEXT:4}},createTreeWalker(){i=0;return {nextNode:()=>textNodes[i++]||null}},querySelectorAll(){return []}};
 translatePage(doc,'nl');assert.equal(doc.documentElement.lang,'nl');assert.match(doc.title,/V4\.32/);
 assert.equal(textNodes[0].nodeValue,'SPEELKAART');assert.match(textNodes[1].nodeValue,/leeftijd 18\+/);
});
