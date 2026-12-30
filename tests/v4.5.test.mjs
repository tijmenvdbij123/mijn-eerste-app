import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeInitialState, contentForRound } from '../src/engine.js';
import { GAMES } from '../src/games.js';
import { LEVELS } from '../src/levels.js';
import { dutch } from '../src/i18n/nl.js';
import { dutchGameRules } from '../src/i18n/nl-rules.js';

const src = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const game = id => GAMES.find(g => g.id === id);
const localized = (id, { format='team', mode='duel', difficulty='skilled' }={}) => {
  const round={format,mode,difficulty,style:'normal'};
  return dutchGameRules(game(id),round,contentForRound(game(id),round));
};

test('V4.13 release consistency, V4.4 migration, and guest version', () => {
  assert.equal(makeInitialState().version, '4.32');
  assert.match(src('../index.html'), /V4\.32/);
  assert.match(src('../src/app.js'), /living-room-battles-v4-6/);
  assert.match(src('../src/app.js'), /living-room-battles-v4-4/);
  assert.match(src('../src/session.js'), /message\.state\?\.version === "4\.32"/);
});

test('Solo Who Plays wording includes the active player name and answer checker', () => {
  const app=src('../src/app.js');
  assert.match(app, /Geen tegenstander\(s\) deze ronde/);
  assert.match(app, /\$\{escapeHtml\(activeTeam\(\)\.name\)\} moet het doel behalen om een punt te scoren/);
  assert.match(app, /Een tegenstander mag de antwoorden controleren/);
  assert.equal(dutch('Geen tegenstander(s) deze ronde.'), 'Geen tegenstander(s) deze ronde.');
});

test('Difficulty line must require choosing before BOTH starting clock and opening card', () => {
  const app=src('../src/app.js');
  assert.match(app, /Kies het niveau vóór het starten van de klok en het openen van de speelkaart/);
  assert.doesNotMatch(app, /Kies het niveau vóór het starten van de klok of het openen van de speelkaart/);
});

test('Clock rules and red warning stay correctly Dutch after translation', () => {
  const srcApp=src('../src/app.js');
  assert.match(srcApp, /START de timer voordat je de speelkaart opent/);
  assert.match(srcApp, /Begin wanneer je team klaar is om te spelen/);
  assert.match(srcApp, /⏱ Start de timer van \$\{round\.duration\} seconden/);
  assert.match(srcApp, /GEEN TIMER NODIG\. Volg de regels op de speelkaart/);
  assert.doesNotMatch(srcApp, /Volg de regels op de speelkaart\. Er is geen timer nodig/);
  const phrases=[
    'TIMER NODIG: 150 seconden. START de timer voordat je de speelkaart opent.',
    'TIMER NODIG: 60 seconden. Begin wanneer je team klaar is om te spelen.',
    'GEEN TIMER NODIG. Volg de regels op de speelkaart.',
    '⏱ Start de timer van 150 seconden voordat je de speelkaart opent.',
    '⏱ Start de timer van 60 seconden voordat je de speelkaart opent.',
  ];
  for(const p of phrases) assert.equal(dutch(p),p,`Auto-translation altered Dutch text: ${p}`);
});

test('Memory clock explicitly tells players to memorize and write down the digits',()=>{
  const app=src('../src/app.js');
  const phrase='Druk op ‘Begin geheugenspel’: 20 seconden om de cijfers te onthouden → 30 seconden om vanuit het geheugen de cijfers op te schrijven. De fases wisselen automatisch.';
  assert.ok(app.includes(phrase));
  assert.equal(dutch(phrase),phrase);
  assert.match(app,/25 seconden om de woorden te onthouden → 90 seconden/);
  assert.equal(dutch('Start memory challenge ↗'), 'Begin geheugenspel ↗');
});

test('No equipment and paper equipment are correctly named in every game',()=>{
  assert.equal(dutch('No extra equipment'), 'Geen extra benodigdheden');
  assert.equal(dutch('Nee extra benodigdheden'), 'geen extra benodigdheden');
  assert.equal(dutch('Text card and paper'), 'Pen/potlood en papier');
  assert.equal(dutch('Text card, paper optional'), 'Pen/potlood en papier (optioneel)');
  for(const g of GAMES) if(g.equipment==='No extra equipment' || g.equipment==='Text card and paper'){
    assert.ok(['Geen extra benodigdheden','Pen/potlood en papier'].includes(dutch(g.equipment)),g.id);
  }
});

test('Recent turns display Dutch names, and no-turn message matches feedback',()=>{
  const app=src('../src/app.js');
  assert.match(app, /state\.language === "nl" \? dutch\(entry\.gameName\) : state\.language === "da" \? danish\(entry\.gameName\) : entry\.gameName/);
  assert.equal(dutch('Quickfire Facts'), 'Bliksemvragen');
  assert.equal(dutch('Trivia Board'), 'Quizduel');
  assert.equal(dutch('No rounds completed yet. The story starts now.'),'Er is nog niemand aan de beurt geweest. Het avontuur begint nu.');
});

test('Quizduel and Bliksemvragen descriptions use own level (not the own level)',()=>{
  const quiz=localized('trivia-board',{format:'single',mode:'duel'});
  assert.match(quiz.description,/ieder op eigen niveau/);
  assert.doesNotMatch(quiz.description,/ieder op het eigen niveau/);
  const quick=localized('quickfire-facts',{format:'single',mode:'solo'});
  assert.match(quick.description,/vragen op eigen niveau/);
  assert.doesNotMatch(quick.description,/vragen op het eigen niveau/);
});

test('Mime Relay writes nine in full at Competent and Skilled; other tiers retain thresholds',()=>{
  for(const level of LEVELS){
    const r=localized('mime-relay',{format:'team',mode:'coop',difficulty:level.id});
    const text=level.id==='advanced'||level.id==='grandmaster' ? 'tien' : level.id==='competent'||level.id==='skilled' ? 'negen' : 'acht';
    assert.ok(r.win.includes(`minstens ${text} van de tien opdrachten`),`${level.id}: ${r.win}`);
  }
});

test('Alliteration Duel always says zinnetjes van N woorden op, in all 8 tiers',()=>{
  for(const level of LEVELS){
    const r=localized('alliteration-duel',{format:'team',mode:'duel',difficulty:level.id});
    assert.match(r.description,/begrijpelijke zinnetjes van [234] woorden op\./,level.id);
    assert.match(r.description,/Het voorbeeld op de kaart telt NIET mee/);
  }
});
