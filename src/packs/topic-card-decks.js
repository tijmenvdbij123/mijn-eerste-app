import { TOPIC_FACTS, TOPIC_LEVELS, TOPIC_NAMES, TOPIC_QUESTIONS } from "./topic-trivia.js";
import { additionLabels, internationalLabels } from "./topic-labels.js";
import { regionalLabels } from "./topic-regional-labels.js";
import { localTopicQuestions } from "./topic-local-en-sv.js";
import { NEW_FACTS } from "./trivia-multilingual-facts.js";
import { releaseTrivia } from "./trivia-expanded-facts.js";
import { isInternational, topicLevelOverride } from "./trivia-placement.js";
import { DENMARK_TRIVIA } from "./denmark-trivia.js";
import { NETHERLANDS_TRIVIA } from "./netherlands-trivia.js";
import { dutch } from "../i18n/nl.js";
import { danish } from "../i18n/da.js";
import { SWEDISH_TOPICS } from "../i18n/sv-topics.js";
import { NATIONAL } from "../i18n/sv-national.js";

const languages = ["en", "nl", "da", "sv"];
const regionalBanks = { da: DENMARK_TRIVIA, nl: NETHERLANDS_TRIVIA };
const headings = {
  en: TOPIC_NAMES,
  nl: { history: "Geschiedenis", sports: "Sport en atletiek", "movies-tv": "Film en tv",
    culture: "Cultuur", geography: "Aardrijkskunde", "science-nature": "Wetenschap en natuur",
    "arts-literature": "Kunst en literatuur", music: "Muziek" },
  da: { history: "Historie", sports: "Sport og atletik", "movies-tv": "Film og tv",
    culture: "Kultur", geography: "Geografi", "science-nature": "Videnskab og natur",
    "arts-literature": "Kunst og litteratur", music: "Musik" },
  sv: { history: "Historia", sports: "Sport och idrott", "movies-tv": "Film och tv",
    culture: "Kultur", geography: "Geografi", "science-nature": "Naturvetenskap och natur",
    "arts-literature": "Konst och litteratur", music: "Musik" },
};
const headingPrefix = { en: "TOPIC", nl: "ONDERWERP", da: "EMNE", sv: "ÄMNE" };

// Index source questions before they are mapped to the playable levels. This
// also labels the Beginner source bank retained for Rebus.
const sourceIndex = new Map();
for (const [topic, levels] of Object.entries(TOPIC_FACTS)) {
  const sources = new Map();
  for (const [tier, level] of TOPIC_LEVELS.entries()) {
    const labels = internationalLabels[topic][tier].split(" ");
    const seeds = levels[level];
    if (labels.length !== seeds.length) throw new Error(`Incomplete topic labels for ${topic}/${level}`);
    seeds.forEach(([q1, , q2], index) => {
      for (const [direction, q] of [q1, q2].entries()) {
        sources.set(q, { id: `world-${topic}-${level}-${index + 1}-${direction + 1}`, subtopic: labels[index] });
      }
    });
  }
  sourceIndex.set(topic, sources);
}

const additionalRanks = [0, 5, 1, 6, 2, 3, 7, 4];
function inheritedInternationalPool(topic, level) {
  const rows = TOPIC_QUESTIONS[topic][level].map(({ text, answer }) => {
    const [svText, svAnswer] = SWEDISH_TOPICS[topic][text];
    return {
      ...sourceIndex.get(topic).get(text),
      audience: "world",
      languageVariants: {
        en: { text, answer },
        nl: { text: dutch(text), answer: dutch(answer) },
        da: { text: danish(text), answer: danish(answer) },
        sv: { text: svText, answer: svAnswer },
      },
    };
  });
  const rank = additionalRanks[TOPIC_LEVELS.indexOf(level)];
  const addition = NEW_FACTS.find(fact => fact.category === topic && fact.rank === rank);
  rows.push({
    id: `world-${topic}-extra-${rank + 1}`,
    subtopic: additionLabels[topic].split(" ")[rank],
    audience: "world",
    languageVariants: addition.languageVariants,
  });
  return [...new Map(rows.map(row => [row.id, row])).values()];
}

function internationalPool(topic, level) {
  const rows = inheritedInternationalPool(topic, level).filter(row => {
    const target = topicLevelOverride(row.languageVariants.en.text);
    return !target || target === level;
  });
  if (topic === "history" && ["advanced", "grandmaster"].includes(level)) {
    const moved = TOPIC_LEVELS.filter(source => source !== level).flatMap(source => inheritedInternationalPool(topic, source))
      .filter(row => topicLevelOverride(row.languageVariants.en.text) === level);
    rows.push(...moved);
  }
  rows.push(...releaseTrivia[topic][level]);
  return [...new Map(rows.map(row => [row.id, row])).values()];
}

function lines(text) {
  return text.split("\n").map(line => line.replace(/^\d+\.\s+/, ""));
}

const replacementNames = {
  en: ["Which Danish player scored the second goal in the men's Euro 1992 final against Germany?", "In which final did Kim Vilfort score Denmark's second goal against Germany?", "The men's Euro 1992 final"],
  nl: ["Welke Deense speler maakte het tweede doelpunt in de EK-finale van 1992 tegen Duitsland?", "In welke finale maakte Kim Vilfort het tweede Deense doelpunt tegen Duitsland?", "De EK-finale van 1992"],
  da: ["Hvilken dansk spiller scorede det andet mål i EM-finalen i 1992 mod Tyskland?", "I hvilken finale scorede Kim Vilfort Danmarks andet mål mod Tyskland?", "EM-finalen i 1992"],
  sv: ["Vilken dansk spelare gjorde det andra målet i EM-finalen 1992 mot Tyskland?", "I vilken final gjorde Kim Vilfort Danmarks andra mål mot Tyskland?", "EM-finalen 1992"],
};

function regionalPool(language, topic, level) {
  const cards = regionalBanks[language][`topic-trivia-${topic}`][level] || [];
  if (!cards.length) return [];
  const questions = new Map();
  for (const card of cards) {
    for (const [index, id] of card.questionIds.entries()) {
      if (questions.has(id)) continue;
      const languageVariants = Object.fromEntries(languages.map(lang => {
        if (lang === "sv") {
          const [text, answer] = NATIONAL[id];
          return [lang, { text, answer }];
        }
        const { text, answer } = card.languageVariants[lang];
        return [lang, { text: lines(text)[index], answer: lines(answer)[index] }];
      }));
      // Replace two directions of an inherited placeholder ("Emil Väre? /
      // not Danish"). UEFA's match record identifies the second goalscorer.
      const placeholder = ["dk-sports-grandmaster-05-1", "dk-sports-grandmaster-05-2"].indexOf(id);
      if (placeholder >= 0) {
        for (const lang of languages) {
          const [forward, reverse, answer] = replacementNames[lang];
          languageVariants[lang] = placeholder === 0 ? { text: forward, answer: "Kim Vilfort" } : { text: reverse, answer };
        }
      }
      questions.set(id, { id, audience: language, languageVariants });
    }
  }
  const labels = regionalLabels[language][topic][TOPIC_LEVELS.indexOf(level) - 1].split(" ");
  const sorted = [...questions.values()].sort((a, b) => a.id.localeCompare(b.id, "en"));
  if (labels.length * 2 !== sorted.length) throw new Error(`Incomplete regional labels for ${language}/${topic}/${level}`);
  return sorted.map((row, i) => ({ ...row, subtopic: labels[Math.floor(i / 2)] }));
}

const poolCache = new Map();
export function topicQuestionPool(topic, level, language) {
  const key = `${topic}/${level}/${language}`;
  if (!poolCache.has(key)) {
    const world = internationalPool(topic, level);
    if (language === "en") {
      poolCache.set(key, world.filter(row => isInternational(row.languageVariants.en)));
      return poolCache.get(key);
    }
    const authored = localTopicQuestions[language]?.[topic];
    const tier = TOPIC_LEVELS.indexOf(level);
    const local = authored
      ? tier <= 2 ? authored.slice(0, 3) : tier === 3 ? authored : authored.slice(1)
      : regionalPool(language, topic, level);
    poolCache.set(key, [...world, ...local]);
  }
  return poolCache.get(key);
}

function seededRandom(seed) {
  let hash = 2166136261;
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return () => {
    hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;
    return hash / 2 ** 32;
  };
}

function shuffled(rows, random) {
  const result = [...rows];
  for (let i = result.length - 1; i > 0; i--) {
    const other = Math.floor(random() * (i + 1));
    [result[i], result[other]] = [result[other], result[i]];
  }
  return result;
}

function completeCard(picked, candidates, localCount, worldCount, worldOnly) {
  if (picked.length === 5) return picked;
  const labels = new Set(picked.map(row => row.subtopic));
  const tried = new Set();
  for (const candidate of candidates) {
    const isWorld = candidate.audience === "world";
    if (labels.has(candidate.subtopic) || (!worldOnly && (isWorld ? worldCount : localCount) === 3)) continue;
    // A different question with this same label and audience has exactly
    // the same ability to fill the slot. Try it once per search step.
    const role = `${candidate.subtopic}/${isWorld}`;
    if (tried.has(role)) continue;
    tried.add(role);
    const next = completeCard([...picked, candidate], candidates, localCount + !isWorld, worldCount + isWorld, worldOnly);
    if (next) return next;
  }
  return null;
}

function renderCard(topic, rows, origin) {
  const languageVariants = Object.fromEntries(languages.map(language => {
    const heading = `${headingPrefix[language]}: ${headings[language][topic]}`;
    const list = key => rows.map((row, i) => `${i + 1}. ${row.languageVariants[language][key]}`).join("\n");
    return [language, { text: `${heading}\n${list("text")}`, answer: list("answer") }];
  }));
  return {
    ...languageVariants.en,
    languageVariants,
    localizedCard: true,
    labels: rows.map(row => row.subtopic),
    audiences: rows.map(row => row.audience === "world" ? "world" : "local"),
    questionIds: rows.map(row => row.id),
    ...(origin === "nl" ? { dutchExclusive: true } : {}),
    ...(origin === "da" ? { danishExclusive: true } : {}),
  };
}

const deckCache = new Map();
export function topicCardDeck(topic, level, origin = "en") {
  const language = languages.includes(origin) ? origin : "en";
  const key = `${topic}/${level}/${language}`;
  if (deckCache.has(key)) return deckCache.get(key);
  const primary = topicQuestionPool(topic, level, language);
  const random = seededRandom(key);
  const shuffledPrimary = shuffled(primary, random);
  const count = new Map();
  const deck = [];
  let support;
  for (const anchor of shuffledPrimary) {
    if (count.has(anchor.id)) continue;
    const priority = [...shuffledPrimary].sort((a, b) => (count.get(a.id) ?? 0) - (count.get(b.id) ?? 0));
    const local = Number(anchor.audience !== "world");
    let card = completeCard([anchor], priority, local, 1 - local, language === "en");
    if (!card) {
      // Some old tiers contain a single domestic theme (for example
      // cycling). Borrow companions from the closest tier only as needed.
      support ??= TOPIC_LEVELS.filter(other => other !== level)
        .sort((a, b) => Math.abs(TOPIC_LEVELS.indexOf(a) - TOPIC_LEVELS.indexOf(level)) -
          Math.abs(TOPIC_LEVELS.indexOf(b) - TOPIC_LEVELS.indexOf(level)))
        .map(other => shuffled(topicQuestionPool(topic, other, language)
          .filter(row => !topicLevelOverride(row.languageVariants.en.text)), random));
      const candidates = [...priority];
      for (const companionTier of support) {
        candidates.push(...companionTier);
        card = completeCard([anchor], candidates, local, 1 - local, language === "en");
        if (card) break;
      }
    }
    if (!card) throw new Error(`Cannot balance ${key}: ${anchor.id}`);
    for (const row of card) count.set(row.id, (count.get(row.id) ?? 0) + 1);
    deck.push(renderCard(topic, shuffled(card, random), language));
  }
  const result = shuffled(deck, random);
  deckCache.set(key, result);
  return result;
}
