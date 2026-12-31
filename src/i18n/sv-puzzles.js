import { TOPIC_QUESTIONS, TOPIC_LEVELS } from '../packs/topic-trivia.js';
import { SWEDISH_TOPICS } from './sv-topics.js';
import { PUZZLES } from './sv-puzzle-data.js';

export const SWEDISH_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ';
const hints = {
  pet:'husdjur', sky:'på himlen', clothing:'kläder', furniture:'möbel', drink:'något att dricka ur',
  writing:'skrivredskap', vehicle:'fordon', carry:'att bära saker i', food:'mat', air:'luft', animal:'djur',
  directions:'hitta vägen', lock:'lås', container:'behållare', play:'lek', fruit:'frukt', home:'bostad',
  time:'tid', sand:'sand', grows:'något som växer', feet:'fötter', write:'skriva',
};

export function swedishCode(prompt, level) {
  const count = level === 'beginner' ? 1 : level === 'novice' ? 2 : 0;
  const words = prompt.answer.split('\n').map(s => PUZZLES.codes[s.replace(/^\d+\. /,'')]);
  const rows = prompt.text.split('\n').filter(line => /^\d+\. /.test(line));
  const codes = words.map((word, i) => {
    const hint = rows[i].match(/hint: ([^)]+)/)?.[1];
    const start = (i + 1) % word.length;
    const code = [...word].map((letter, j) => {
      const n = SWEDISH_ALPHABET.indexOf(letter) + 1;
      if (!count) return n;
      return j === start || (count === 2 && j === (start + 2) % word.length) ? '(' + n + ')' : letter;
    }).join(count ? '' : '-');
    return `${i + 1}. ${code}` + (hint ? `  (ledtråd: ${hint === 'drink' && word === 'VATTEN' ? 'dryck' : hints[hint]})` : '');
  });
  const title = count ? 'Ersätt varje tal inom parentes med rätt bokstav.' : 'Knäck koden och läs orden.';
  return {text: title + '\nA=1, B=2, C=3, …, Z=26, Å=27, Ä=28, Ö=29\n' + codes.join('\n'),
    answer: words.map((word, i) => `${i+1}. ${word}`).join('\n')};
}

export function swedishRiddle(prompt) {
  const lines = (s, bank) => s.replace(/^(\d+\. )(.+)$/gm, (_, n, item) => n + bank[item]);
  return {text: lines(prompt.text, PUZZLES.riddles), answer: lines(prompt.answer, PUZZLES.answers)};
}

// Construct the clues and solution together. Å, Ä and Ö count as one letter each.
const words = {
  novice:['SOL','KUL','BIL','HUS','MAT','BÅT','RÖD','DAG'],
  amateur:['KATT','STOL','BORD','TRÄD','FISK','GLAS','HUND','BOLL'],
  intermediate:['VIND','BRÖD','SÅNG','BLAD','BILD','REGN','SNÖN','SKOG'],
  competent:['FÅGEL','TIGER','GLASS','SKOLA','TAVLA','KRONA','STUGA','SPELA'],
  skilled:['CYKEL','ROSOR','MUSIK','SOMNA','SOLEN','SKATT','FLÖJT','STORM'],
  advanced:['VINTER','KULTUR','SKRIVA','HIMLEN','BLOMMA','FRAMÅT','SPEGEL','FJÄDER'],
  grandmaster:['STJÄRNA','ELEFANT','MUSIKER','SPELARE','DANSARE','SVERIGE','KLOCKOR','TÅGRESA']
};
export const SWEDISH_REBUS_PACKS = {};
const topics = Object.keys(TOPIC_QUESTIONS);
for (const [level, secrets] of Object.entries(words)) {
  const source = TOPIC_LEVELS[TOPIC_LEVELS.indexOf(level) - 1];
  const candidates = topics.flatMap(topic => TOPIC_QUESTIONS[topic][source].map(q => {
    const [question, answer] = SWEDISH_TOPICS[topic][q.text];
    return {topic, question, answer, normalized:answer.toUpperCase().replace(/[^A-ZÅÄÖ]/g,'')};
  })).filter(c => /^[a-zåäö ]+$/i.test(c.answer) && !/^(en|ett|i|på|den|det|de|att|av|till) /i.test(c.answer) && c.normalized.length >= 3 && c.normalized.length <= 18);
  const prompts = secrets.map((secretWord, card) => {
    const used = new Set();
    const clues = [...secretWord].map((letter, i) => {
      const matches = candidates.filter(c => !used.has(c.normalized) && c.normalized.includes(letter));
      const short = matches.filter(c => !c.answer.includes(' ') && c.normalized.length <= 10);
      const options = short.length ? short : matches;
      const preferred = options.filter(c => c.topic === topics[(card + i*3) % topics.length]);
      const pool = preferred.length ? preferred : options;
      const chosen = pool[(card*13 + i*7) % pool.length];
      if (!chosen) throw new Error(`Ingen svensk ledtråd för ${level} ${secretWord} ${letter}`);
      used.add(chosen.normalized);
      return {...chosen, letter, index: chosen.normalized.indexOf(letter)+1};
    });
    const text = `HEMLIGT ORD · ${secretWord.length} bokstäver\nSvara på frågorna. Ta den angivna bokstaven ur varje svar. Räkna bara bokstäver. Läs dem uppifrån och ner.\n\n` +
      clues.map((q,i) => `${i+1}. ${q.question}\n   → Ta bokstav ${q.index} i svaret (${q.normalized.length} bokstäver).`).join('\n\n');
    const answer = clues.map((q,i) => `${i+1}. ${q.answer} → ${q.normalized} → bokstav ${q.index} = ${q.letter}`).join('\n') + '\nHEMLIGT ORD: ' + secretWord;
    return {text, answer, secretWord, clues};
  });
  SWEDISH_REBUS_PACKS[level] = {prompts};
}
