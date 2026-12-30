import { GUESSING_WORD_PACKS } from "../packs/guessing-the-word.js";

const { intermediate, competent } = GUESSING_WORD_PACKS["guessing-the-word"];

// Put both levels on each card. Use the same positions across all languages.
export const wordDeck = intermediate.prompts.map((card, index) => {
  const other = competent.prompts[index % competent.prompts.length];
  const split = index % 2 ? 3 : 2;
  return Object.fromEntries(Object.keys(card.languageVariants).map(language => {
    const first = card.languageVariants[language].pairs.slice(0, split);
    const rest = other.languageVariants[language].pairs.filter(pair => !first.some(p => p.word === pair.word));
    return [language, [...first, ...rest.slice(0, 5 - split)]];
  }));
});

export const games = [
  { id: "one-in-ten", category: "numbers", kind: "solo", partner: true, example: true },
  { id: "laugh", category: "acting", kind: "solo", seconds: 120 },
  { id: "mind-meld", category: "words", kind: "solo", minimum: 3, partner: true, example: true },
  { id: "guess", category: "words", kind: "solo", minimum: 3, partner: true, card: true },
  { id: "simon", category: "acting", kind: "solo", seconds: 120, example: true },
  { id: "knows-me", category: "people", kind: "solo", card: true },
  { id: "truths", category: "people", kind: "solo", partner: true, example: true, minimum: 3 },
];

export const personalCards = {
  en: [
    ["What's my favourite snack?", "Which season do I like best?", "How would I spend a free afternoon?", "What would I order for breakfast?", "Which animal would I choose as a pet?"],
    ["What's my favourite colour?", "Would I rather visit a beach or a forest?", "What's my favourite dessert?", "What kind of music do I put on to relax?", "What household chore would I most like to skip?"],
    ["What's my favourite fruit?", "Am I usually early or late?", "What kind of film would I choose tonight?", "Which room at home do I spend the most time in?", "What drink do I usually order at a café?"],
  ],
  nl: [
    ["Wat is mijn favoriete snack?", "Wat is mijn favoriete seizoen?", "Wat zou ik doen op een vrije middag?", "Wat zou ik als ontbijt bestellen?", "Welk dier zou ik als huisdier kiezen?"],
    ["Wat is mijn lievelingskleur?", "Ga ik liever naar het strand of naar het bos?", "Wat is mijn favoriete toetje?", "Welke muziek zet ik op om te ontspannen?", "Welk huishoudelijk klusje zou ik het liefst overslaan?"],
    ["Wat is mijn lievelingsfruit?", "Ben ik meestal te vroeg of te laat?", "Wat voor film zou ik vanavond kiezen?", "In welke kamer ben ik thuis het vaakst?", "Wat bestel ik meestal te drinken in een café?"],
  ],
  da: [
    ["Hvad er min yndlingssnack?", "Hvilken årstid kan jeg bedst lide?", "Hvad ville jeg lave på en fri eftermiddag?", "Hvad ville jeg bestille til morgenmad?", "Hvilket dyr ville jeg vælge som kæledyr?"],
    ["Hvad er min yndlingsfarve?", "Vil jeg helst på stranden eller i skoven?", "Hvad er min yndlingsdessert?", "Hvilken musik sætter jeg på for at slappe af?", "Hvilken huslig pligt ville jeg helst slippe for?"],
    ["Hvilken frugt kan jeg bedst lide?", "Kommer jeg normalt for tidligt eller for sent?", "Hvilken slags film ville jeg vælge i aften?", "Hvilket rum er jeg mest i derhjemme?", "Hvad plejer jeg at bestille at drikke på en café?"],
  ],
  sv: [
    ["Vilket är mitt favoritmellanmål?", "Vilken årstid gillar jag bäst?", "Vad skulle jag göra en ledig eftermiddag?", "Vad skulle jag beställa till frukost?", "Vilket djur skulle jag välja som husdjur?"],
    ["Vilken är min favoritfärg?", "Åker jag helst till stranden eller till skogen?", "Vilken är min favoritefterrätt?", "Vilken musik sätter jag på för att koppla av?", "Vilken hushållssyssla skulle jag helst slippa?"],
    ["Vilken är min favoritfrukt?", "Brukar jag komma för tidigt eller för sent?", "Vilken sorts film skulle jag välja i kväll?", "Vilket rum är jag oftast i hemma?", "Vad brukar jag beställa att dricka på ett kafé?"],
  ],
};
