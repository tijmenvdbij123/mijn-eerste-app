import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { ANIMAL_SOUNDS_BY_LEVEL, ANIMAL_SOUND_CATEGORIES, ANIMAL_SOUND_LABELS, ANIMAL_SOUND_PACKS, animalSoundRules } from '../src/packs/animal-sounds.js';
import { animalAudioCard } from '../src/animal-audio.js';
import { DIFFICULTIES, makeInitialState, createRound } from '../src/engine.js';

const dir = new URL('../assets/animal-sounds/', import.meta.url);
const languages = ['en','nl','da','sv'];

test('200 new audio files are labelled across seven animal categories and eight levels', () => {
  const credits = JSON.parse(readFileSync(new URL('credits-v432.json', dir)));
  const files = readdirSync(dir).filter(name => name.endsWith('.mp3'));
  assert.equal(credits.length, 200);
  assert.equal(files.length, 200);
  assert.ok(files.every(name => /^animal-432-\d{3}\.mp3$/.test(name)));
  assert.equal(Object.keys(ANIMAL_SOUND_CATEGORIES).length, 7);
  assert.deepEqual(Object.keys(ANIMAL_SOUNDS_BY_LEVEL), DIFFICULTIES);
  const categoryCounts = new Map(Object.keys(ANIMAL_SOUND_CATEGORIES).map(category => [category, 0]));
  const hashes = new Set();
  const creditByFile = new Map(credits.map(entry => [entry.file, entry]));
  assert.equal(creditByFile.size, 200);
  for (const level of DIFFICULTIES) {
    const rows = ANIMAL_SOUNDS_BY_LEVEL[level];
    assert.equal(rows.length, 25);
    for (const [file, ...names] of rows) {
      assert.deepEqual(files.includes(file), true);
      assert.equal(names.length, 4);
      assert.ok(names.every(Boolean));
      const entry = creditByFile.get(file);
      assert.ok(entry);
      assert.equal(entry.level, level);
      assert.deepEqual(names, languages.map(language => entry.animals[language]));
      assert.deepEqual(ANIMAL_SOUND_LABELS[file], { level, category: entry.category });
      assert.ok(categoryCounts.has(entry.category));
      categoryCounts.set(entry.category, categoryCounts.get(entry.category)+1);
      assert.match(entry.source, /^https:\/\//);
      assert.match(entry.licenseUrl, /^https:\/\//);
      assert.ok(entry.author && entry.changes);
      const bytes = readFileSync(new URL(file, dir));
      assert.ok(bytes.length > 3500);
      hashes.add(createHash('sha256').update(bytes).digest('hex'));
    }
  }
  assert.ok([...categoryCounts.values()].every(count => count > 0));
  assert.equal(hashes.size, 200);
});

test('every sound leads a five-animal card with localized answers and manual play only', () => {
  for (const level of DIFFICULTIES) {
    const rows = ANIMAL_SOUNDS_BY_LEVEL[level];
    const byFile = new Map(rows.map(row => [row[0], row]));
    const cards = ANIMAL_SOUND_PACKS[level].prompts;
    assert.equal(cards.length, 25);
    for (const [index, card] of cards.entries()) {
      assert.equal(card.audioFiles.length, 5);
      assert.equal(card.audioFiles[0], rows[index][0]);
      assert.equal(new Set(card.audioFiles).size, 5);
      assert.equal(new Set(card.audioFiles.map(file => byFile.get(file)[1])).size, 5);
      for (const [languageIndex, language] of languages.entries()) {
        assert.ok(animalSoundRules(level, language, true)[0].length > 40);
        assert.ok(animalSoundRules(level, language, true)[1].includes(String(card.requiredCorrect)));
        assert.equal(card.languageVariants[language].answer,
          card.audioFiles.map((file, i) => `${i+1}. ${byFile.get(file)[languageIndex+1]}`).join('\n'));
        const markup = animalAudioCard(card, language);
        assert.equal((markup.match(/data-action="play-animal-sound"/g) || []).length, 5);
        assert.doesNotMatch(markup, /<audio|autoplay|<source/);
      }
    }
  }
});

test('a saved V4.31 animal card restarts against the V4.32 audio IDs while scores stay', async () => {
  const saved = makeInitialState();
  saved.version = '4.31';
  saved.format = 'team';
  saved.screen = 'play';
  saved.language = saved.contentLanguage = 'en';
  saved.enabledCategories = ['memory'];
  saved.enabledGameIds = ['animal-sounds'];
  saved.teams.forEach(team => { team.level = 'beginner'; });
  saved.teams[0].score = 3;
  saved.currentRound = createRound(saved, () => 0);
  saved.currentRound.contentRevision = '4.30-old-sound-card';
  saved.currentRound.promptIndex = 7;
  saved.currentRound.promptVisible = true;
  saved.currentRound.answerVisible = true;
  saved.timerRemaining = 18;
  saved.timerRunning = true;
  const root = { innerHTML:'', insertAdjacentHTML(_where, markup){ this.innerHTML += markup; } };
  const saves = [];
  const handlers = {};
  const oldInterval = globalThis.setInterval, oldClear = globalThis.clearInterval;
  globalThis.setInterval = () => 12345;
  globalThis.clearInterval = () => {};
  globalThis.document = { documentElement:{}, body:{}, defaultView:{ NodeFilter:{ SHOW_TEXT:4 } }, createTreeWalker:() => ({nextNode:() => null}), querySelector:q => q === '#app' ? root : null, querySelectorAll:() => [], addEventListener:(name,fn) => { handlers[name] = fn; } };
  globalThis.localStorage = { getItem:key => key === 'living-room-battles-v4-31' ? JSON.stringify(saved) : null, setItem:(key,value) => { if (key === 'living-room-battles-v4-32') saves.push(JSON.parse(value)); } };
  globalThis.window = { scrollTo(){}, alert(){}, confirm(){return true}, addEventListener(){} };
  try {
    await import('../src/app.js?animal-432-migration');
    handlers.click({ target:{ closest:() => ({dataset:{action:'set-device-language',lang:'en'}}) } });
    const restored = saves.at(-1);
    assert.equal(restored.version, '4.32');
    assert.equal(restored.teams[0].score, 3);
    assert.equal(restored.currentRound.gameId, 'animal-sounds');
    assert.equal(restored.currentRound.promptIndex, 0);
    assert.equal(restored.currentRound.promptVisible, false);
    assert.equal(restored.currentRound.answerVisible, false);
    assert.equal(restored.timerRemaining, 150);
    assert.equal(restored.timerRunning, false);
  } finally {
    globalThis.setInterval = oldInterval;
    globalThis.clearInterval = oldClear;
  }
});
