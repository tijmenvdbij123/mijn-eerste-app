import test from "node:test";
import assert from "node:assert/strict";
import { makeInitialState, startGame, contentForRound } from "../src/engine.js";
import { GAMES } from "../src/games.js";
import { TOPIC_LEVELS } from "../src/packs/topic-trivia.js";
import { topicQuestionPool, topicCardDeck } from "../src/packs/topic-card-decks.js";

const languages = ["en", "nl", "da", "sv"];
const topicGames = GAMES.filter(game => game.id.startsWith("topic-trivia-"));

test("All four Topic Trivia editions cover their labeled pools with compliant five-question cards", () => {
  assert.equal(topicGames.length, 8);
  for (const game of topicGames) {
    const topic = game.id.slice(13);
    for (const difficulty of TOPIC_LEVELS) for (const origin of languages) {
      const pool = topicQuestionPool(topic, difficulty, origin);
      const cards = topicCardDeck(topic, difficulty, origin);
      const used = new Set(cards.flatMap(card => card.questionIds));
      const distinct = new Set();
      for (const row of pool) {
        assert.ok(row.id && row.subtopic);
        assert.ok(row.audience === "world" || row.audience === origin);
        assert.ok(used.has(row.id), row.id);
        for (const lang of languages) assert.ok(row.languageVariants[lang].text && row.languageVariants[lang].answer);
      }
      for (const card of cards) {
        assert.equal(card.questionIds.length, 5);
        assert.equal(new Set(card.labels).size, 5);
        const local = card.audiences.filter(label => label === "local").length;
        assert.ok(origin === "en" ? local === 0 : local === 2 || local === 3);
        assert.equal(card.audiences.filter(label => label === "world").length, 5 - local);
        const fingerprint = card.questionIds.toSorted().join("/");
        assert.ok(!distinct.has(fingerprint), fingerprint);
        distinct.add(fingerprint);
        for (const {text, answer} of Object.values(card.languageVariants)) {
          assert.equal((text.match(/^\d+\. /gm) ?? []).length, 5);
          assert.equal((answer.match(/^\d+\. /gm) ?? []).length, 5);
          assert.doesNotMatch(text + answer, /undefined|Emil Väre|\bworld-\w+-/);
        }
      }
      // The public engine must deal these same decks in both formats.
      for (const format of ["team", "single"]) {
        const mode = format === "team" ? game.mode : "duel";
        const round = { difficulty, contentLanguage: origin, format, mode };
        assert.deepEqual(contentForRound(game, round).prompts, cards);
      }
    }
  }
});

test("Display language changes do not replace the session's question selection", () => {
  const state = makeInitialState();
  state.language = "sv";
  state.enabledCategories = ["topic-trivia"];
  state.enabledGameIds = ["topic-trivia-geography"];
  const started = startGame(state, () => 0.3);
  assert.equal(started.currentRound.contentLanguage, "sv");
  const { currentRound } = started;
  const game = topicGames.find(g => g.id === currentRound.gameId);
  const card = contentForRound(game, currentRound).prompts[currentRound.promptIndex];
  assert.ok(card.questionIds.some(id => id.startsWith("sv-local-")));
  const guestRound = JSON.parse(JSON.stringify(currentRound));
  assert.deepEqual(contentForRound(game, {...guestRound, language:"nl"}).prompts[guestRound.promptIndex].questionIds, card.questionIds);
});
