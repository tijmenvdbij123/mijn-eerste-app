import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels.js';
import { ODD_CLUE_PACKS } from '../src/packs/three-new-games.js';
import { oddClueRows } from '../src/packs/odd-clue-rows.js';

test('Each level uses its own localized labeled sets, with distinct rows per card', () => {
  let total = 0;
  for (const [tier, { id }] of LEVELS.entries()) {
    const deck = ODD_CLUE_PACKS['odd-clue-out'][id].prompts;
    const bank = oddClueRows[tier].split('\n');
    total += bank.length;
    assert.equal(deck.length, 5);
    for (const [localeIndex, lang] of ['en', 'nl', 'da', 'sv'].entries()) {
      const expected = new Map(bank.map(row => {
        const variants = row.split('|');
        assert.equal(variants.length, 4);
        const [words, sharedLabel] = variants[localeIndex].split(':');
        const terms = words.split(',');
        assert.equal(new Set(terms).size, 5);
        assert.ok(sharedLabel.trim());
        return [[...terms].sort().join(' · '), [terms[4], sharedLabel]];
      }));
      assert.equal(expected.size, bank.length);
      const used = new Set();
      const setsPerCard = new Set();
      for (const card of deck) {
        const { text, answer } = card.languageVariants[lang];
        const rows = text.split('\n').slice(1);
        assert.equal(rows.length, tier + 3);
        assert.equal(card.requiredCorrect, tier + 2);
        const keys = rows.map((row, i) => {
          const key = row.replace(/^\d+\. /, '').split(' · ').sort().join(' · ');
          assert.ok(expected.has(key));
          const [odd, group] = expected.get(key);
          assert.equal(answer.split('\n')[i], `${i + 1}. ${odd} — ${group}`);
          used.add(key);
          return key;
        });
        assert.equal(new Set(keys).size, rows.length);
        setsPerCard.add([...keys].sort().join('\n'));
      }
      assert.equal(setsPerCard.size, 5);
      assert.equal(used.size, bank.length);
    }
  }
  assert.equal(total, 84);
});
