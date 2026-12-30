import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { danish } from '../src/i18n/da.js';
import { reviewedDanishInterface } from '../src/i18n/da-reviewed-interface.js';
import { makeInitialState } from '../src/engine.js';
import { GAMES } from '../src/games.js';

const text = file => readFileSync(new URL(file,import.meta.url),'utf8');
const translate = s => danish(s);

test('V4.13 version consistency, migration from V4.9, and shared sessions',()=>{
 assert.equal(makeInitialState().version,'4.32');
 const app=text('../src/app.js');
 assert.match(app,/living-room-battles-v4-10/);
 assert.match(app,/localStorage\.getItem\("living-room-battles-v4-9"\)/);
 assert.match(app,/hostState\.version !== "4\.32"/);
 assert.match(text('../src/session.js'),/message\.state\?\.version === "4\.32"/);
 assert.match(text('../index.html'),/Living Room Battles V4\.32/);
 assert.match(text('../src/i18n/da.js'),/V4\.32 — Spilaften/);
 assert.equal(GAMES.length,49);
});

test('Solo setup sentences have reviewed, fluent Danish',()=>{
 assert.equal(translate('Enter 2 to 6 player names. Each person has exactly one team and an individual score.'),
 'Indtast navnene på 2 til 6 spillere. Hver spiller udgør sit eget hold og har sin egen pointscore.');
 assert.match(translate("Choose a proficiency for each player. By default, questions use that person's level. Intellectual/strategy duels match opponents of the same or one adjacent level; trivia can compare different levels using different questions."),/videns- og strategidueller/);
 assert.doesNotMatch(translate('This player is their own team. Their score counts only on their turns.'),/their|turns|score counts/i);
 assert.equal(translate('PLAYER 5 · ONE-PERSON TEAM'),'SPILLER 5 · HOLD MED ÉN SPILLER');
 assert.equal(translate('Advanced · ages 18+ hard'),'Avanceret · fra 18 år (svær)');
 assert.equal(translate('Grandmaster · ages 18+ expert'),'Stormester · fra 18 år (ekspert)');
});

test('Team setup, rounds and category settings are idiomatic Danish',()=>{
 assert.equal(translate("Rename your teams and enter every player's name."),'Giv holdene navne, og indtast navnene på alle spillerne.');
 assert.match(translate("Choose a proficiency for each team. By default, questions use that team's level. Intellectual/strategy duels match opponents of the same or one adjacent level; trivia can compare different levels using different questions."),/aktive holds niveau/);
 assert.equal(translate('One round means every team gets exactly one turn, in order.'),'En runde betyder, at hvert hold kommer til én gang i rækkefølge.');
 assert.equal(translate(' of 10 categories enabled'),' af 10 kategorier valgt');
 assert.equal(translate('+ Add third player'),'+ Tilføj en tredje spiller');
});

test('Who Plays works for coop, solo and dynamically selected opponents',()=>{
 assert.equal(translate('Every member of '),'Alle spillere på ');
 assert.match(translate(' works toward the same point. No defending team in this round.'),/samarbejder om at få ét point/);
 assert.equal(translate('No defender competes in this round. Player 1 must meet the listed target to earn the point. Anyone else may check the answers but cannot score.'),
 'Der er ingen modstander i denne runde. Player 1 skal nå målet for at få et point. En anden spiller må kontrollere svarene.');
 assert.equal(translate('The active team, Team Alpha, chooses BOTH its own player and the opposing player.'),
 'Det aktive hold, Team Alpha, vælger både sin egen spiller og en spiller fra modstanderholdet.');
 assert.equal(translate('The active player, Emma, chooses an opponent.'),'Den aktive spiller, Emma, vælger en modstander.');
});

test('Clock instructions, warnings and no-timer panels have complete Danish sentences',()=>{
 assert.equal(translate('CLOCK NEEDED: 150 seconds. START the timer BEFORE revealing the game card.'),
 'TIMER NØDVENDIG: 150 sekunder. START timeren, før du åbner spilkortet.');
 assert.equal(translate('CLOCK NEEDED: 60 seconds. Start when your team is ready to play.'),
 'TIMER NØDVENDIG: 60 sekunder. Start timeren, når holdet er klar til at spille.');
 assert.equal(translate('⏱ Start the 150-second timer before revealing this card.'),
 '⏱ Start timeren på 150 sekunder, før du åbner spilkortet.');
 assert.equal(translate('◷ NO CLOCK NEEDED'),'◷ INGEN TIMER NØDVENDIG');
 assert.equal(translate('◷ CLOCK INSTRUCTIONS'),'◷ TIMERINSTRUKTIONER');
 const app=text('../src/app.js');
 assert.match(app,/20 sekunder til at huske cifrene → 30 sekunder til at skrive cifrene ned fra hukommelsen/);
 assert.match(app,/25 sekunder til at huske ordene → 90 sekunder til at skrive ordene ned fra hukommelsen/);
 assert.match(app,/state\.format === "single" \? "Start timeren, når du er klar til at spille/);
 assert.match(app,/<div class="clock-rule"><strong>◷ CLOCK INSTRUCTIONS<\/strong><p \$\{state\.language === "da" \|\| game\.id === "simon-says" \|\| WORD_DUEL_IDS\.has\(game\.id\) \? "data-no-translate"/);
});

test('Opponent and preview instructions are complete grammatical Danish',()=>{
 assert.equal(translate(' to study the card. It then hides automatically. If something goes wrong, use the confirmed re-view option to restart both clocks.'),
 ' til at studere spilkortet. Derefter skjules det automatisk. Hvis noget går galt, kan værten efter bekræftelse vise kortet igen og nulstille begge timere.');
 assert.equal(translate('🛡 The defending side can stop the point, but never earn one this turn.'),
 '🛡 Modstanderen kan forhindre det aktive hold i at få point, men kan ikke selv få point på denne tur.');
 assert.match(text('../src/app.js'),/Modstanderen kan forhindre den aktive spiller i at få point/);
 assert.equal(translate('Hold A'),'Hold A');
 assert.equal(translate('Team A'),'Hold A');
 assert.equal(translate('Hold A: Skilled (18+)'),'Hold A: Dygtig (18+)');
});

test('Result, previous turns and equipment wording is properly localized',()=>{
 assert.equal(translate('Did Hold A win?'),'Har Hold A vundet?');
 assert.equal(translate('LAST 5 RESULTS'),'SENESTE 5 RESULTATER');
 assert.equal(translate('No rounds completed yet. The story starts now.'),'Ingen har været på tur endnu. Eventyret begynder nu.');
 assert.equal(translate('✎ No extra equipment'),'✎ Intet ekstra udstyr');
 assert.equal(translate('✎ Text card and paper'),'✎ Pen/blyant og papir');
 assert.equal(translate('Stable table; clear space'),'Et stabilt bord og god plads');
 assert.equal(translate('↺ Play another game'),'↺ Spil igen');
 assert.equal(translate('Quickfire Facts'),'Hurtigquiz');
 assert.equal(translate('Shape Copy'),'Kopiér figuren');
});

test('Difficulty guidance and disabled options are Danish throughout',()=>{
 assert.equal(translate('Default: Skilled (18+). Choose before starting the clock or revealing the card.'),
 'Standardniveau: Dygtig (18+). Vælg niveau, før du starter timeren og åbner spilkortet.');
 assert.equal(translate('Default: Beginner (4–7). Change level before judging the result.'), 'Standardniveau: Begynder (4–7).');
 assert.equal(translate('Beginner (4–7) · not available for this game'),'Begynder (4–7) · ikke tilgængeligt i dette spil');
 assert.equal(translate('Advanced (18+ hard)'),'Avanceret (18+ · svær)');
});

test('New reviewed interface resource is integrated without changing question datasets',()=>{
 assert.equal(typeof reviewedDanishInterface,'function');
 assert.match(text('../src/i18n/da.js'),/import \{ reviewedDanishInterface \} from '\.\/da-reviewed-interface\.js'/);
 assert.match(text('../src/i18n/da.js'),/const verifiedUi=reviewedDanishInterface\(raw\)/);
 assert.equal(translate('What is the capital of France?'),'Hvad er hovedstaden i Frankrig?');
 assert.equal(translate('Living Room Battles'),'Living Room Battles');
});
