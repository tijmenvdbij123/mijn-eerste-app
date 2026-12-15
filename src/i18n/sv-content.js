import { levelIndex } from '../levels.js';
import { swedishRules } from './sv-rules.js';
import { SWEDISH_REBUS_PACKS, swedishCode, swedishRiddle } from './sv-puzzles.js';
import { SWEDISH_TOPICS } from './sv-topics.js';
import { CLASSIC } from './sv-classic.js';
import { CARD_TEXT as cards } from './sv-cards.js';
import { NATIONAL } from './sv-national.js';

export const topicNames = {
  history:'Historia', sports:'Sport', 'movies-tv':'Film och tv', culture:'Kultur',
  geography:'Geografi', 'science-nature':'Naturvetenskap och natur',
  'arts-literature':'Konst och litteratur', music:'Musik'
};
const headers = {'MULTIPLE CHOICE':'FLERVALSFRÅGOR','MIXED QUESTIONS':'BLANDADE FRÅGOR','OPEN QUESTIONS':'ÖPPNA FRÅGOR'};
const categoryExamples = {CAT:'katt',RED:'röd',APPLE:'äpple',BALL:'boll',CHAIR:'stol',TREE:'träd',
  BANANA:'banan',FOOTBALL:'fotboll',PENCIL:'blyertspenna',SHOP:'butik',BIRD:'fågel',SHIRT:'skjorta'};
const phrases = {
  B:'Blå björnar bakar bullar', S:'Små sniglar spelar schack', M:'Många möss målar moln',
  P:'Pigga pingviner plockar päron', T:'Tre tigrar tuggar tuggummi', K:'Kalla katter kokar kaffe',
  D:'Duktiga duvor dansar disco', L:'Lurviga lejon letar loppor', F:'Fina fåglar fångar fisk',
  R:'Röda rävar räknar russin', V:'Vilda vargar väver vantar'
};
const rhymes = [
  'KATT SOL HUS BIL HATT ROS KO GLAS','MUS MAT BÅT FIL LAMM RIS DAG VAL',
  'VIND BOLL EN VÅR FISK BLÅ SAND MÅL','KRAM DANS KLOCKA SALT RING STEN KALL BRÖD',
  'GRÖN BRUK SPÅR GLÖD LÅT FÅNG STÅL SLAG','SKATT DRÖM STUND SKAL FORM SLUT FÄLT VÄG',
  'FJÄLL GRUS KRAFT NATT SKRATT SVANS HAND DEL','FRID KLANG SKEN SPÅR LJUS BRIST SPRICKA GRUND'
];
const starts = [
  'KATT HUS SOL BIL BOLL HUND','SKOLA BOK HÄST SKOG MUS STOL','STRAND CYKEL BORD HAV SOMMAR TIMME',
  'KARTA FRUKT MOROT FÖNSTER RESA KLIPPA','KOMPASS BIBLIOTEK VATTEN KULTUR MUSIK STAD',
  'KIKARE HEMLIGHET MUSKEL TIDNING ÖKEN FJÄDER','UNIVERSUM KONST HISTORIA FILOSOFI PLANET TYSTNAD',
  'PERSPEKTIV ARKITEKTUR PARADOX UNIVERSITET GRAVITATION DEMOKRATI'
];
const item = word => cards.items[word.toLowerCase()];
const numbered = (s,translate) => s.replace(/^(\d+\. )(.+)$/gm, (_,n,line) => n + translate(line));
const list = (items) => items.map((s,i) => `${i+1}. ${s}`).join('\n');

function classicCard(p) {
  let question;
  const questions = [];
  const option = (s,q) => s === 'Mercury' && /metal/.test(q) ? 'Kvicksilver'
    : CLASSIC[s] ?? s.replace(/(\d)\.(\d)/g,'$1,$2');
  const text = p.text.split('\n').map(line => {
    if (headers[line]) return headers[line];
    const m = line.match(/^(\d+\. )(.+)$/);
    if (m) {
      question = m[2];
      questions.push(question);
      return m[1]+CLASSIC[question];
    }
    return line.replace(/([A-D]\) )(.+?)(?=  [A-D]\) |$)/g,(_,n,s) => n+option(s,question));
  }).join('\n');
  const answer = p.answer.split('\n').map((line,i) => line.replace(/^(\d+\. (?:[A-D]\) )?)(.+)$/,(_,n,s) => n+option(s,questions[i]))).join('\n');
  return {text,answer};
}

function localPrompt(id, p, round, index) {
  if (!p.text) return {text:''};
  if (p.languageVariants?.sv) return p.languageVariants.sv;
  if (p.questionIds) {
    const rows = p.questionIds.map(key => NATIONAL[key]);
    return {text:list(rows.map(r => r[0])), answer:list(rows.map(r => r[1]))};
  }
  const lines = p.text.split('\n');
  const head = lines[0];
  const body = lines.slice(1).join('\n');
  const i = levelIndex(round.difficulty);
  if (id.startsWith('topic-trivia-')) {
    const topic = id.slice('topic-trivia-'.length);
    const rows = lines.slice(1).map(s => SWEDISH_TOPICS[topic][s.replace(/^\d+\. /,'')]);
    return {text:'ÄMNE: '+topicNames[topic]+'\n'+list(rows.map(r => r[0])), answer:list(rows.map(r => r[1]))};
  }
  switch (id) {
    case 'team-trivia': case 'quickfire-facts': case 'trivia-board': return classicCard(p);
    case 'codebreaker': return swedishCode(p,round.difficulty);
    case 'riddle-round': return swedishRiddle(p);
    case 'last-letter-duel': case 'rhyme-rally': {
      const rhyme = id === 'rhyme-rally';
      const seeds = (rhyme ? rhymes : starts)[i].split(' ');
      return {text:(rhyme ? 'Hitta rim på ' : 'Startord: ') + seeds[index % seeds.length]};
    }
    case 'category-flood': {
      if (head.startsWith('Write as many')) {
        const category = head.replace(/^Write as many | as possible\.$/g,'').trim().toLowerCase();
        return {text:`Skriv ner så många ${cards.duel[category]} som möjligt.`};
      }
      const example = body.match(/ONE\): (.+?)\./)?.[1];
      return {text:`Nämn ${i < 2 ? 8 : 10} ${cards.categories[p.text]}.` +
        (example ? `\nExemplet ”${categoryExamples[example]}” räknas som ett svar. Nämn sju till.` : '')};
    }
    case 'sketch-guess': return {text:'SEX HEMLIGA MOTIV\n' + body.split(' • ').map(item).join(' • ')};
    case 'shape-copy': return {text:cards.shapes[p.text]};
    case 'picture-race': return {text:'Rita en gemensam bild – '+cards.themes[head.split(': ')[1]]+'\n'+numbered(body,item)};
    case 'shopping-basket': return {text:'Börja med ' + item(head.split(': ')[1].split('.')[0]) + '. Lägg till en ny vara varje gång.'};
    case 'digit-duel': return {text:'MEMORERA SIFFRORNA I 20 SEKUNDER\n'+body};
    case 'word-recall-battle': {
      const answer = body.split(' • ').map(item).join(' • ');
      return {text:'MEMORERA ORDEN I 25 SEKUNDER\n'+answer,answer};
    }
    case 'missing-numbers': return {text:p.text,answer:p.answer};
    case 'clock-duel': return {
      text: lines.map(line => line.match(/^\d+\. /) ? numbered(line,s => cards.clock[s]) : cards.clock[line]).join('\n'),
      answer:p.answer.replaceAll('minutes','minuter').replaceAll('seconds','sekunder').replaceAll('next day','nästa dag')
        .replaceAll('previous day','föregående dag').replaceAll('Tuesday','tisdag').replaceAll('Wednesday','onsdag')
        .replaceAll('Thursday','torsdag').replace(/(\d+)h/g,'$1 h').replace(/(\d+)m\b/g,'$1 min').replace(/(\d+)s\b/g,'$1 s')
    };
    case 'target-number': return {text:'Måltal: '+head.split(': ')[1]+'\nAnvänd varje tal exakt en gång: '+lines[1].split(': ')[1]+'\nDu får använda +, −, ×, ÷ och parenteser.'};
    case 'silent-charades': case 'mime-relay': return {text:(id === 'mime-relay' ? 'TIO HEMLIGA LEDTRÅDAR' : 'FEM HEMLIGA CHARADER')+'\n'+body.split(' • ').map(w => cards.actions[w.toLowerCase()]).join(' • ')};
    case 'reaction-rules': return {text:`Läs upp ett tal var ${head.includes('10') ? 'tionde' : head.includes('5') ? 'femte' : 'tredje'} sekund.\n` + cards.reactions[lines[1]] + '\n' + lines.slice(2).join('\n').replaceAll('SWITCH NOW','BYT REGEL NU')};
    case 'alphabet-story': return {text:'Tema: '+cards.stories[head.split(': ')[1]]+'\nBerätta en sammanhängande historia. Börja meningarna i tur och ordning med bokstäverna '+body.split('letters ')[1]};
    case 'alliteration-duel': {
      const letter = head.slice(-1).replace('W','V').replace('C','K');
      const n = Number(body.match(/(\d)-word/)[1]);
      return {text:`Bokstav: ${letter}\nSkriv fraser med ${n} ord som alla börjar på ${letter}.\nExempel: ${phrases[letter].split(' ').slice(0,n).join(' ')}.`};
    }
    case 'headline-teams': return {text:`${head[0]} ${head.includes('GOOFY') ? 'tokiga' : 'vanliga'} situationer · högst 10 ord per rubrik\n`+numbered(body,s=>cards.headlines[s])};
    case 'count-to-thirty': return {text:`Räkna från 1. Säg ett till tre tal i följd var. Den som säger ${i<3?20:30} förlorar.`};
    case 'rps-council': return {text:'FÖRST TILL TRE VINSTER\nSpela om vid lika. Sten slår sax, sax slår påse och påse slår sten.'};
    case 'staring-contest': return {text:'Titta på varandra. Den som blinkar först förlorar. Spela om vid tveksamheter.'};
    case 'make-laugh': return {text:'Få motståndaren att skratta inom 60 sekunder. Undvik kroppskontakt och farliga upptåg.'};
    case 'arm-wrestling': return {text:'Bryt arm en mot en vid ett stadigt bord med stöd för armbågarna. Börja samtidigt. Sluta direkt om någon vill avbryta eller får ont.'};
    case 'dance-competition': return {text:'Dansa till den första minuten av låten ' + head.slice(head.indexOf(': ')+2)};
    case 'no-e-parade': return {text:'Exempel på tillåtna ord som inte räknas i omgången\nKATT → HUND → SOL'};
    case 'guess-with-yes-no': return {text:'HEMLIG SAK\n'+item(body)};
    case 'blind-shape-builder': return {text:'SJU FORMER ATT BESKRIVA\n'+numbered(body,item)};
    case 'odd-clue-out': return {text:`VILKET ORD SKA BORT? · ${p.setCount} GRUPPER\n`+numbered(body,s=>s.split(' · ').map(item).join(' · ')),answer:numbered(p.answer,item)};
    default: throw new Error('Missing Swedish card for '+id);
  }
}

export function swedishContent(game,round,content) {
  const rules = swedishRules(game.id,round,content);
  const prompts = game.id === 'rebus' ? SWEDISH_REBUS_PACKS[round.difficulty].prompts :
    content.prompts.map((prompt,i) => ({...prompt,...localPrompt(game.id,prompt,round,i),localizedCard:true}));
  return {...content,...rules,prompts};
}
