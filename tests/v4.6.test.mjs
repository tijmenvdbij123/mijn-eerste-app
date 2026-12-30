import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAMES, CATEGORIES } from '../src/games.js';
import { DANCE_SONGS } from '../src/packs/dance-songs.js';
import { LEVELS, OPEN_MATCHUP_GAME_IDS } from '../src/levels.js';
import { makeInitialState, makeTeam, availableGames, canPlayGame, createRound, skipCurrentChallenge, validateSetup, gameDuration, allowedDefenders, finishRound } from '../src/engine.js';
import { modesForSingle, singleContent } from '../src/single-mode.js';
import { dutch } from '../src/i18n/nl.js';
import { danish } from '../src/i18n/da.js';
import { dutchGameRules } from '../src/i18n/nl-rules.js';
import { danishGameRules } from '../src/i18n/da-rules.js';
const file = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const dance = GAMES.find(g => g.id === 'dance-competition');
const setup = (format,n) => {
 const s=makeInitialState();s.format=format;s.screen='setup';s.teams=Array.from({length:n},(_,i)=>({...makeTeam(i,format),level:'skilled'}));return s;
};

test('4.13 game identity remains Living Room Battles in all three languages',()=>{
 assert.equal(makeInitialState().version,'4.32');
 for(const translate of [dutch,danish])assert.equal(translate('Living Room Battles'),'Living Room Battles');
 assert.match(file('../index.html'),/data-no-translate/);
 assert.match(file('../index.html'),/<strong>LIVING ROOM<\/strong><small>BATTLES<\/small>/);
 assert.match(file('../index.html'),/V4\.32/);
});
test('new category names do not include new in English, Dutch or Danish',()=>{
 assert.equal(CATEGORIES.find(c=>c.id==='party-challenges').name,'Party Challenges');
 assert.equal(CATEGORIES.find(c=>c.id==='topic-trivia').name,'Topic Trivia');
 assert.equal(dutch('Party Challenges'),'Party-uitdagingen');
 assert.equal(dutch('Topic Trivia'),'Themaquizzen');
 assert.equal(danish('Party Challenges'),'Festudfordringer');
 assert.equal(danish('Topic Trivia'),'Emnequizzer');
});
test('solo showdown has two to six players; teams still have two to six teams',()=>{
 for(let n=2;n<=6;n++){
   const s=setup('single',n); assert.equal(validateSetup(s),null,`solo ${n}`);
 }
 assert.match(validateSetup(setup('single',7)),/2–6/);
 assert.equal(validateSetup(setup('team',6)),null);
 assert.match(validateSetup(setup('team',7)),/between 2 and 6 teams/);
 assert.match(file('../src/app.js'),/state\.teams\.length < \(state\.format === "single" \? 6 : 6\)/);
});
test('Dancing Competition has 50 distinct real song titles, unaltered on cards',()=>{
 assert.equal(GAMES.length,49);
 assert.equal(GAMES.filter(g=>g.category==='party-challenges').length,8);
 assert.equal(DANCE_SONGS.length,50);
 assert.equal(new Set(DANCE_SONGS.map(s=>s.title)).size,50);
 assert.equal(dance.prompts.length,50);
 assert.equal(dance.category,'party-challenges');
 assert.equal(dance.mode,'duel');
 assert.equal(gameDuration(dance),60);
 for(const [i,song] of DANCE_SONGS.entries())assert.equal(dance.prompts[i].text,`Dance on the first one minute of this song: ${song.title} — ${song.artist}`);
 assert.match(file('../src/app.js'),/"Dans op de eerste minuut van dit nummer: "/);
 assert.match(file('../src/app.js'),/"Dans til det første minut af denne sang: "/);
 assert.match(file('../src/app.js'),/"dance-competition", "no-e-parade"\]\.includes\(game.id\)/);
});
test('Dancing Competition is only selectable for three or more solo players, all levels can duel',()=>{
 assert.deepEqual(modesForSingle(dance),['duel']);
 assert.ok(OPEN_MATCHUP_GAME_IDS.has(dance.id));
 assert.equal(canPlayGame(setup('single',2),dance),false);
 for(const n of [3,4,5,6]) for(const level of LEVELS){
  const s=setup('single',n);s.teams.forEach(t=>t.level=level.id);
  assert.equal(canPlayGame(s,dance),true,`${n} players, ${level.id}`);
  const r=createRound({...s,enabledCategories:['party-challenges'],enabledGameIds:['dance-competition']});
  assert.equal(r.gameId,dance.id);assert.equal(r.mode,'duel');assert.equal(r.duration,60);
  assert.ok(r.matchup.defenderTeamId);assert.ok(s.teams.some(t=>t.id!==s.teams[0].id && t.id!==r.matchup.defenderTeamId));
 }
 const mixed=setup('team',2);mixed.teams[0].level='beginner';mixed.teams[1].level='grandmaster';
 assert.equal(canPlayGame(mixed,dance),true);
});
test('Dancing Competition Dutch and Danish rules cover judges and playback',()=>{
 const s=setup('single',3);
 const round={difficulty:'novice',mode:'duel',format:'single'};
 const base={description:dance.description,win:dance.win,prompts:dance.prompts};
 const nl=dutchGameRules(dance,round,base);const da=danishGameRules(dance,round,base);
 assert.match(nl.description,/neutrale derde speler/);
 assert.match(nl.description,/streamingdienst/);
 assert.match(da.description,/neutral tredje spiller/);
 assert.match(da.description,/streamingtjeneste/);
 for(const a of [nl,da])assert.match(a.win,/punt|point/);
});
test('category game selections actually constrain availability, without changing the original other games',()=>{
 const s=setup('team',2);
 assert.equal(availableGames(s).length,49);
 s.enabledGameIds=['team-trivia'];
 assert.deepEqual(availableGames(s).map(g=>g.id),['team-trivia']);
 s.enabledCategories=['party-challenges'];
 assert.deepEqual(availableGames(s),[]);
 s.enabledGameIds=['dance-competition'];
 assert.deepEqual(availableGames(s).map(g=>g.id),['dance-competition']);
 assert.ok(GAMES.find(g=>g.id==='rhyme-rally'));
});
test('individual game selectors provide expand/collapse, defaults, select-all and clear-all',()=>{
 const ui=file('../src/app.js');
 for(const key of ['expand-category','select-category-games','clear-category-games','category-game','selectedCount','enabledGameIds']) assert.ok(ui.includes(key),key);
 assert.match(ui,/aria-expanded/);
 assert.match(ui,/data-role="category-game"/);
 assert.match(ui,/const choices = new Set\(state\.enabledGameIds \|\| GAMES\.map/);
});
test('skipping changes minigame but never changes current team, score, round or language',()=>{
 const state=setup('team',3);state.screen='play';state.roundNumber=4;state.turnIndex=1;
 state.teams[1].score=3;
 state.language='nl';state.currentRound=createRound(state,()=>0.11);
 state.timerRemaining=77;state.timerRunning=true;
 const copy=JSON.parse(JSON.stringify(state));
 const next=skipCurrentChallenge(state,()=>0.74);
 assert.notEqual(next.currentRound.gameId,state.currentRound.gameId);
 assert.equal(next.turnIndex,1);assert.equal(next.roundNumber,4);assert.equal(next.teams[1].score,3);
 assert.equal(next.language,'nl');assert.equal(next.timerRunning,false);assert.equal(next.timerRemaining,next.currentRound.duration);
 assert.deepEqual(state,copy,'state is not mutated by skip');
});
test('skipping with exactly one selected game gives a different question but same minigame',()=>{
 const state=setup('team',2);state.screen='play';state.enabledCategories=['party-challenges'];state.enabledGameIds=['dance-competition'];
 state.currentRound=createRound(state,()=>0.0);
 const next=skipCurrentChallenge(state,()=>0.5);
 assert.equal(next.currentRound.gameId,'dance-competition');
 assert.notEqual(next.currentRound.promptIndex,state.currentRound.promptIndex);
 assert.equal(next.roundNumber,state.roundNumber);
});
test('skip requires a confirmation modal, has three-language copy, is also accessible fullscreen',()=>{
 const app=file('../src/app.js');
 for(const text of ['Uitdaging overslaan?','Spring opgaven over?','Skip this challenge?','confirm-skip','cancel-skip'])assert.ok(app.includes(text),text);
 assert.match(app,/"skip-challenge"/);
 assert.match(app,/pauseTimer\(\); \/\/ No time is lost while the confirmation dialog is open/);
 assert.match(app,/skipCurrentChallenge\(state\)/);
 assert.match(app,/fullScreen \? `\$\{canControl\(\) \? button\("↷ Skip question"/);
});
test('language switching is local to each device; host and guest can change midgame',()=>{
 const app=file('../src/app.js');
 assert.match(app,/LANGUAGE_PREFERENCE_KEY/);
 assert.match(app,/localStorage\.setItem\(LANGUAGE_PREFERENCE_KEY, language\)/);
 assert.match(app,/hostState, language: localLanguageOverride \|\| hostState\.language/);
 assert.match(app,/if \(action === "set-device-language"\)/);
 assert.match(app,/if \(canControl\(\)\) save\(\)/);
 assert.match(file('../index.html'),/id="device-language-switcher"/);
 assert.match(file('../assets/style.css'),/device-language-switcher \{ position: fixed/);
});
test('new game never awards points to defenders regardless of the score decision',()=>{
 const s=setup('team',2);s.screen='play';s.enabledCategories=['party-challenges'];s.enabledGameIds=['dance-competition'];s.currentRound=createRound(s,()=>0.22);
 const after=finishRound(s,true,()=>0.22);
 assert.equal(after.teams[0].score,1);assert.equal(after.teams[1].score,0);
});
