import { LEVELS, levelIndex, levelLabel } from '../levels.js';
import { noESettings } from './no-e-parade.js';
import { rhymeEntries } from './rhyme-bank.js';
import { WORD_CATEGORIES, WORD_CATEGORY_BANKS, LAST_LETTER_CATEGORIES } from './word-categories.js';

export const WORD_DUEL_IDS = new Set(['rhyme-rally', 'no-e-parade', 'last-letter-duel']);
export const WORD_DUEL_REVISION = 1;
const languages = ['en', 'nl', 'da', 'sv'];
export function lowerWordLevel(round) {
  const active = round.activeLevel || round.difficulty;
  const defender = round.defenderDifficulty || active;
  return LEVELS[Math.min(levelIndex(active), levelIndex(defender))].id;
}
export function noETurnSeconds(round) {
  return { active: noESettings(round.activeLevel || round.difficulty).seconds,
    defender: noESettings(round.defenderDifficulty || round.difficulty).seconds };
}

export const WORD_DUEL_UI = {
  en: {
    category: 'Category', seed: 'Starting word', rhyme: 'Starting rhyme word',
    bank: 'Rhyme ideas after the round', next: 'Continue to the next turn', review: 'Round finished — review the rhymes, then continue.',
    note: 'This shows every alternative in the checked word bank. It is not an exhaustive dictionary: other valid rhymes count too.',
    sound: 'All kinds of rhyme are allowed at every level: full rhyme, near rhyme, shared vowel or consonant sounds, and alliteration. Judge by sound, not spelling. Real words, normal inflections and established compounds count. No repeats, including the starting word.',
    categoryLevel: level => `Category level: ${levelLabel(level, 'en', false)} — determined by the lower-ranked side.`,
    language: lang => `Play this round in ${{en:'English',nl:'Dutch',da:'Danish',sv:'Swedish'}[lang]}.`,
    time: (a,b) => a === b ? `${a} seconds per turn for both sides. Count aloud; no main timer.` : `Active side: ${a} seconds per turn. Defending side: ${b} seconds per turn. Count aloud; no main timer.`,
  },
  nl: {
    category: 'Categorie', seed: 'Beginwoord', rhyme: 'Beginrijmwoord',
    bank: 'Mogelijke rijmwoorden na de ronde', next: 'Verder naar de volgende beurt', review: 'Ronde afgelopen — bekijk de rijmwoorden en ga daarna verder.',
    note: 'Hier staan alle alternatieven uit de gecontroleerde woordenlijst. De lijst is niet uitputtend: andere geldige rijmwoorden tellen ook.',
    sound: 'Op elk niveau zijn alle soorten rijm toegestaan: volrijm, halfrijm, klinkerrijm, medeklinkerrijm en beginrijm. De klank telt, niet de spelling. Bestaande woorden, gangbare verbuigingen en vervoegingen en bestaande samenstellingen tellen mee. Herhalen mag niet, ook niet het beginwoord.',
    categoryLevel: level => `Categorieniveau: ${levelLabel(level, 'nl', false)} — bepaald door de kant met het laagste niveau.`,
    language: lang => `Speel deze ronde in het ${{en:'Engels',nl:'Nederlands',da:'Deens',sv:'Zweeds'}[lang]}.`,
    time: (a,b) => a === b ? `${a} seconden per beurt voor beide kanten. Tel hardop; er is geen hoofdtimer.` : `Actieve kant: ${a} seconden per beurt. Verdedigende kant: ${b} seconden per beurt. Tel hardop; er is geen hoofdtimer.`,
  },
  da: {
    category: 'Kategori', seed: 'Startord', rhyme: 'Startord til rim',
    bank: 'Mulige rimord efter runden', next: 'Fortsæt til næste tur', review: 'Runden er slut — se rimordene, og gå derefter videre.',
    note: 'Her vises alle alternativer fra den gennemgåede ordliste. Listen er ikke udtømmende: andre gyldige rim tæller også.',
    sound: 'Alle slags rim er tilladt på alle niveauer: helrim, halvrim, vokalrim, konsonantrim og bogstavrim. Bedøm lyden, ikke stavemåden. Rigtige ord, almindelige bøjningsformer og etablerede sammensætninger tæller. Ingen gentagelser, heller ikke af startordet.',
    categoryLevel: level => `Kategoriens niveau: ${levelLabel(level, 'da', false)} — bestemt af siden med det laveste niveau.`,
    language: lang => `Spil denne runde på ${{en:'engelsk',nl:'nederlandsk',da:'dansk',sv:'svensk'}[lang]}.`,
    time: (a,b) => a === b ? `${a} sekunder pr. tur for begge sider. Tæl højt; der er ingen fælles timer.` : `Den aktive side: ${a} sekunder pr. tur. Modstanderen: ${b} sekunder pr. tur. Tæl højt; der er ingen fælles timer.`,
  },
  sv: {
    category: 'Kategori', seed: 'Startord', rhyme: 'Ord att rimma på',
    bank: 'Möjliga rimord efter omgången', next: 'Fortsätt till nästa tur', review: 'Omgången är slut — titta på rimorden och fortsätt sedan.',
    note: 'Här visas alla alternativ i den granskade ordlistan. Listan är inte fullständig: andra giltiga rim räknas också.',
    sound: 'Alla slags rim är tillåtna på alla nivåer: helrim, halvrim, vokalrim, konsonantrim och allitteration. Bedöm ljudet, inte stavningen. Riktiga ord, vanliga böjningsformer och etablerade sammansättningar räknas. Inga upprepningar, inte heller av startordet.',
    categoryLevel: level => `Kategorins nivå: ${levelLabel(level, 'sv', false)} — bestäms av sidan med den lägsta nivån.`,
    language: lang => `Spela den här omgången på ${{en:'engelska',nl:'nederländska',da:'danska',sv:'svenska'}[lang]}.`,
    time: (a,b) => a === b ? `${a} sekunder per tur för båda sidor. Räkna högt; ingen gemensam timer används.` : `Den aktiva sidan: ${a} sekunder per tur. Motståndarsidan: ${b} sekunder per tur. Räkna högt; ingen gemensam timer används.`,
  },
};
export const wordDuelUi = language => WORD_DUEL_UI[language] || WORD_DUEL_UI.en;

function rhymePrompts(level) {
  if (level === 'beginner') return [];
  const entries = Object.fromEntries(languages.map(lang => [lang, rhymeEntries(lang, levelIndex(level))]));
  return entries.en.map((_, index) => {
    const languageVariants = Object.fromEntries(languages.map(lang => {
      const { seed, answers } = entries[lang][index];
      return [lang, { text: `${wordDuelUi(lang).rhyme}: ${seed.toLocaleUpperCase(lang)}`,
        seed, rhymeAnswers: answers, answer: answers.join(' · ') }];
    }));
    return { ...languageVariants.en, languageVariants, localizedCard: true };
  });
}

function categoryPrompts(level, noE = false) {
  const ids = noE ? ['animals', 'food', 'objects', 'places'] : LAST_LETTER_CATEGORIES[level];
  if (!ids) {
    // Novice keeps the unrestricted chain, including when paired with Amateur.
    return ['animals','food','objects','places','actions'].map((id, index) => {
      const languageVariants = Object.fromEntries(languages.map(lang => {
        const seed = WORD_CATEGORY_BANKS[id][lang][index];
        return [lang, { text: `${wordDuelUi(lang).seed}: ${seed.toLocaleUpperCase(lang)}`, seed }];
      }));
      return { ...languageVariants.en, languageVariants, localizedCard: true };
    });
  }
  return ids.map(id => {
    const category = WORD_CATEGORIES.find(item => item.id === id);
    const languageVariants = Object.fromEntries(languages.map(lang => {
      const seed = WORD_CATEGORY_BANKS[id][lang][Math.max(0, levelIndex(level) - 2)];
      const text = `${wordDuelUi(lang).category}: ${category.names[lang]}` +
        (noE ? '' : `\n${wordDuelUi(lang).seed}: ${seed.toLocaleUpperCase(lang)}`);
      return [lang, { text, seed: noE ? null : seed, categoryName: category.names[lang] }];
    }));
    return { ...languageVariants.en, categoryId: id, languageVariants, localizedCard: true };
  });
}

export const WORD_DUEL_PACKS = {
  'rhyme-rally': Object.fromEntries(LEVELS.filter(level => level.id !== 'beginner').map(({id}) => [id, {prompts: rhymePrompts(id)}])),
  'last-letter-duel': Object.fromEntries(LEVELS.map(({id}) => [id, {prompts: categoryPrompts(id)}])),
  'no-e-parade': Object.fromEntries(LEVELS.map(({id}) => [id, {prompts: categoryPrompts(id, true)}])),
};

function rules(id, round, language, categoryLevel) {
  const lang = languages.includes(language) ? language : 'en';
  const ui = wordDuelUi(lang);
  const team = round.format !== 'single';
  const battle = round.mode === 'battle';
  const times = noETurnSeconds(round);
  const order = {
    en: battle ? 'Alternate sides, starting with the active team. Teammates take turns in a fixed order.' : '1v1. The active player starts; then alternate.',
    nl: battle ? 'Wissel de teams af; het actieve team begint. Teamgenoten komen in een vaste volgorde aan de beurt.' : '1-tegen-1. De actieve speler begint; daarna wissel je elkaar af.',
    da: battle ? 'Skift mellem holdene, og begynd med det aktive hold. Holdkammeraterne skiftes i en fast rækkefølge.' : '1 mod 1. Den aktive spiller begynder; derefter skiftes I.',
    sv: battle ? 'Växla mellan lagen, med det aktiva laget först. Lagkamraterna turas om i en bestämd ordning.' : 'En mot en. Den aktiva spelaren börjar; sedan turas ni om.',
  }[lang];
  const win = {
    en: `The first side to give an invalid or repeated answer, or answer too late, loses. Only the active ${team ? 'team' : 'player'} earns one point if the defender fails first.`,
    nl: `Wie als eerste een ongeldig of herhaald antwoord geeft of te laat is, verliest. Alleen ${team ? 'het actieve team' : 'de actieve speler'} verdient één punt als de tegenstander als eerste faalt.`,
    da: `Den side, der først giver et ugyldigt eller gentaget svar eller svarer for sent, taber. Kun ${team ? 'det aktive hold' : 'den aktive spiller'} får ét point, hvis modstanderen fejler først.`,
    sv: `Den sida som först ger ett ogiltigt eller upprepat svar eller svarar för sent förlorar. Bara ${team ? 'det aktiva laget' : 'den aktiva spelaren'} får en poäng om motståndaren gör fel först.`,
  }[lang];
  let description;
  if (id === 'rhyme-rally') {
    description = {
      en: 'Say a new word that rhymes with the starting word on the card. Five seconds per answer. After the round, record the result to see the rhyme bank before continuing.',
      nl: 'Noem een nieuw woord dat rijmt op het beginwoord op de kaart. Vijf seconden per antwoord. Kies na de ronde de uitslag om de rijmwoorden te bekijken voordat je verdergaat.',
      da: 'Sig et nyt ord, der rimer på startordet på kortet. Fem sekunder pr. svar. Vælg resultatet efter runden for at se rimordene, før I fortsætter.',
      sv: 'Säg ett nytt ord som rimmar på startordet på kortet. Fem sekunder per svar. Välj resultatet efter omgången för att se rimorden innan ni fortsätter.',
    }[lang] + ' ' + ui.sound;
  } else if (id === 'no-e-parade') {
    description = {
      en: 'Say a different real word from the displayed category without the letter E. A word outside the category also loses. There is no word-count target: keep going until someone fails.',
      nl: 'Noem telkens een ander bestaand woord uit de getoonde categorie zonder de letter E. Ook een woord buiten de categorie betekent verlies. Er is geen vast aantal woorden: speel door tot iemand faalt.',
      da: 'Sig et nyt, rigtigt ord fra den viste kategori uden bogstavet E. Et ord uden for kategorien betyder også nederlag. Der er intet bestemt antal ord: fortsæt, indtil nogen fejler.',
      sv: 'Säg ett nytt, riktigt ord ur den visade kategorin utan bokstaven E. Ett ord utanför kategorin innebär också förlust. Det finns inget bestämt antal ord: fortsätt tills någon gör fel.',
    }[lang] + ' ' + ui.time(times.active, times.defender);
  } else {
    description = {
      en: 'Start with the last letter of the card word. Each new answer must begin with the last letter of the previous answer. Five seconds per turn. No repeats, including the starting word. Ordinary expressions of several words count: use the first and last letter of the whole expression.',
      nl: 'Begin met de laatste letter van het woord op de kaart. Elk nieuw antwoord begint met de laatste letter van het vorige antwoord. Vijf seconden per beurt. Niet herhalen, ook het beginwoord niet. Gangbare uitdrukkingen van meerdere woorden tellen mee: gebruik de eerste en laatste letter van de hele uitdrukking.',
      da: 'Begynd med det sidste bogstav i ordet på kortet. Hvert nyt svar skal begynde med det sidste bogstav i det foregående svar. Fem sekunder pr. tur. Ingen gentagelser, heller ikke af startordet. Almindelige udtryk med flere ord tæller: brug første og sidste bogstav i hele udtrykket.',
      sv: 'Börja med sista bokstaven i ordet på kortet. Varje nytt svar ska börja med sista bokstaven i föregående svar. Fem sekunder per tur. Inga upprepningar, inte heller av startordet. Vanliga uttryck med flera ord räknas: använd första och sista bokstaven i hela uttrycket.',
    }[lang];
    if (levelIndex(categoryLevel) >= 2) description += ' ' + {
      en: 'Every answer must fit the SAME category. Place names count in the places category. Both sides use one of the five categories belonging to the lower-ranked side.',
      nl: 'Elk antwoord moet binnen DEZELFDE categorie passen. Plaatsnamen tellen mee bij de categorie plaatsen. Beide kanten spelen met één van de vijf categorieën van de kant met het laagste niveau.',
      da: 'Alle svar skal passe i DEN SAMME kategori. Stednavne tæller i kategorien steder. Begge sider bruger en af de fem kategorier fra siden med det laveste niveau.',
      sv: 'Alla svar måste passa i SAMMA kategori. Ortnamn räknas i kategorin platser. Båda sidor använder en av de fem kategorierna för sidan med den lägsta nivån.',
    }[lang];
  }
  return { description: `${order} ${description} ${ui.language(round.contentLanguage || lang)}`, win };
}

export function wordDuelContent(game, round, language = 'en') {
  const id = typeof game === 'string' ? game : game.id;
  if (!WORD_DUEL_IDS.has(id)) return null;
  const categoryLevel = lowerWordLevel(round);
  const level = id === 'last-letter-duel' ? categoryLevel : round.difficulty;
  const pack = WORD_DUEL_PACKS[id][level];
  // Keep the host's play-language words on every connected device. The rules
  // can be translated, but translating a rhyme/word chain would change the game.
  const playLanguage = languages.includes(round.contentLanguage) ? round.contentLanguage : language;
  const prompts = (pack?.prompts || []).map(prompt => ({ ...prompt,
    ...prompt.languageVariants[playLanguage || 'en'], localizedCard: true }));
  return { ...rules(id, round, language, categoryLevel), prompts, categoryLevel,
    previewSeconds: undefined, alwaysVisible: true, wordDuel: true };
}
