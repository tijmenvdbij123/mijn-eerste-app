import { topicCardDeck, topicQuestionPool } from "./topic-card-decks.js";
import { NATIONAL } from "../i18n/sv-national.js";
import { NEW_FACTS, multilingualCard } from "./trivia-multilingual-facts.js";
import { releaseTrivia } from "./trivia-expanded-facts.js";
import { classicLevelOverride, isInternational } from "./trivia-placement.js";
import { TOPIC_LEVELS as levels, TOPIC_NAMES } from "./topic-trivia.js";
import { TRIVIA_BANK } from "./knowledge.js";
import { dutch } from "../i18n/nl.js";
import { danish } from "../i18n/da.js";
import { CLASSIC } from "../i18n/sv-classic.js";

const cats = Object.keys(TOPIC_NAMES);
const classicGames = ["team-trivia", "quickfire-facts", "trivia-board"];
const cache = new Map();
const langs = ["en", "nl", "da", "sv"];
const lowerCategories = new Set(["arts-literature", "music"]);

function row(category, text, answer, sv) {
  return {
    category, languageVariants: {
      en: { text, answer },
      nl: { text: dutch(text), answer: dutch(answer) },
      da: { text: danish(text), answer: danish(answer) },
      sv: { text: sv?.[0] || CLASSIC[text] || text, answer: sv?.[1] || CLASSIC[answer] || answer },
    },
  };
}

export function classifyClassic(text, answer = "") {
  const subject = `${text} ${answer}`;
  if (/\b(song|music|composer|composed|instrument|band|album|orchestra|piano|guitar|opera|anthem|symphony|ballet|singer|recorded|jazz|Eurovision|[Vv]iolin|lyrics)\b/i.test(subject)) return "music";
  if (/\b(book|novel|paint(?:ed|er|ing)?|poet(?:ry)?|author|artist|wrote|sculpt(?:ure|ed|or)?|literature|playwright|fable|mural|art movement)\b/i.test(subject)) return "arts-literature";
  if (/\b(capital|continent|country|ocean|river|mountain|city|sea|island|border)\b/i.test(text)) return "geography";
  if (/\b(war|century|empire|president|king|queen|histor\w*|ancient|revolution)\b/i.test(text)) return "history";
  if (/\b(sport|football|tennis|olympic|basketball|race|golf)\b/i.test(text)) return "sports";
  if (/\b(film|movie|actor|television|director)\b/i.test(text)) return "movies-tv";
  if (/\b(planet|animal|chemical|gas|organ|element|metal|plant|physics|water|cell|species|energy)\b/i.test(text)) return "science-nature";
  if (/\b(festival|religion|language|tradition|food|dish)\b/i.test(text)) return "culture";
  return "general";
}

const oldRanks = [0, 5, 1, 6, 2, 3, 7, 4];
function generalRows(level, effective) {
  const old = NEW_FACTS.find(f => f.category === "general" && f.rank === oldRanks[levels.indexOf(effective)]);
  return [{ ...old, level: effective }, ...releaseTrivia.general[level]];
}

function allowed(row, level, language) {
  const variant = row.languageVariants.en;
  const override = classicLevelOverride(variant.text);
  return (!override || override === level) && (language !== "en" || isInternational(variant));
}

function regionalAnchors(cards, effective) {
  return cards.filter(card => card.questionIds).flatMap(card => card.questionIds.flatMap((id, i) => {
    const line = text => text.split("\n")[i]?.replace(/^\d+\. /, "");
    const text = line(card.text);
    const answer = line(card.answer);
    if (!text || !answer) return [];
    const category = classifyClassic(text, answer);
    if (lowerCategories.has(category)) return [];
    const anchor = row(category, text, answer, NATIONAL[id]);
    for (const l of ["nl", "da"]) {
      const match = card.languageVariants?.[l];
      if (match) anchor.languageVariants[l] = { text: line(match.text), answer: line(match.answer) };
    }
    return [{ ...anchor, id, level: effective, regionalAnchorId: id,
      danishExclusive: card.danishExclusive, dutchExclusive: card.dutchExclusive }];
  }));
}

export function extraTrivia(game, level, original, language = "en") {
  if (game.startsWith("topic-trivia-")) return topicCardDeck(game.slice(13), level, language);
  if (!classicGames.includes(game)) return original;
  const key = [game, level, language, original.length].join("/");
  if (cache.has(key)) return cache.get(key);

  const index = levels.indexOf(level);
  const effective = game === "quickfire-facts" ? levels[Math.max(0, index - 1)] : level;
  const bank = TRIVIA_BANK[effective].flatMap((f, i) => {
    const category = classifyClassic(f.question, f.answer);
    if (lowerCategories.has(category)) return [];
    return [{ ...row(category, f.question, f.answer), id: `classic-${effective}-${i + 1}`,
      level: effective, choices: f.choices, forceMultipleChoice: f.forceMultipleChoice }];
  });
  const topics = cats.flatMap(category => {
    // At Beginner, there is no level below. Leave these categories off
    // Beginner Classic cards rather than drawing from the same level.
    const source = lowerCategories.has(category) ? levels[index - 1] : level;
    if (!source) return [];
    return topicQuestionPool(category, source, language).map(f => ({ ...f, category, level: source }));
  });
  const general = generalRows(level, effective);
  const pool = [...bank, ...topics, ...general].filter(f => allowed(f, level, language));
  const byCategory = new Map();
  for (const fact of pool) {
    if (!byCategory.has(fact.category)) byCategory.set(fact.category, []);
    byCategory.get(fact.category).push(fact);
  }
  const regional = language === "en" ? [] : regionalAnchors(original, level);
  const anchors = [...bank, ...general, ...topics.filter(f =>
    f.id.startsWith("v425-") || classicLevelOverride(f.languageVariants.en.text)
    || f.id.startsWith("world-") && f.id.includes("-extra-")), ...regional]
    .filter(f => allowed(f, level, language));
  const count = game === "team-trivia" ? 5 : 6;
  const result = anchors.map((anchor, i) => {
    const categories = [...byCategory.keys()].filter(c => c !== anchor.category);
    const selected = [anchor];
    for (let j = 0; j < count - 1; j++) {
      const candidates = byCategory.get(categories[(i + j) % categories.length]);
      selected.push(candidates[(i * 7 + j) % candidates.length]);
    }
    const card = mixedCard(selected, game, i);
    return {
      ...card,
      sourceQuestions: selected.map(f => ({ id: f.id, category: f.category, level: f.level })),
      ...(anchor.regionalAnchorId ? {
        regionalAnchorId: anchor.regionalAnchorId, danishExclusive: anchor.danishExclusive,
        dutchExclusive: anchor.dutchExclusive,
      } : {}),
    };
  });
  cache.set(key, result);
  return result;
}

function mixedCard(rows,game,index){const card=multilingualCard(rows);if(game!=="trivia-board"&&game!=="quickfire-facts")return card;
if(game!=="trivia-board"&&!rows.some(r=>r.forceMultipleChoice))return card;
for(const lang of langs){const v=card.languageVariants[lang];const qs=[],as=[];rows.forEach((r,i)=>{const a=r.languageVariants[lang].answer;const q=r.languageVariants[lang].text;if(!r.forceMultipleChoice&&(game!=="trivia-board"||index%3===2||index%3===1&&i%2===1)){qs.push(`${i+1}. ${q}`);as.push(`${i+1}. ${a}`);return;}const others=(r.choices||[]).filter(x=>x!==r.languageVariants.en.answer).map(x=>lang==="nl"?dutch(x):lang==="da"?danish(x):lang==="sv"?(CLASSIC[x]||x):x).filter(x=>x!==a).slice(0,3);if(others.length<3){qs.push(`${i+1}. ${q}`);as.push(`${i+1}. ${a}`);return;}const choices=[a,...others];const shift=(index+i)%4;const rotated=choices.slice(shift).concat(choices.slice(0,shift));qs.push(`${i+1}. ${q}\n   ${rotated.map((x,j)=>`${"ABCD"[j]}) ${x}`).join("  ")}`);as.push(`${i+1}. ${"ABCD"[rotated.indexOf(a)]}) ${a}`);});v.text=qs.join("\n");v.answer=as.join("\n");}return {...card,...card.languageVariants.en};}
