import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES } from '../src/games.js';
import { DIFFICULTIES, makeInitialState, createRound, contentForRound, availableGames, gameDuration } from '../src/engine.js';
import { ANIMAL_SOUNDS_BY_LEVEL, ANIMAL_SOUND_PACKS, animalSoundRules, animalSoundCopy } from '../src/packs/animal-sounds.js';
import { animalAudioCard, animalAudioUrl, createAnimalAudioPlayer } from '../src/animal-audio.js';
import { suppliesForGame } from '../src/equipment.js';
const game=GAMES.find(g=>g.id==='animal-sounds');
const languages=['en','nl','da','sv'];
const setup=(format,level,lang='en')=>{
 const s=makeInitialState();s.format=format;s.language=s.contentLanguage=lang;
 s.teams.forEach(t=>t.level=level);s.enabledCategories=['memory'];s.enabledGameIds=[game.id];return s;
};
test('Animal sounds is available in every level, cooperative in team and individual in solo',()=>{
 assert.deepEqual(suppliesForGame(game),[]);assert.equal(gameDuration(game),150);
 for(const format of ['team','single'])for(const difficulty of DIFFICULTIES) {
  const s=setup(format,difficulty);
  assert.deepEqual(availableGames(s).map(g=>g.id),[game.id]);
  const r=createRound(s,()=>0);assert.equal(r.gameId,game.id);assert.equal(r.mode,format==='team'?'coop':'solo');assert.equal(r.matchup,null);
  assert.equal(r.promptVisible,false);assert.equal(r.duration,150);
  assert.equal(contentForRound(game,r).prompts.length,25);
 }
});
test('Only explicit play starts a local clip; stop, replay, other clip and errors work',async()=>{
 const p=ANIMAL_SOUND_PACKS.beginner.prompts[0],audio=[];
 const player=createAnimalAudioPlayer(src=>{const a={src,played:0,paused:0,events:{},play(){this.played++;return Promise.resolve()},pause(){this.paused++},addEventListener(e,fn){this.events[e]=fn}};audio.push(a);return a});
 const status={textContent:''};
 const button=i=>({dataset:{index:String(i),sound:p.audioFiles[i]},disabled:false,attrs:{},setAttribute(k,v){this.attrs[k]=v},closest(){return {querySelector:()=>status}}});
 const b0=button(0),b1=button(1);
 assert.equal(audio.length,0);player.play(b0,p,'nl');assert.equal(audio.length,1);assert.equal(audio[0].src,animalAudioUrl(p.audioFiles[0]));assert.equal(b0.attrs['aria-pressed'],'true');
 player.play(b0,p,'nl');assert.equal(audio[0].paused,1);assert.equal(audio.length,1);
 player.play(b0,p,'nl');player.play(b1,p,'nl');assert.equal(audio[1].paused,1);assert.equal(audio[2].played,1);audio[2].events.ended();assert.equal(b1.attrs['aria-pressed'],'false');
 player.play(b0,p,'nl');audio[3].events.error();assert.equal(status.textContent,animalSoundCopy('nl').error);
 const fake=button(2);fake.dataset.sound='../secret.mp3';player.play(fake,p,'nl');assert.equal(audio.length,4);b0.disabled=true;player.play(b0,p,'nl');assert.equal(audio.length,4);
});
test('Play screen opens five controls only after start and reveals localized answer key only after completion',async()=>{
 const originalSet=globalThis.setInterval,originalClear=globalThis.clearInterval;
 globalThis.setInterval=()=>123456;globalThis.clearInterval=()=>{};
 try {
  for(const lang of languages)for(const format of ['team','single']){
   const state=setup(format,'beginner',lang);state.screen='play';state.currentRound=createRound(state,()=>0);state.timerRemaining=150;
   const root={innerHTML:'',insertAdjacentHTML(_where,val){this.innerHTML+=val}};
   const handlers={};const saves=[];
   globalThis.document={documentElement:{},body:{},defaultView:{NodeFilter:{SHOW_TEXT:4}},createTreeWalker:()=>({nextNode:()=>null}),querySelector:q=>q==='#app'?root:null,querySelectorAll:()=>[],addEventListener:(name,fn)=>{handlers[name]=fn}};
   globalThis.localStorage={getItem:k=>k==='living-room-battles-v4-32'?JSON.stringify(state):null,setItem:(k,v)=>saves.push(JSON.parse(v))};
   globalThis.window={scrollTo(){},alert(){},confirm(){return true},addEventListener(){}};
   await import(`../src/app.js?animal-${lang}-${format}`);
   const click=action=>handlers.click({target:{closest:()=>({dataset:{action}})}});
   assert.doesNotMatch(root.innerHTML,/data-action="play-animal-sound"/);click('toggle-prompt');assert.doesNotMatch(root.innerHTML,/data-action="play-animal-sound"/);
   click('start-timer');click('toggle-prompt');assert.equal((root.innerHTML.match(/data-action="play-animal-sound"/g)||[]).length,5);assert.doesNotMatch(root.innerHTML,/class="answer-box"/);
   click('finish-and-reveal');assert.match(root.innerHTML,/class="answer-box"/);
   assert.match(root.innerHTML,new RegExp(ANIMAL_SOUNDS_BY_LEVEL.beginner[0][languages.indexOf(lang)+1]));
   assert.ok(saves.at(-1).currentRound.timerExpired);assert.equal(saves.at(-1).timerRunning,false);
  }
 }finally{globalThis.setInterval=originalSet;globalThis.clearInterval=originalClear;}
});
