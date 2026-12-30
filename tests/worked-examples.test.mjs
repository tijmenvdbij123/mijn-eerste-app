import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EXAMPLE_GAME_IDS, exampleUi, workedExample } from '../src/examples.js';
import { GAMES } from '../src/games.js';
import { makeInitialState, makeTeam, gameDuration } from '../src/engine.js';

const expected = ['rebus','riddle-round','last-letter-duel','category-flood','rhyme-rally','shopping-basket','target-number','missing-numbers','alphabet-story','count-to-thirty','codebreaker','word-length-staircase','no-e-parade','guessing-the-word','text-memory'];
const locales = ['en','nl','da'];
const file = name => readFileSync(new URL(name, import.meta.url),'utf8');

test('V4.32: all earlier worked examples plus Missing Numbers are available in three languages', () => {
  assert.deepEqual(EXAMPLE_GAME_IDS,expected);
  for (const id of expected) {
    assert.ok(GAMES.some(g => g.id === id),id);
    for (const lang of locales) {
      const e=workedExample(id,lang,{ difficulty:'competent', format:'team', mode:'duel' });
      assert.ok(e,`${lang}/${id}`);
      for (const key of ['title','intro','task','answer','why']) {
        assert.ok(e[key].length > (key === "intro" || key === "why" ? 18 : 2),`${lang}/${id}/${key}`);
        assert.doesNotMatch(e[key], /\bundefined\b|\{target\}|\{previous\}/);
      }
      const ui=exampleUi(lang);
      assert.ok(ui.icon && ui.heading && ui.footer && ui.close);
    }
  }
  assert.equal(workedExample('team-trivia','en'),null);
});

test('Rebus examples genuinely spell a valid secret word in EN/NL/DA',()=>{
  const expectedWords={en:'BAG',nl:'BAL',da:'BIL'};
  for (const lang of locales) {
    const lines=workedExample('rebus',lang).answer.split('\n');
    const letters=lines.slice(0,3).map(s=>s.match(/→\s*([A-ZÆØÅ])$/u)?.[1]);
    assert.equal(letters.join(''),expectedWords[lang]);
    assert.equal(lines[3].split(': ').pop(),expectedWords[lang]);
  }
});

test('Worked calculations and alphabet-letter chains have real solutions',()=>{
  for(const lang of locales){
    const number=workedExample('target-number',lang);
    assert.match(number.answer,/1 \+ 2 \+ 3 \+ 8 = 14/);
    const chain=workedExample('last-letter-duel',lang).answer.split(' → ');
    assert.equal(chain.length,4);
    for(let i=1;i<chain.length;i++) {
      assert.equal(Array.from(chain[i-1]).at(-1),Array.from(chain[i])[0],`${lang} step ${i}`);
    }
    const story=workedExample('alphabet-story',lang).answer.split('\n');
    assert.equal(story.length,4);
    for(let i=0;i<4;i++) assert.equal(story[i][0],String.fromCharCode(65+i));
  }
});

test('Count to Thirty, Category Flood and Codebreaker examples adapt to real levels and duel rules',()=>{
  for (const lang of locales) {
    const young=workedExample('count-to-thirty',lang,{difficulty:'novice'});
    const older=workedExample('count-to-thirty',lang,{difficulty:'grandmaster'});
    assert.match(young.answer,/20$/m);
    assert.match(older.answer,/30$/m);
    for (const [level,amount] of [['novice',8],['amateur',10],['grandmaster',10]]) {
      const category=workedExample('category-flood',lang,{difficulty:level,mode:'solo',format:'single'});
      assert.equal(category.answer.split(', ').length,amount);
    }
    const duel=workedExample('category-flood',lang,{difficulty:'skilled',mode:'duel',format:'single'});
    assert.match(duel.answer, /8/);
    assert.match(duel.answer, /6/);
    const code=workedExample('codebreaker',lang);
    assert.match(code.task,/1T/);
    assert.match(code.answer,/11 = K|3 = C/);
  }
});

test('The help icon is alongside each game title including cardless Count to Thirty, for host and guests',()=>{
  const app=file('../src/app.js');
  assert.match(app,/EXAMPLE_GAME_IDS\.includes\(game\.id\)/);
  assert.match(app,/class="example-help-icon" data-action="open-example"/);
  assert.match(app,/function exampleDialog\(/);
  assert.match(app,/data-action="close-example"/);
  assert.match(app,/currentGame\(\)\?\.id !== examplePopup\.gameId/);
  assert.match(app,/if \(action === "open-example"[\s\S]*?if \(!canControl\(\)/);
  assert.match(app,/\$\{game\.noGameCard \? "" :/);
  assert.match(app,/let examplePopup = null; \/\/ Local-only/);
});

test('Example popup cannot affect current challenge, timer, score, reveal flags or shared session',()=>{
  const app=file('../src/app.js');
  const exampleHandler=app.slice(app.indexOf('if (action === "open-example"'),app.indexOf('if (!canControl()'));
  assert.doesNotMatch(exampleHandler,/save\(\)|pauseTimer\(|state\.currentRound\s*=|state\.timerRemaining\s*=|finishRound\(/);
  assert.match(app,/data-no-translate>\s*\n    <section class="example-dialog"/);
  const html=file('../index.html');
  assert.match(html,/V4\.32/);
  const engine=file('../src/engine.js');
  const session=file('../src/session.js');
  assert.equal(makeInitialState().version,'4.32');
  assert.match(app,/hostState\.version !== "4\.32"/);
  assert.match(session,/message\.state\?\.version === "4\.32"/);
  assert.match(engine,/version: "4\.32"/);
});

// End-to-end screen test with a lightweight DOM shim. This checks the actual
// delegated click handler without a browser or any external services.
async function mockGameScreen(id, lang = 'en', level = 'skilled') {
  const game = GAMES.find(x=>x.id===id);
  const state = makeInitialState();
  state.format='single'; state.language=lang; state.contentLanguage=lang;
  state.screen='play'; state.roundNumber=1;
  state.teams=[makeTeam(0,'single'),makeTeam(1,'single')].map(t=>({...t,level}));
  state.currentRound={
    gameId:id,format:'single',mode:id==='category-flood'||id==='riddle-round'||id==='codebreaker'?'solo':'duel',
    difficulty:level,contentLanguage:lang,duration:gameDuration(game),promptIndex:0,defenderPromptIndex:0,
    style:null,stageIndex:0,promptVisible:false,revealUsed:false,answerVisible:false,timerExpired:false,
    revealRemaining:null,matchup:{method:'assigned',defenderTeamId:state.teams[1].id,activePlayerIndex:0,defenderPlayerIndex:0},
  };
  state.timerRemaining=gameDuration(game);
  const initial=JSON.stringify(state);
  const root={innerHTML:'',insertAdjacentHTML(position,text){this.innerHTML+=text;}};
  const listeners={};let saves=0;
  globalThis.document={
    querySelector: (selector)=>selector==='#app'?root:null,
    querySelectorAll: ()=>[],
    addEventListener:(name,handler)=>{listeners[name]=handler;},
  };
  globalThis.localStorage={
    getItem:(key)=>key==='living-room-battles-v4-12'?initial:null,
    setItem:()=>{saves++;},
  };
  globalThis.window={scrollTo(){},alert(){},confirm(){return true;}};
  const uid=`v412-${id}-${lang}-${Math.random().toString(36).slice(2)}`;
  await import(`../src/app.js?${uid}`);
  const click = action => listeners.click({target:{closest: () => ({dataset:{action}})}});
  return { root, click, getSaves:()=>saves, initial };
}

test('Rendered game screen opens/closes the example without changing state (including cardless game)', async()=>{
  for(const id of ['rebus','category-flood','count-to-thirty']) {
    const screen=await mockGameScreen(id);
    assert.match(screen.root.innerHTML,/class="example-help-icon"/);
    assert.doesNotMatch(screen.root.innerHTML,/class="example-dialog"/);
    const savesBefore=screen.getSaves();
    screen.click('open-example');
    assert.match(screen.root.innerHTML,/class="example-dialog"/);
    assert.match(screen.root.innerHTML,/PRACTICE CARD/);
    assert.equal(screen.getSaves(),savesBefore,'opening an example saved or broadcast gameplay state');
    screen.click('close-example');
    assert.doesNotMatch(screen.root.innerHTML,/class="example-dialog"/);
    assert.equal(screen.getSaves(),savesBefore,'closing an example saved or broadcast gameplay state');
  }
});
