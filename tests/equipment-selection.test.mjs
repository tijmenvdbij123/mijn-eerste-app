import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAMES, CATEGORIES } from '../src/games.js';
import { makeInitialState, makeTeam, validateSetup, availableGames } from '../src/engine.js';
import { SUPPLY_KEYS, SUPPLY_LABELS, EQUIPMENT_UI, suppliesForGame, selectedGames, requiredSupplies, excludedGames, stateWithAvailableSupplies } from '../src/equipment.js';
import { SessionLink, SESSION_SYNC_MS } from '../src/session.js';

const game = id => GAMES.find(g => g.id === id);
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const scenario = (gameIds, format = 'team') => {
  const state = makeInitialState();
  state.format = format;
  state.language = state.contentLanguage = 'en';
  state.screen = 'setup';
  state.teams = [makeTeam(0,format),makeTeam(1,format)];
  state.enabledCategories = [...new Set(gameIds.map(id=>game(id).category))];
  state.enabledGameIds = gameIds;
  return state;
};

test('V4.32 still has all V4.18 games and requires equipment in both formats',()=>{
  assert.equal(makeInitialState().version,'4.32');
  assert.equal(GAMES.length,49);assert.equal(CATEGORIES.length,10);
  assert.equal(availableGames(makeInitialState()).length,49);
  assert.equal(availableGames({...makeInitialState(),format:'single'}).length,42);
  assert.deepEqual(SUPPLY_KEYS,['paper','pen','table','space','music']);
  for(const lang of ['en','nl','da']){
    assert.deepEqual(Object.keys(SUPPLY_LABELS[lang]),SUPPLY_KEYS);
    for(const value of Object.values(EQUIPMENT_UI[lang]))assert.ok(value.trim());
  }
});

test('Equipment requirements are derived from actual catalogue, not categories or unselected games',()=>{
  assert.deepEqual(suppliesForGame(game('paper-plane-flight')),['paper','space']);
  assert.deepEqual(suppliesForGame(game('sketch-guess')),['paper','pen']);
  assert.deepEqual(suppliesForGame(game('word-recall-battle')),['paper','pen']);
  assert.deepEqual(suppliesForGame(game('arm-wrestling')),['table','space']);
  assert.deepEqual(suppliesForGame(game('dance-competition')),['music']);
  assert.deepEqual(suppliesForGame(game('no-e-parade')),[]);
  assert.deepEqual(suppliesForGame(game('guessing-the-word')),[]);
  assert.deepEqual(suppliesForGame(game('team-trivia')),[],'optional paper must not exclude a game');
  const state=scenario(['paper-plane-flight','make-laugh']);
  assert.deepEqual(requiredSupplies(state),['paper','space']);
  assert.equal(selectedGames(state).length,2);
  state.uncheckedSupplies=['paper'];
  assert.deepEqual(excludedGames(state).map(g=>g.id),['paper-plane-flight']);
  assert.deepEqual(stateWithAvailableSupplies(state).enabledGameIds,['make-laugh']);
  assert.deepEqual(state.enabledGameIds,['paper-plane-flight','make-laugh'],'not removed before confirmation');
});

test('Each unchecked material removes all games requiring it, without breaking team eligibility',()=>{
  const state=scenario(['paper-plane-flight','sketch-guess','arm-wrestling','make-laugh']);
  state.uncheckedSupplies=['paper','table'];
  assert.deepEqual(excludedGames(state).map(g=>g.id),['sketch-guess','arm-wrestling','paper-plane-flight']);
  const ready=stateWithAvailableSupplies(state);
  assert.deepEqual(ready.enabledGameIds,['make-laugh']);
  assert.equal(validateSetup(ready),null);
  assert.equal(state.enabledGameIds.length,4);
  const none=scenario(['sketch-guess']);none.uncheckedSupplies=['paper'];
  assert.ok(validateSetup(stateWithAvailableSupplies(none)),'must not start an empty match');
});

test('Solo only considers its eligible games for equipment list',()=>{
  const state=scenario(['sketch-guess','paper-plane-flight','make-laugh'],'single');
  assert.deepEqual(selectedGames(state).map(g=>g.id),['make-laugh','paper-plane-flight']);
  assert.deepEqual(requiredSupplies(state),['paper','space']);
  state.uncheckedSupplies=['paper'];
  assert.deepEqual(excludedGames(state).map(g=>g.id),['paper-plane-flight']);
});

async function screen({lang='en',items=['paper-plane-flight','make-laugh'],format='team',fromPrevious=false}={}) {
  const state=scenario(items,format);
  state.language=lang;state.contentLanguage=lang;
  if(fromPrevious)state.version='4.18';
  const root={innerHTML:'',insertAdjacentHTML(_where,html){this.innerHTML+=html;}};
  const handlers={};const saves=[];
  globalThis.document={ documentElement:{}, defaultView:{NodeFilter:{SHOW_TEXT:4}},
    createTreeWalker:()=>({nextNode:()=>null}),
    querySelector:sel=>sel==='#app'?root:null,querySelectorAll:()=>[],
    addEventListener:(event,callback)=>{handlers[event]=callback},
  };
  globalThis.localStorage={getItem:key=>key===(fromPrevious?'living-room-battles-v4-18':'living-room-battles-v4-32')?JSON.stringify(state):null,
    setItem:(key,value)=>saves.push([key,JSON.parse(value)])};
  globalThis.window={scrollTo(){},alert(){},confirm(){return true},addEventListener(){}};
  await import(`../src/app.js?equipment-${lang}-${format}-${Math.random().toString(36).slice(2)}`);
  const click = action => handlers.click({target:{closest:()=>({dataset:{action}})}});
  const equipment = (item,checked) => handlers.change({target:{dataset:{role:'equipment-item'},value:item,checked}});
  return {root,handlers,saves,click,equipment};
}

test('The pregame equipment screen starts checked and offers a warning / back / continue in Dutch',async()=>{
  const ui=await screen({lang:'nl'});
  ui.click('start-game');
  assert.match(ui.root.innerHTML,/Welkom bij het spel!/);
  assert.match(ui.root.innerHTML,/Papier/);
  assert.match(ui.root.innerHTML,/Vrije ruimte/);
  assert.doesNotMatch(ui.root.innerHTML,/Pen of potlood/);
  assert.match(ui.root.innerHTML,/data-role="equipment-item" value="paper" checked/);
  ui.equipment('paper',false);
  assert.match(ui.root.innerHTML,/1 \/ 2/);
  ui.click('confirm-equipment');
  assert.match(ui.root.innerHTML,/Let op: deze spellen vervallen/);
  assert.match(ui.root.innerHTML,/Papieren vliegtuigje|Vouw een papieren vliegtuig|Fold a Paper Plane/);
  ui.click('back-equipment');
  assert.match(ui.root.innerHTML,/Welkom bij het spel!/);
  assert.match(ui.root.innerHTML,/value="paper"\s+\/>/);
  ui.click('confirm-equipment');
  ui.click('begin-without-games');
  assert.match(ui.root.innerHTML,/game-dashboard/);
  const final=ui.saves.at(-1)[1];
  assert.deepEqual(final.enabledGameIds,['make-laugh']);
  assert.equal(final.screen,'play');
});

test('All-checked supplies skip warning; no-supplies games work directly',async()=>{
  const ui=await screen({items:['make-laugh']});
  ui.click('start-game');
  assert.match(ui.root.innerHTML,/need no extra supplies/);
  ui.click('confirm-equipment');
  assert.match(ui.root.innerHTML,/game-dashboard/);
});

test('Equipment screens are explicitly localized for English and Danish',async()=>{
  const ui=await screen({lang:'da'});
  ui.click('start-game');
  assert.match(ui.root.innerHTML,/Velkommen til spillet/);
  ui.equipment('space',false);
  ui.click('confirm-equipment');
  assert.match(ui.root.innerHTML,/nogle spil bliver fravalgt/);
  assert.match(ui.root.innerHTML,/Tilbage og ændr udstyr/);
});

test('V4.18 setups preserve individually picked games when migrated to V4.32',async()=>{
  const ui=await screen({fromPrevious:true,items:['make-laugh']});
  assert.match(ui.root.innerHTML,/Choose your.*language/s);
  const migration=read('../src/app.js');
  assert.match(migration,/previousSelection = \["4\.18","4\.19","4\.20","4\.21","4\.22","4\.23","4\.24"\]\.includes/);
  assert.match(migration,/enabledGameIds: previousSelection && Array\.isArray/);
});

class Wire {
  constructor() {this.handlers=new Map();this.open=false;this.partner=null;this._connecting=false;}
  on(event,fn){const list=this.handlers.get(event)||[];list.push(fn);this.handlers.set(event,list);return this;}
  emit(event,value){for(const fn of this.handlers.get(event)||[])fn(value);}
  send(message){if(!this.open)throw Error('connection closed');
    if(message.type==='state' && Wire.dropNextState){Wire.dropNextState=false;return;}
    this.partner.emit('data',message);
  }
  close(){if(!this.open)return;this.open=false;this.emit('close');if(this.partner.open){this.partner.open=false;this.partner.emit('close');}}
}
Wire.dropNextState=false;
class FakePeer {
  static peers=new Map();static next=0;
  constructor(id){this.id=id||`guest-${++FakePeer.next}`;this.handlers=new Map();this.open=false;this.destroyed=false;
    FakePeer.peers.set(this.id,this);queueMicrotask(()=>{if(this.destroyed)return;this.open=true;this.emit('open',this.id);});}
  on(event,fn){const list=this.handlers.get(event)||[];list.push(fn);this.handlers.set(event,list);return this;}
  emit(event,value){for(const fn of this.handlers.get(event)||[])fn(value);}
  connect(hostId){const host=FakePeer.peers.get(hostId);
    const clientConn=new Wire(),serverConn=new Wire();clientConn.partner=serverConn;serverConn.partner=clientConn;
    if(!host){queueMicrotask(()=>clientConn.emit('error',new Error('Host not found')));return clientConn;}
    host.emit('connection',serverConn);
    queueMicrotask(()=>{serverConn.open=true;clientConn.open=true;serverConn.emit('open');clientConn.emit('open');});
    return clientConn;
  }
  destroy(){this.destroyed=true;this.open=false;FakePeer.peers.delete(this.id);}
  reconnect(){this.open=true;this.emit('open',this.id);}
}
const settle=()=>new Promise(resolve=>setTimeout(resolve,0));

test('PeerJS recovery: a lost A→B transition is corrected by a guest state request',async()=>{
  const oldPeer=globalThis.Peer;globalThis.Peer=FakePeer;
  let host,guest;
  try {
    let hostState={version:'4.32',screen:'play',currentRound:{gameId:'make-laugh'},roundNumber:1};
    const seen=[];
    host=new SessionLink({getState:()=>hostState});
    const code=host.host();
    await settle();
    guest=new SessionLink({onState:s=>seen.push(s.currentRound.gameId)});
    guest.join(code);
    await settle();await settle();
    assert.deepEqual(seen,['make-laugh']);
    Wire.dropNextState=true;
    hostState={...hostState,currentRound:{gameId:'paper-plane-flight'},roundNumber:2};
    host.broadcast(hostState); // deliberately dropped while the guest stays in game A
    assert.equal(seen.at(-1),'make-laugh');
    guest.resync(); // the next poll / app-focus event does this automatically
    assert.equal(seen.at(-1),'paper-plane-flight');
    const received=seen.length;
    guest.connection.emit('data',{type:'state',revision:0,state:{...hostState,currentRound:{gameId:'make-laugh'}}});
    assert.equal(seen.length,received,'late stale state must not overwrite B');
    const revised={...hostState,currentRound:{gameId:'category-flood'},roundNumber:3};
    hostState=revised;
    Wire.dropNextState=true;
    host.broadcast(hostState); // this new transition is also dropped
    host.resync(); // periodic host heartbeat fixes a dropped update on its own
    assert.equal(seen.at(-1),'category-flood');
    assert.equal(host.connected,2);
  } finally {guest?.close();host?.close();globalThis.Peer=oldPeer;FakePeer.peers.clear();}
});

test('Guest reconnects automatically after a connection closes without re-entering its code',async()=>{
  const oldPeer=globalThis.Peer;globalThis.Peer=FakePeer;
  let host,guest;
  try{
    let hostState={version:'4.32',screen:'play',currentRound:{gameId:'make-laugh'},roundNumber:1};
    const seen=[];host=new SessionLink({getState:()=>hostState});const code=host.host();await settle();
    guest=new SessionLink({onState:s=>seen.push(s.currentRound.gameId)});guest.join(code);
    await settle();await settle();
    guest.connection.close();
    hostState={...hostState,currentRound:{gameId:'paper-plane-flight'},roundNumber:2};
    host.broadcast(hostState); // saves from the host increment the revision
    await new Promise(resolve=>setTimeout(resolve,800));
    await settle();
    assert.equal(guest.connection?.open,true,'guest should reconnect to the same code');
    assert.equal(seen.at(-1),'paper-plane-flight');
  }finally{guest?.close();host?.close();globalThis.Peer=oldPeer;FakePeer.peers.clear();}
});

test('Host ignores guest attempts to overwrite scores or turn state',async()=>{
  const oldPeer=globalThis.Peer;globalThis.Peer=FakePeer;let host,guest;
  try{
    const state={version:'4.32',screen:'play',roundNumber:2,teams:[{score:3}]};
    host=new SessionLink({getState:()=>state});const code=host.host();await settle();
    guest=new SessionLink();guest.join(code);await settle();await settle();
    guest.connection.send({type:'state',revision:9999,state:{version:'4.32',teams:[{score:999}]}});
    assert.equal(state.teams[0].score,3);
    assert.equal(host.connected,2);
    assert.equal(SESSION_SYNC_MS,2000);
  }finally{guest?.close();host?.close();globalThis.Peer=oldPeer;FakePeer.peers.clear();}
});


test('Session automatically heals a dropped transition using its periodic heartbeat',async()=>{
  const oldPeer=globalThis.Peer;globalThis.Peer=FakePeer;
  let host,guest;
  try {
    let hostState={version:'4.32',screen:'play',currentRound:{gameId:'make-laugh'},roundNumber:1};
    const seen=[];
    host=new SessionLink({getState:()=>hostState});const code=host.host();await settle();
    guest=new SessionLink({onState:s=>seen.push(s.currentRound.gameId)});guest.join(code);
    await settle();await settle();
    Wire.dropNextState=true;
    hostState={...hostState,currentRound:{gameId:'paper-plane-flight'},roundNumber:2};
    host.broadcast(hostState);
    assert.equal(seen.at(-1),'make-laugh');
    // Neither player clicks anything. The automated heartbeat / poll should
    // deliver the latest host state within one or two sync periods.
    await new Promise(resolve=>setTimeout(resolve,SESSION_SYNC_MS+200));
    assert.equal(seen.at(-1),'paper-plane-flight');
  } finally {guest?.close();host?.close();globalThis.Peer=oldPeer;FakePeer.peers.clear();}
});

test('Filtering equipment also clears categories made empty, not unrelated categories',()=>{
  const state=scenario(['sketch-guess','make-laugh']);
  state.uncheckedSupplies=['pen'];
  const filtered=stateWithAvailableSupplies(state);
  assert.deepEqual(filtered.enabledGameIds,['make-laugh']);
  assert.deepEqual(filtered.enabledCategories,['party-challenges']);
  assert.deepEqual(state.enabledCategories,['drawing','party-challenges']);
});

test('Guest reports incompatible host version rather than hanging on the previous screen',async()=>{
  const oldPeer=globalThis.Peer;globalThis.Peer=FakePeer;let host,guest;
  try {
    const oldState={version:'4.18',screen:'play',roundNumber:1};
    host=new SessionLink({getState:()=>oldState});const code=host.host();await settle();
    const updates=[];const statuses=[];
    guest=new SessionLink({onState:s=>updates.push(s),onStatus:message=>statuses.push(message)});
    guest.join(code);await settle();await settle();
    assert.equal(updates.length,0);
    assert.equal(guest.rejected,true);
    assert.ok(statuses.some(s=>/Different website versions/.test(s)));
  } finally {guest?.close();host?.close();globalThis.Peer=oldPeer;FakePeer.peers.clear();}
});

test('A guest reading an unchanged card stays connected without applying the same round twice', async t => {
  const oldPeer = globalThis.Peer;
  globalThis.Peer = FakePeer;
  let time = 100000;
  t.mock.method(Date, 'now', () => time);
  let host, guest;
  try {
    let state = {version:'4.32',screen:'play',language:'sv',currentRound:{gameId:'guessing-the-word'}};
    const seen = [];
    host = new SessionLink({getState:()=>state});
    guest = new SessionLink({onState:s=>seen.push(s.currentRound.gameId)});
    guest.join(host.host());
    await settle(); await settle();
    const wire = guest.connection;
    assert.equal(wire.open,true);
    for(let i=0;i<12;i++){
      time += SESSION_SYNC_MS;
      host.resync();
      guest.resync();
      assert.equal(guest.connection,wire);
      assert.equal(wire.open,true);
    }
    assert.deepEqual(seen,['guessing-the-word']);
    state = {...state,currentRound:{gameId:'odd-clue-out'}};
    host.broadcast(state);
    assert.deepEqual(seen,['guessing-the-word','odd-clue-out']);
    // An idle game and a silent transport are different. Still recover the latter.
    time += SESSION_SYNC_MS * 8;
    guest.resync();
    assert.equal(wire.open,false);
  } finally {guest?.close();host?.close();globalThis.Peer=oldPeer;FakePeer.peers.clear();}
});

test('Drinking Edition shares state with up to nine guests', async () => {
  const oldPeer=globalThis.Peer;
  globalThis.Peer = FakePeer;
  let host;
  const guests=[];
  const snapshots=[];
  try {
    host = new SessionLink({
      getMaxDevices: () => 10,
      getState: () => ({version:"4.32",screen:"drinking-play",drinking:{turn:{player:0,game:"guess"}}}),
    });
    const code = host.host();
    for(let i=0;i<10;i++) {
      const guest = new SessionLink({onState:message=>snapshots.push(message)});
      guests.push(guest);
      guest.join(code);
      await settle();
    }
    await settle();
    assert.equal(host.connected,10);
    assert.ok(guests[9].rejected);
    assert.equal(snapshots.length,9);
    assert.ok(snapshots.every(s=>s.drinking.turn.game==="guess"));
  } finally {
    for(const guest of guests) guest.close();
    host?.close();
    globalThis.Peer=oldPeer;
    FakePeer.peers.clear();
  }
});
