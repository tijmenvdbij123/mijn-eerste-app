import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {ACTING_PACKS} from '../src/packs/acting.js';
import {ACTION_TRANSLATIONS} from '../src/packs/acting-locales.js';
import {GAMES} from '../src/games.js';
import {makeInitialState,createRound,contentForRound,DIFFICULTIES} from '../src/engine.js';
import {translatePage} from '../src/i18n/nl.js';
import {translateDanishPage} from '../src/i18n/da.js';
const languages=['en','nl','da','sv'];
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

test('The English action sets and all spoken number sequences match V4.30 exactly',()=>{
 const expected={'silent-charades':'d67fdeb8105b7c547f8590a25b016e1cf0f271bb73ddcf397c73f7e6b0b5664c','mime-relay':'f5c8cd123a5d5adff6a180d6a087f482efafdbb2dcb7dd241f08892f1ca2d5f2','reaction-rules':'29fbf5a17f87c91f34398a25b5d59a22f8021c796fe4354fa4b272630d30babb'};
 for(const [id,digest]of Object.entries(expected))assert.equal(hash(Object.values(ACTING_PACKS[id]).flatMap(v=>v.prompts.map(p=>id==='reaction-rules'?p.numbers:p.text))),digest,id);
});
test('All 80 mime/charades cards have complete ordered translations and protected content',()=>{
 const used=new Set();
 for(const id of ['silent-charades','mime-relay'])for(const level of DIFFICULTIES){const bank=ACTING_PACKS[id][level];assert.equal(bank.prompts.length,5);
  for(const p of bank.prompts){assert.equal(p.localizedCard,true);const count=id==='silent-charades'?5:10;assert.equal(p.actionIds.length,count);
   for(const action of p.actionIds)used.add(action);
   for(const l of languages){const v=p.languageVariants[l];assert.equal(v.actions.length,count);assert.equal(v.text.split('\n')[1],v.actions.join(' • '));
    p.actionIds.forEach((action,i)=>assert.equal(v.actions[i],l==='en'?action:ACTION_TRANSLATIONS[action][l]));
    assert.doesNotMatch(v.text,/undefined|null|\[object Object\]/);
   }
  }
 }
 assert.equal(used.size,171);assert.deepEqual([...used].sort(),Object.keys(ACTION_TRANSLATIONS).sort());
});
test('Ambiguous English words use the intended action meaning in all three translations',()=>{
 const expected={
  'Riding a horse':['Paardrijden','Ride på en hest','Rida'],
  'Opening a big present':['Een groot cadeau uitpakken','Åbne en stor gave','Öppna en stor present'],
  'Catching a train':['Een trein halen','Nå et tog','Hinna med ett tåg'],
  'Playing air violin':['Doen alsof je viool speelt','Lade som om man spiller violin','Låtsas spela fiol'],
  'Opening a heavy safe':['Een zware kluis openen','Åbne et tungt pengeskab','Öppna ett tungt kassaskåp'],
  'Operating a crane':['Een hijskraan bedienen','Betjene en kran','Manövrera en lyftkran'],
  'Looking for lost keys':['Zoeken naar kwijtgeraakte sleutels','Lede efter bortkomne nøgler','Leta efter borttappade nycklar'],
 };
 for(const [action,values]of Object.entries(expected))assert.deepEqual(['nl','da','sv'].map(l=>ACTION_TRANSLATIONS[action][l]),values,action);
});
test('All 160 Reaction Rules language cards show only call values, retaining switch position',()=>{
 const counts=[5,5,5,6,10,10,10,20], switches=[0,0,0,3,5,5,5,10];
 for(const [i,level]of DIFFICULTIES.entries())for(const p of ACTING_PACKS['reaction-rules'][level].prompts){
  assert.equal(p.switchAfter,switches[i]);assert.equal(p.numbers.length,counts[i]);
  for(const l of languages){const lines=p.languageVariants[l].text.split('\n\n')[1].split('\n');
   assert.equal(lines.length,counts[i]);assert.ok(lines.every(line=>/^\d+(?:  ← .+)?$/.test(line)));
   assert.deepEqual(lines.map(line=>Number(line.match(/^\d+/)[0])),p.numbers);
   assert.deepEqual(lines.flatMap((line,j)=>line.includes('←')?[j+1]:[]),switches[i]?[switches[i]]:[]);
   assert.ok(!lines.some(line=>/^\d+[.)]/.test(line)));
  }
 }
});
test('DOM translators leave individually split localized card lines untouched',()=>{
 for(const [l,translate]of [['nl',translatePage],['da',translateDanishPage]])for(const id of ['silent-charades','mime-relay','reaction-rules']){
  const lines=ACTING_PACKS[id].grandmaster.prompts[4].languageVariants[l].text.split('\n');
  const nodes=lines.map(nodeValue=>({nodeValue,parentElement:{closest:selector=>selector.includes('[data-no-translate]')?{}:null}}));let i=0;
  translate({documentElement:{},body:{},createTreeWalker:()=>({nextNode:()=>nodes[i++]||null}),querySelectorAll:()=>[]},l);
  assert.deepEqual(nodes.map(n=>n.nodeValue),lines);
 }
});
async function openApp(t,initial,version='4.32'){
 const root={innerHTML:''},events={},key='living-room-battles-v4-32';
 const storage=new Map([['living-room-battles-v'+version.replace('.','-'),JSON.stringify({...initial,version})]]);
 const globals={document:{body:{},documentElement:{},createTreeWalker:()=>({nextNode:()=>null}),querySelector:s=>s==='#app'?root:null,querySelectorAll:()=>[],addEventListener:(type,fn)=>events[type]=fn},window:{scrollTo(){},confirm:()=>true,addEventListener(){}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}};
 for(const [k,v]of Object.entries(globals)){const old=Object.getOwnPropertyDescriptor(globalThis,k);Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k]);}
 await import('../src/app.js?acting431='+Math.random());
 return {root,click:(action,data={})=>events.click({target:{closest:()=>({dataset:{action,...data}})}}),state:()=>JSON.parse(storage.get(key))};
}
function stateFor(id,level,format='team'){
 const s=makeInitialState();s.format=format;s.language=s.contentLanguage='en';s.teams.forEach(t=>t.level=level);s.enabledGameIds=[id];s.screen='play';s.currentRound=createRound(s,()=>0);s.timerRemaining=s.currentRound.duration;return s;
}
for(const id of ['silent-charades','mime-relay','reaction-rules'])test(`Real ${id} UI: every level, supported format, four languages and full screen`,async t=>{
 t.mock.method(globalThis,'setInterval',()=>1);t.mock.method(globalThis,'clearInterval',()=>{});
 for(const level of DIFFICULTIES)for(const format of id==='reaction-rules'?['team','single']:['team']){
  const initial=stateFor(id,level,format),{root,click,state}=await openApp(t,initial);
  const card=contentForRound(GAMES.find(g=>g.id===id),initial.currentRound).prompts[initial.currentRound.promptIndex];
  if(id!=='reaction-rules'){
   assert.ok(!root.innerHTML.includes(escape(card.text.split('\n')[1])));click('toggle-prompt');assert.equal(state().currentRound.promptVisible,false);click('start-timer');click('toggle-prompt');
  }
  const round=structuredClone(state()?.currentRound||initial.currentRound);
  for(const lang of languages){click('set-device-language',{lang});
   const expected=escape(card.languageVariants[lang].text).replace(/\n/g,'<br/>');
   assert.ok(root.innerHTML.includes(expected),`${id}/${level}/${format}/${lang}`);
   assert.match(root.innerHTML,/<div class="prompt-text" data-no-translate>/);
   assert.deepEqual(state().currentRound,round);
   if(lang==='nl'){click('enter-fullscreen');assert.ok(root.innerHTML.includes(expected));click('exit-fullscreen');}
  }
 }
});
test('V4.30 running game upgrades with same card, turn and scores',async t=>{
 const initial=stateFor('mime-relay','skilled');initial.teams[0].score=3;initial.currentRound.promptIndex=4;initial.currentRound.promptVisible=true;initial.timerRemaining=92;initial.timerRunning=true;
 const {click,state,root}=await openApp(t,initial,'4.30');click('set-device-language',{lang:'nl'});
 assert.equal(state().version,'4.32');assert.equal(state().currentRound.promptIndex,4);assert.equal(state().turnIndex,initial.turnIndex);assert.equal(state().teams[0].score,3);assert.equal(state().timerRemaining,92);assert.equal(state().timerRunning,false);
 const expected=ACTING_PACKS['mime-relay'].skilled.prompts[4].languageVariants.nl.text;
 assert.ok(root.innerHTML.includes(escape(expected).replace(/\n/g,'<br/>')));
});
