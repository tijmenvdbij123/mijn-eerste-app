import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES, GAME_STYLES } from '../src/games.js';
import { LEVELS, levelLabel } from '../src/levels.js';
import { DIFFICULTIES, contentForRound, isLevelAllowedForGame, makeInitialState } from '../src/engine.js';
import { modesForSingle } from '../src/single-mode.js';
import { EXAMPLE_GAME_IDS, workedExample } from '../src/examples.js';
import { EQUIPMENT_UI } from '../src/equipment.js';
import { GUESSING_WORD_PACKS, guessingTarget } from '../src/packs/guessing-the-word.js';
import { TOPIC_QUESTIONS } from '../src/packs/topic-trivia.js';
import { classifyClassic } from '../src/packs/trivia-mix.js';
import { DENMARK_TRIVIA } from '../src/packs/denmark-trivia.js';
import { NETHERLANDS_TRIVIA } from '../src/packs/netherlands-trivia.js';
import { DICTIONARY_LEXICON } from '../src/packs/dictionary-definitions.js';
import { dutchGameRules } from '../src/i18n/nl-rules.js';
import { danishGameRules } from '../src/i18n/da-rules.js';
import { swedishContent } from '../src/i18n/sv-content.js';
import { CLASSIC } from '../src/i18n/sv-classic.js';
import { SWEDISH_TOPICS } from '../src/i18n/sv-topics.js';
import { NATIONAL } from '../src/i18n/sv-national.js';
import { SWEDISH_ALPHABET, SWEDISH_REBUS_PACKS } from '../src/i18n/sv-puzzles.js';
import { swedish, translateSwedishPage } from '../src/i18n/sv.js';

const byId = id => GAMES.find(game => game.id === id);
const guessing = byId('guessing-the-word');
const languages = ['en','nl','da','sv'];
function checkText(s, label) {
  assert.ok(typeof s === 'string' && s.trim(), label);
  assert.doesNotMatch(s, /undefined|\bnull\b|\{(?:target|previous|required)\}|�|(?: · | • ){2}/, label);
}

test('4.32 labels use the new age ranges in both menus and in all four languages', () => {
  const ranges = ['4–8','7–12','12–16','16–18','18+','21+','21+','21+'];
  const suffixes = {
    en:['moderate','hard','very hard','impossible'], nl:['gemiddeld','moeilijk','zeer moeilijk','onmogelijk'],
    da:['middelsvær','svær','meget svær','umulig'], sv:['medelsvår','svår','mycket svår','omöjlig']
  };
  assert.deepEqual(DIFFICULTIES, ['beginner','novice','amateur','intermediate','competent','skilled','advanced','grandmaster']);
  for (const [i,level] of LEVELS.entries()) {
    assert.equal(level.age, ranges[i]+(i<4?'':' '+suffixes.en[i-4]));
    for (const lang of languages) for (const setup of [true,false]) {
      const expected = ranges[i]+(i<4?'':' '+suffixes[lang][i-4]);
      const normal = levelLabel(level.id,lang,setup);
      assert.ok(normal.includes(expected),normal);
      assert.ok(levelLabel(level.id,lang,setup,true).startsWith(normal+' · '));
    }
  }
});

test('Guessing the Word shows only the current target in the rules and practice card', () => {
  const targets = {novice:3,amateur:3,intermediate:3,competent:3,skilled:3,advanced:3,grandmaster:3};
  assert.equal(isLevelAllowedForGame(guessing,'beginner'),false);
  assert.equal(guessing.mode,'coop');
  assert.deepEqual(modesForSingle(guessing),[]);
  assert.equal(guessing.duration,60);
  for (const [difficulty,n] of Object.entries(targets)) {
    assert.equal(guessingTarget(difficulty),n);
    const round = {difficulty,mode:'coop',format:'team'};
    const base = contentForRound(guessing,round);
    const rules = {en:base,nl:dutchGameRules(guessing,round,base),da:danishGameRules(guessing,round,base),sv:swedishContent(guessing,round,base)};
    for (const lang of languages) {
      const example = workedExample(guessing.id,lang,round);
      const required = new RegExp(n+' (?:of the|van de|af de|av) 5');
      for (const text of [rules[lang].win,example.why]) {
        assert.match(text,required);
        assert.doesNotMatch(text,new RegExp((7-n)+' (?:of the|van de|af de|av) 5'));
        assert.match(text,/disqualif|gediskwalif|diskvalifi/i);
      }
      assert.doesNotMatch(rules[lang].description+rules[lang].win,/novice|grandmaster|nieuweling|grootmeester|nybegynder|stormester|stormästare|novis/i);
    }
  }
});

test('Every eligible word deck includes all eight categories and general knowledge in four languages', () => {
  const expected = [...Object.keys(TOPIC_QUESTIONS),'general'].sort();
  const decks = GUESSING_WORD_PACKS[guessing.id];
  assert.deepEqual(Object.keys(decks).sort(),DIFFICULTIES.slice(1).sort());
  assert.equal(Object.values(decks).flatMap(d=>d.prompts).length,92);
  for (const {prompts} of Object.values(decks)) for(const lang of languages) {
    const topics = new Set(), words = new Set();
    for(const card of prompts) {
      const {pairs} = card.languageVariants[lang];
      assert.equal(pairs.length,5);
      assert.equal(card.secretForClueGiver,true);
      for(const {word,forbidden,topic} of pairs) {
        checkText(word,lang); checkText(forbidden,lang);
        assert.notEqual(word.toLowerCase(),forbidden.toLowerCase());
        assert.ok(!words.has(word.toLowerCase()),lang+' '+word);
        words.add(word.toLowerCase());
        if (topic) topics.add(topic);
      }
    }
    assert.deepEqual([...topics].sort(),expected);
  }
  const pairs = Object.values(decks).flatMap(d=>d.prompts).flatMap(p=>p.languageVariants.nl.pairs);
  for(const word of ['Sandwich','Machine learning','Gerrymandering']) assert.ok(pairs.some(pair=>pair.word===word));
});

test('Swedish cards and rules are available for every playable game, style, format, mode and level', () => {
  const seen = {team:new Set(),single:new Set()};
  for (const game of GAMES) {
    assert.notEqual(swedish(game.name),game.name);
    for(const [format,modes] of [['team',game.modeVariants||[game.mode]],['single',modesForSingle(game)]])
      for(const mode of modes) for(const difficulty of DIFFICULTIES.filter(l=>isLevelAllowedForGame(game,l)))
        for(const style of Object.keys(GAME_STYLES[game.id] || {default:1})) {
          const round = {format,mode,difficulty,style,contentLanguage:'sv'};
          const base = contentForRound(game,round);
          const localized = swedishContent(game,round,base);
          const label = [game.id,format,mode,difficulty,style].join(' ');
          seen[format].add(game.id);
          checkText(localized.description,label); checkText(localized.win,label);
          assert.equal(localized.prompts.length,base.prompts.length,label);
          assert.equal(localized.previewSeconds,base.previewSeconds);
          for (const [i,p] of localized.prompts.entries()) {
            if (base.prompts[i].text) checkText(p.text,label);
            if (base.prompts[i].answer) checkText(p.answer,label);
            if (game.id==='digit-duel') assert.equal(p.text.split('\n')[1],base.prompts[i].text.split('\n')[1]);
            if (game.id==='missing-numbers') assert.equal(p.text,base.prompts[i].text);
          }
        }
  }
  assert.equal(seen.team.size,49);
  assert.equal(seen.single.size,42);
});

test('All Swedish practice cards have a complete worked example and scoring guidance', () => {
  assert.equal(EXAMPLE_GAME_IDS.length,15);
  for (const id of EXAMPLE_GAME_IDS) for(const difficulty of DIFFICULTIES) {
    const example = workedExample(id,'sv',{difficulty,format:'team',mode:byId(id).mode});
    for (const key of ['intro','title','task','answer','why']) checkText(example[key],id+'/'+key);
    assert.notEqual(example.intro,workedExample(id,'en',{difficulty}).intro);
  }
  assert.match(workedExample('category-flood','sv',{format:'single',mode:'duel'}).why,/inget minimikrav/);
});

test('Swedish quiz translations cover the source questions, keys and multiple-choice answers', () => {
  const distinct = new Set();
  for (const [topic,levels] of Object.entries(TOPIC_QUESTIONS)) {
    const dict = SWEDISH_TOPICS[topic];
    assert.equal(Object.keys(dict).length,180);
    for (const {text} of Object.values(levels).flat()) {
      const [q,a] = dict[text];
      checkText(q,text);checkText(a,text);
      assert.notEqual(q,text);
    }
  }
  for(const id of ['team-trivia','quickfire-facts','trivia-board']) for(const difficulty of DIFFICULTIES) {
    const g = byId(id), round = {format:'team',mode:g.mode,difficulty};
    const c = contentForRound(g,round);
    const sv = swedishContent(g,round,c);
    for (const [index,p] of c.prompts.entries()) {
      const card = sv.prompts[index];
      const answers = card.answer.split('\n');
      for (const [,number,q] of p.text.matchAll(/^(\d+)\. (.+)$/gm)) {
        distinct.add(q);
        const translated = p.languageVariants?.sv?.text.match(new RegExp(`^${number}\\. (.+)$`,"m"))?.[1] || CLASSIC[q];
        checkText(translated,q);
        assert.ok(card.text.includes(number+'. '+translated));
        const choice = answers[Number(number)-1].replace(/^\d+\. /,'');
        if (/^[A-D]\) /.test(choice)) {
          const line = card.text.split(number+'. '+translated+'\n')[1].split('\n')[0];
          assert.ok(line.includes(choice),choice+' in '+line);
        }
      }
    }
  }
  assert.ok(distinct.size>=336);
});

test('Swedish guest devices keep the host question IDs and order on both regional banks', () => {
  const allIds = new Set();
  for(const [contentLanguage,bank] of [['nl',NETHERLANDS_TRIVIA],['da',DENMARK_TRIVIA]]) {
    for (const [id,levels] of Object.entries(bank)) for(const [difficulty,extra] of Object.entries(levels)) {
      const game = byId(id), round = {mode:game.mode,format:'team',difficulty,contentLanguage};
      const source = contentForRound(game,round);
      const allLocalized = swedishContent(game,round,source).prompts;
      if (!id.startsWith("topic-trivia-")) {
        for (const p of extra) for (const [i, key] of p.questionIds.entries()) {
          allIds.add(key);
          const line = text => text.split('\n')[i].replace(/^\d+\. /, '');
          const category = classifyClassic(line(p.text), line(p.answer));
          const card = allLocalized.find(c => c.regionalAnchorId === key);
          if (category === 'arts-literature' || category === 'music') assert.equal(card, undefined, key);
          else {
            assert.ok(card, key);
            assert.ok(card.text.includes(NATIONAL[key][0]), key);
          }
        }
        continue;
      }
      const originalIds = new Set(extra.flatMap(card => card.questionIds));
      originalIds.forEach(key => allIds.add(key));
      const mixedIds = new Set(allLocalized.flatMap(card => card.questionIds));
      for (const key of originalIds) assert.ok(mixedIds.has(key), key);
      for (const [i, card] of allLocalized.entries()) {
        assert.deepEqual(card.questionIds, source.prompts[i].questionIds);
        assert.equal(card.text, source.prompts[i].languageVariants.sv.text);
        assert.equal(card.answer, source.prompts[i].languageVariants.sv.answer);
        for (const [n, key] of card.questionIds.entries()) {
          if (!originalIds.has(key) || /^dk-sports-grandmaster-05-/.test(key)) continue;
          const [q,a] = NATIONAL[key];
          assert.equal(card.text.split('\n')[n+1], (n+1)+'. '+q);
          assert.equal(card.answer.split('\n')[n], (n+1)+'. '+a);
        }
      }
    }
  }
  assert.equal(allIds.size,3200);
});

test('Swedish codes, rebuses, dictionary entries and odd words are internally consistent', () => {
  assert.equal(SWEDISH_ALPHABET.length,29);
  for (const {prompts} of Object.values(SWEDISH_REBUS_PACKS)) {
    assert.equal(prompts.length,8);
    for(const p of prompts) {
      const secret = p.clues.map(c => c.answer.toUpperCase().replace(/[^A-ZÅÄÖ]/g,'')[c.index-1]).join('');
      assert.equal(secret,p.secretWord);
      assert.ok(p.answer.endsWith(secret));
      assert.ok(!p.text.includes('HEMLIGT ORD: '+secret));
    }
  }
  const vocab = Object.values(DICTIONARY_LEXICON).flat();
  assert.equal(vocab.length,105);
  for (const row of vocab) {
    checkText(row.answer.sv,'headword');checkText(row.definition.sv,'definition');
  }
  for(const format of ['team','single']) for(const difficulty of DIFFICULTIES) {
    const round = {difficulty,format,mode:format==='team'?'coop':'solo'};
    const cards = id => swedishContent(byId(id),round,contentForRound(byId(id),round)).prompts;
    for(const p of cards('codebreaker')) {
      const solution = p.text.split('\n').slice(2).map(row=>row.split('  ')[0].replace(/^\d+\. /,'')
        .replace(/\(?(\d+)\)?/g,(_,n)=>SWEDISH_ALPHABET[Number(n)-1]).replaceAll('-',''));
      assert.deepEqual(solution,p.answer.split('\n').map(s=>s.replace(/^\d+\. /,'')));
    }
    for(const p of cards('odd-clue-out')) {
      for (const [n,line] of p.text.split('\n').slice(1).entries()) {
        const items = line.replace(/^\d+\. /,'').split(' · ');
        assert.equal(new Set(items).size,5);
        assert.ok(items.includes(p.answer.split('\n')[n].split(' — ')[0].replace(/^\d+\. /,'')));
      }
    }
  }
});


// Render using the actual app entry point and dispatch the same actions as the browser.
async function openApp(storage = new Map()) {
  const handlers = {}, menu = {}, root = {innerHTML:'',insertAdjacentHTML(_pos,html){this.innerHTML+=html;}};
  globalThis.document = {
    documentElement:{}, body:{}, defaultView:{NodeFilter:{SHOW_TEXT:4}},
    createTreeWalker:()=>({nextNode:()=>null}),
    querySelector:s=>s==='#app'?root:s==='#device-language-switcher'?menu:null,
    querySelectorAll:()=>[], addEventListener:(event,fn)=>{handlers[event]=fn;}
  };
  globalThis.window = {scrollTo(){},confirm(){return true;},alert(){},addEventListener(){}};
  globalThis.localStorage = {getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)};
  await import('../src/app.js?v420='+Math.random().toString(36).slice(2));
  function click(action,data={}) {
    const target = {dataset:{action,...data},closest:()=>({querySelector:()=>({dataset:data})})};
    handlers.click({target:{closest:()=>target}});
  }
  function change(role,value,data={},checked=true) {
    handlers.change({target:{dataset:{role,...data},value,checked}});
  }
  function selectOnly(...ids) {
    click('clear-categories');
    for (const category of new Set(ids.map(id=>byId(id).category))) click('clear-category-games',{category});
    for (const id of ids) change('category-game',id,{category:byId(id).category});
  }
  return {click,change,selectOnly,menu,root,storage,state:()=>JSON.parse(storage.get('living-room-battles-v4-32'))};
}

test('Choosing Swedish, changing levels, opening a practice card and switching device languages keep the correct secret card', async t=>{
  t.mock.method(globalThis,'setInterval',()=>1234);
  t.mock.method(globalThis,'clearInterval',()=>{});
  const {root,click,change,selectOnly,menu,state,storage} = await openApp();
  click('choose-team');click('language-other');
  assert.match(root.innerHTML,/data-action="language-swedish"/);
  click('language-swedish');
  assert.equal(document.documentElement.lang,'sv');
  assert.equal(state().contentLanguage,'sv');
  for(const id of DIFFICULTIES) assert.ok(root.innerHTML.includes(levelLabel(id,'sv',true)));
  change('team-level','novice',{index:'0'});
  change('team-level','novice',{index:'1'});
  selectOnly(guessing.id);
  click('start-game');
  assert.match(root.innerHTML,/Välkomna till spelet/);
  click('confirm-equipment');
  assert.equal(state().currentRound.gameId,guessing.id);
  assert.match(root.innerHTML,/minst 3 av 5/);
  assert.doesNotMatch(root.innerHTML,/minst 4 av 5/);
  change('difficulty','intermediate');
  assert.match(root.innerHTML,/minst 3 av 5/);
  click('open-example');
  assert.match(root.innerHTML,/cykelväg/);
  assert.doesNotMatch(root.innerHTML,/minst 4 av 5/);
  click('close-example');
  click('toggle-prompt');
  assert.doesNotMatch(root.innerHTML,/ORD ATT GISSA/);
  click('start-timer');click('toggle-prompt');
  assert.equal(state().timerRunning,true);
  assert.equal(root.innerHTML.match(/ORD ATT GISSA/g)?.length,5);
  const original = state().currentRound;
  click('language-menu');
  assert.equal(menu.innerHTML.match(/data-action="set-device-language"/g)?.length,4);
  for(const [lang,target] of [['nl','3 van de 5'],['da','3 af de 5'],['en','3 of the 5'],['sv','3 av 5']]) {
    click('set-device-language',{lang});
    assert.ok(root.innerHTML.includes(target),lang);
    assert.deepEqual(state().currentRound,original);
    assert.equal(state().contentLanguage,'sv');
    assert.equal(state().language,lang);
    assert.equal(storage.get('living-room-battles-device-language'),lang);
  }
  click('point-earned');
  assert.equal(state().teams[0].score,1);
  assert.equal(state().currentRound.difficulty,'novice');
  assert.match(root.innerHTML,/minst 3 av 5/);
  assert.doesNotMatch(root.innerHTML,/ORD ATT GISSA/);
  const restored = await openApp(storage);
  assert.equal(document.documentElement.lang,'sv');
  assert.match(restored.root.innerHTML,/minst 3 av 5/);
});

test('Swedish equipment warning lists removed games and supports returning or continuing',async()=>{
  const {root,click,change,selectOnly,state} = await openApp();
  click('choose-single');click('language-other');click('language-swedish');
  selectOnly('paper-plane-flight','odd-clue-out');
  click('start-game');
  assert.match(root.innerHTML,/Papper/);
  change('equipment-item','paper',{},false);
  click('confirm-equipment');
  assert.equal(state().screen,'equipment-warning');
  assert.ok(root.innerHTML.includes(swedish(byId('paper-plane-flight').name)));
  click('back-equipment');
  assert.equal(state().screen,'equipment');
  click('confirm-equipment');click('begin-without-games');
  assert.equal(state().currentRound.gameId,'odd-clue-out');
  assert.equal(state().format,'single');
  assert.match(root.innerHTML,/Hitta rätt ord/);
});

test('Changing the device language updates an open equipment error without changing the selection',async()=>{
  const {root,click,change,selectOnly,state} = await openApp();
  click('choose-single');click('language-english');
  selectOnly('paper-plane-flight');
  click('start-game');
  change('equipment-item','paper',{},false);
  click('confirm-equipment');
  for (const lang of ['en','sv','da','nl','sv']) {
    click('set-device-language',{lang});
    assert.ok(root.innerHTML.includes(EQUIPMENT_UI[lang].noGames),lang);
    assert.equal(state().screen,'equipment');
    assert.deepEqual(state().uncheckedSupplies,['paper']);
  }
  change('equipment-item','paper',{},true);
  assert.doesNotMatch(root.innerHTML,/class="form-error"/);
  click('confirm-equipment');
  assert.equal(state().currentRound.gameId,'paper-plane-flight');
});

test('V4.19 saved selections migrate without re-enabling games or keeping a running timer',async()=>{
  const saved = {...makeInitialState(),version:'4.19',screen:'setup',enabledGameIds:['odd-clue-out'],
    enabledCategories:[byId('odd-clue-out').category],timerRunning:true};
  saved.teams[0].name='Lag Åland';
  saved.teams[0].level='competent';
  const {click,state} = await openApp(new Map([['living-room-battles-v4-19',JSON.stringify(saved)]]));
  click('language-other');click('language-swedish');
  assert.equal(state().version,'4.32');
  assert.equal(state().screen,'setup');
  assert.equal(state().teams[0].name,'Lag Åland');
  assert.equal(state().teams[0].level,'competent');
  assert.deepEqual(state().enabledGameIds,saved.enabledGameIds);
  assert.equal(state().timerRunning,false);
});

test('Swedish page translation handles accessible labels, dynamic counts, names and protected game content',()=>{
  const node = (nodeValue,isName=false,protectedNode=false) => ({nodeValue,parentElement:{closest:()=>protectedNode,matches:()=>isName}});
  const nodes=[node('Team Battles'), node('TURN 2 OF 10'),node('Team A',true),node('Team Battles',true),node('Team Battles',false,true)];
  const attrs={'aria-label':'Difficulty level',placeholder:'8-letter code',title:'Reveal game card'};
  const label={hasAttribute:k=>Object.hasOwn(attrs,k),getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v};
  const name={value:'Player 4'};
  const doc={documentElement:{},body:{},createTreeWalker(){let i=0;return {nextNode:()=>nodes[i++]};},
    querySelectorAll:q=>q.startsWith('input')?[name]:[label]};
  translateSwedishPage(doc,{format:'team'});
  assert.deepEqual(nodes.map(n=>n.nodeValue),['Lagkampen','TUR 2 AV 10','Lag A','Team Battles','Team Battles']);
  assert.equal(name.value,'Spelare 4');
  assert.equal(doc.documentElement.lang,'sv');
  assert.match(doc.title,/4\.32/);
  assert.deepEqual(attrs,{'aria-label':'Svårighetsgrad',placeholder:'Kod med 8 tecken',title:'Visa spelkortet'});
});

test('Swedish player instructions distinguish names, 2v2 selection, drawing and memory stages',()=>{
  const texts = ['Select any TWO players; third sits out','Team A','Team Battles','Player 2 · Player 3'];
  const nodes = texts.map(nodeValue=>({nodeValue,parentElement:{closest:()=>false,matches:()=>true}}));
  const doc = {documentElement:{},body:{},createTreeWalker(){let i=0;return {nextNode:()=>nodes[i++]};},querySelectorAll:()=>[]};
  translateSwedishPage(doc,{format:'team'});
  assert.deepEqual(nodes.map(n=>n.nodeValue),['Välj två spelare. En eventuell tredje spelare står över.','Lag A','Team Battles','Spelare 2 · Spelare 3']);
  const note = 'At this level, the selected players may keep the card visible while drawing. Teammates may not help.';
  assert.match(swedish(note,{format:'team'}),/Lagkamraterna får inte hjälpa/);
  assert.match(swedish(note,{format:'single'}),/Rita var för sig/);
  const memory = 'CLOCK NEEDED. Press Start: 20s memorize → 30s write from memory. The stages switch automatically. No 150-second timer.';
  for (const [mode,subject] of [['duel','Ni har'],['solo','Du har']]) {
    const translated = swedish(memory,{currentRound:{mode}});
    assert.ok(translated.includes(subject+' 20 sekunder'));
    assert.ok(translated.includes('30 sekunder'));
  }
});

test('Swedish rules keep the relevant exceptions and winning conditions for real card variants',()=>{
  const content = (id,difficulty,mode,format='team')=>{
    const game=byId(id), round={mode,difficulty,format};
    return swedishContent(game,round,contentForRound(game,round));
  };
  assert.match(content('reaction-rules','beginner','duel').description,/Lagkamraterna får hjälpa/);
  assert.doesNotMatch(content('reaction-rules','beginner','duel','single').description,/Lagkamraterna/);
  assert.match(content('reaction-rules','intermediate','duel').description,/får inte säga till/);
  assert.match(content('alliteration-duel','skilled','duel').description,/Exemplet på kortet räknas inte/);
  assert.match(content('codebreaker','skilled','coop').win,/alla 4/);
  assert.match(content('codebreaker','skilled','solo','single').win,/3 rätt av 4/);
  for(const [index,difficulty] of DIFFICULTIES.entries()) {
    const odd = content('odd-clue-out',difficulty,'coop');
    assert.ok(odd.win.includes((index+2)+' av '+(index+3)));
    for (const p of odd.prompts) assert.equal(p.answer.split('\n').length,index+3);
    const reaction = content('reaction-rules',difficulty,'duel');
    for (const p of reaction.prompts) assert.ok(reaction.description.includes(p.text.split('\n')[1]));
  }
});

test('Swedish cards retain distinct options, matching keys and the number of unique prompts',()=>{
  for (const game of GAMES) for (const difficulty of DIFFICULTIES.filter(l=>isLevelAllowedForGame(game,l))) {
    for(const style of Object.keys(GAME_STYLES[game.id] || {default:1})) {
      const round={difficulty,style,format:'team',mode:game.mode};
      const source=contentForRound(game,round);
      const cards=swedishContent(game,round,source).prompts;
      const unique = prompts => new Set(prompts.map(p=>p.text)).size;
      assert.ok(unique(cards)>=unique(source.prompts),game.id+' '+difficulty);
      for(const p of cards) {
        for(const row of p.text.split('\n').filter(l=>/^A\) /.test(l))) {
          const options = row.slice(3).split(/  [B-D]\) /g);
          assert.equal(new Set(options.map(s=>s.toLowerCase())).size,options.length,row);
        }
        if(game.id==='alliteration-duel'){
          const [head,,example]=p.text.split('\n');
          for(const word of example.slice('Exempel: '.length).split(' ')) assert.equal(word[0].toUpperCase(),head.at(-1),example);
        }
        if(['silent-charades','mime-relay','word-recall-battle','sketch-guess'].includes(game.id)){
          const words = p.text.split('\n')[1].split(' • ');
          assert.equal(new Set(words).size,words.length,p.text);
        }
      }
    }
  }
});

test('Text Memory UI hides questions until reading ends and cannot reopen the story',async t=>{
 let tick;let now=100000;
 t.mock.method(Date,'now',()=>now);t.mock.method(globalThis,'setInterval',fn=>{tick=fn;return 1234;});t.mock.method(globalThis,'clearInterval',()=>{});
 const {root,click,change,selectOnly,state}=await openApp();
 click('choose-team');click('language-other');click('language-swedish');change('team-level','beginner',{index:'0'});change('team-level','beginner',{index:'1'});selectOnly('text-memory');click('start-game');click('confirm-equipment');
 assert.equal(state().currentRound.gameId,'text-memory');assert.equal(state().timerRemaining,60);
 change('style','goofy');assert.doesNotMatch(root.innerHTML,/Leo satte|En anka kom/);click('toggle-answer');assert.equal(state().currentRound.answerVisible,false);
 click('start-timer');assert.match(root.innerHTML,/Leo satte|En anka kom/);assert.doesNotMatch(root.innerHTML,/Vad hade Leo|Vilket djur kom/);
 now+=61000;tick();assert.equal(state().currentRound.timerExpired,true);assert.doesNotMatch(root.innerHTML,/Leo satte|En anka kom/);assert.match(root.innerHTML,/Vad hade Leo|Vilket djur kom/);
 click('start-timer');click('toggle-prompt');assert.doesNotMatch(root.innerHTML,/Leo satte|En anka kom/);click('toggle-answer');assert.equal(state().currentRound.answerVisible,true);assert.match(root.innerHTML,/En kastrull|En anka/);
});
