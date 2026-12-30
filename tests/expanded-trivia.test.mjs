import test from "node:test";
import assert from "node:assert/strict";
import { contentForRound } from "../src/engine.js";
import { GAMES } from "../src/games.js";
import { TRIVIA_BANK } from "../src/packs/knowledge.js";
import { TOPIC_LEVELS, TOPIC_QUESTIONS } from "../src/packs/topic-trivia.js";
import { topicCardDeck, topicQuestionPool } from "../src/packs/topic-card-decks.js";
import { NEW_FACTS } from "../src/packs/trivia-multilingual-facts.js";
import { releaseTrivia } from "../src/packs/trivia-expanded-facts.js";
import { haitiQuestions, isInternational, taylorQuestion } from "../src/packs/trivia-placement.js";

const languages = ["en", "nl", "da", "sv"];
const classic = GAMES.filter(game => game.category === "trivia");
const artMusic = ["arts-literature", "music"];
const cardsFor = (game, difficulty, contentLanguage, format = "team") =>
  contentForRound(game, { difficulty, contentLanguage, format, mode: game.mode }).prompts;

test("720 added questions are distinct, localized, and available in every Topic Trivia edition", () => {
  const old = new Set([
    ...Object.values(TOPIC_QUESTIONS).flatMap(tiers => Object.values(tiers).flat().map(x => x.text)),
    ...Object.values(TRIVIA_BANK).flat().map(x => x.question),
    ...NEW_FACTS.map(f => f.languageVariants.en.text),
  ]);
  const distinct = new Set();
  for (const [topic, tiers] of Object.entries(releaseTrivia)) {
    for (const level of TOPIC_LEVELS) {
      const newRows = tiers[level];
      assert.equal(newRows.length, 10, `${topic}/${level}`);
      for (const { languageVariants } of newRows) {
        assert.deepEqual(Object.keys(languageVariants), languages);
        for (const { text, answer } of Object.values(languageVariants)) {
          assert.ok(text && answer);
          assert.doesNotMatch(text + answer, /undefined|\{clue\}/);
        }
        assert.ok(!old.has(languageVariants.en.text), languageVariants.en.text);
        assert.ok(!distinct.has(languageVariants.en.text), languageVariants.en.text);
        distinct.add(languageVariants.en.text);
      }
      if (topic === "general") continue;
      for (const language of languages) {
        const deck = topicCardDeck(topic, level, language);
        const used = new Set(deck.flatMap(card => card.questionIds));
        for (const row of newRows) assert.ok(used.has(row.id), row.id);
      }
    }
  }
  assert.equal(distinct.size, 720);
});

test("Every Classic game anchors its ten General additions and uses Arts and Music from exactly one lower tier", () => {
  for (const game of classic) for (const language of languages) {
    for (const [index, level] of TOPIC_LEVELS.entries()) {
      const cards = cardsFor(game, level, language);
      const rows = cards.flatMap(card => card.sourceQuestions);
      const ids = new Set(rows.map(row => row.id));
      for (const row of releaseTrivia.general[level]) assert.ok(ids.has(row.id), row.id);
      for (const category of Object.keys(TOPIC_QUESTIONS)) {
        const source = artMusic.includes(category) ? TOPIC_LEVELS[index - 1] : level;
        if (!source) {
          assert.ok(!rows.some(row => row.category === category));
          continue;
        }
        for (const row of releaseTrivia[category][source]) assert.ok(ids.has(row.id), row.id);
        if (artMusic.includes(category)) {
          const eligible = new Set(topicQuestionPool(category, source, language).map(row => row.id));
          for (const row of rows.filter(f => f.category === category)) {
            assert.equal(row.level, source);
            assert.ok(eligible.has(row.id), row.id);
          }
        }
      }
    }
  }
});

test("Promoted questions occur only at the requested Classic and Topic difficulties", () => {
  const targets = new Map([[taylorQuestion, "competent"], [haitiQuestions[0], "advanced"], [haitiQuestions[1], "grandmaster"]]);
  for (const game of classic) for (const language of languages) for (const level of TOPIC_LEVELS) {
    const cards = cardsFor(game, level, language);
    for (const [text, target] of targets) assert.equal(cards.some(card => card.text.includes(text)), level === target);
  }
  for (const language of languages) for (const level of TOPIC_LEVELS) {
    const cards = topicCardDeck("history", level, language);
    for (const text of haitiQuestions) assert.equal(cards.some(card => card.text.includes(text)), level === targets.get(text));
  }
  assert.ok(topicCardDeck("music", "intermediate", "en").some(card => card.text.includes(taylorQuestion)));
});

test("English Topic and Classic pools omit UK home-edition material and keep international coverage", () => {
  const banned = /\b(?:Wimbledon|Wembley|Buckingham Palace|Magna Carta|United Kingdom|Thames|HMS Beagle)\b/i;
  for (const level of TOPIC_LEVELS) {
    for (const topic of Object.keys(TOPIC_QUESTIONS)) {
      const pool = topicQuestionPool(topic, level, "en");
      assert.ok(pool.every(row => row.audience === "world" && !row.id.startsWith("en-local-")));
      for (const { languageVariants: { en } } of pool) {
        assert.ok(isInternational(en), en.text);
        assert.doesNotMatch(en.text + " " + en.answer, banned);
      }
    }
    for (const game of classic) for (const card of cardsFor(game, level, "en")) {
      // Check the question and its correct answer independently of any
      // multiple-choice distractor shown on the answer card.
      assert.doesNotMatch(card.text.split("\n").filter(line => /^\d+\. /.test(line)).join(" ") + card.answer, banned);
    }
  }
});
