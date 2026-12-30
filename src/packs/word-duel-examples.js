import { wordDuelUi, noETurnSeconds, lowerWordLevel } from './word-duels.js';
import { levelIndex } from '../levels.js';

const examples = {
  'no-e-parade': {
    en: { title: 'No-E Parade', intro: 'Always a battle. Take turns giving a different word in the displayed category without E. The first mistake loses.',
      task: 'Category: ANIMALS. Which of these answers are allowed?',
      answer: 'CAT ✓ → DOG ✓ → LION ✓\nBEE ✕ (contains E)\nSUN ✕ (not an animal)\nCAT again ✕ (repeated)\nNo answer before the turn limit ✕',
      why: 'Every answer must fit the category, contain no E and be new. Only the active side scores when the defending side fails first. The category is shown with the rules; there is no separate game card.' },
    nl: { title: 'Woorden zonder E', intro: 'Altijd een wedstrijd. Noem om de beurt een ander woord uit de getoonde categorie zonder E. De eerste fout betekent verlies.',
      task: 'Categorie: DIEREN. Welke antwoorden zijn toegestaan?',
      answer: 'KAT ✓ → HOND ✓ → WOLF ✓\nBEER ✕ (bevat E)\nZON ✕ (geen dier)\nKAT opnieuw ✕ (herhaald)\nGeen antwoord binnen de tijd ✕',
      why: 'Elk antwoord moet binnen de categorie passen, zonder E zijn en nog niet genoemd zijn. Alleen de actieve kant scoort als de tegenstander als eerste faalt. De categorie staat bij de regels; er is geen aparte speelkaart.' },
    da: { title: 'Ord uden E', intro: 'Altid en dyst. Sig på skift et nyt ord fra den viste kategori uden E. Den første fejl betyder nederlag.',
      task: 'Kategori: DYR. Hvilke svar er tilladt?',
      answer: 'KAT ✓ → HUND ✓ → ULV ✓\nHEST ✕ (indeholder E)\nSOL ✕ (ikke et dyr)\nKAT igen ✕ (gentagelse)\nIntet svar inden tidsfristen ✕',
      why: 'Hvert svar skal passe i kategorien, være uden E og ikke være sagt før. Kun den aktive side får point, hvis modstanderen fejler først. Kategorien står sammen med reglerne; der er intet særskilt spilkort.' },
    sv: { title: 'Ord utan E', intro: 'Alltid en tävling. Turas om att säga ett nytt ord ur den visade kategorin utan E. Det första misstaget innebär förlust.',
      task: 'Kategori: DJUR. Vilka svar är tillåtna?',
      answer: 'KATT ✓ → HUND ✓ → VARG ✓\nEKORRE ✕ (innehåller E)\nSOL ✕ (inte ett djur)\nKATT igen ✕ (upprepning)\nInget svar inom tidsgränsen ✕',
      why: 'Varje svar ska passa i kategorin, vara utan E och inte ha sagts tidigare. Bara den aktiva sidan får poäng om motståndaren gör fel först. Kategorin står vid reglerna; det finns inget separat spelkort.' },
  },
  'rhyme-rally': {
    en: {title:'Rhyme Rally', intro:'Take turns saying new rhyming words. Five seconds per answer. All kinds of rhyme count at every playable level.', task:'Starting word: LIGHT', answer:'NIGHT → RIGHT → DELIGHT\nLINE also shares the vowel sound.\nLEAF shares the initial L sound (alliteration).', why:'Judge the sound. Do not repeat the starting word or an earlier answer. Select the round result to see the checked rhyme bank before the next turn. Beginner is excluded; opponents may differ by at most one level.'},
    nl: {title:'Rijmwedstrijd', intro:'Noem om de beurt nieuwe rijmwoorden. Vijf seconden per antwoord. Op elk speelbaar niveau zijn alle soorten rijm toegestaan.', task:'Beginwoord: MAAN', answer:'BAAN → TRAAN → GEDAAN\nKAAS deelt ook de klinkerklank (klinkerrijm).\nMUUR deelt de beginklank M (beginrijm).', why:'Beoordeel de klank. Herhaal het beginwoord of een eerder antwoord niet. Kies de uitslag om vóór de volgende beurt de gecontroleerde rijmwoordenlijst te bekijken. Beginners doen niet mee; tegenstanders mogen maximaal één niveau verschillen.'},
    da: {title:'Rimstafet', intro:'Sig på skift nye rimord. Fem sekunder pr. svar. Alle slags rim tæller på alle spilbare niveauer.', task:'Startord: KAT', answer:'HAT → SKAT → GLAT\nKO har samme begyndelseslyd som KAT (bogstavrim).', why:'Bedøm lyden. Gentag ikke startordet eller tidligere svar. Vælg resultatet for at se den gennemgåede liste med rimord inden næste tur. Begyndere deltager ikke; modstanderne må højst være ét niveau fra hinanden.'},
    sv: {title:'Rimstafetten', intro:'Turas om att säga nya rimord. Fem sekunder per svar. Alla slags rim räknas på alla spelbara nivåer.', task:'Startord: KATT', answer:'HATT → SKATT → SKRATT\nTACK har samma vokalljud.\nKOPP har samma inledande K-ljud (allitteration).', why:'Bedöm ljudet. Upprepa inte startordet eller ett tidigare svar. Välj resultatet för att se den granskade listan med rimord före nästa tur. Nybörjare deltar inte; motståndarna får skilja högst en nivå.'},
  },
  'last-letter-duel': {
    en: {title:'Last-Letter Duel', intro:'The next answer begins with the last letter of the previous answer. Five seconds per turn, no repeats.', task:'Category: ANIMALS. Starting word: CAT', answer:'CAT → TIGER → RABBIT → TOAD', why:'All answers are animals, and the letters join correctly. A wrong initial letter, wrong category, repeat or late answer loses. From Amateur onward both sides use the lower-ranked side’s category level; there are five broad categories per level.'},
    nl: {title:'Laatste-letterduel', intro:'Het volgende antwoord begint met de laatste letter van het vorige antwoord. Vijf seconden per beurt; herhalen mag niet.', task:'Categorie: DIEREN. Beginwoord: HOND', answer:'HOND → DAS → SLANG → GEIT', why:'Alle antwoorden zijn dieren en de letters sluiten op elkaar aan. Een verkeerde beginletter, verkeerde categorie, herhaling of te laat antwoord betekent verlies. Vanaf Amateur gebruiken beide kanten het categorieniveau van de kant met het laagste niveau; elk niveau heeft vijf brede categorieën.'},
    da: {title:'Sidste-bogstavsduel', intro:'Det næste svar begynder med det sidste bogstav i det foregående svar. Fem sekunder pr. tur; ingen gentagelser.', task:'Kategori: DYR. Startord: KAT', answer:'KAT → TIGER → ROTTE → ELEFANT', why:'Alle svar er dyr, og bogstaverne passer sammen. Forkert begyndelsesbogstav, forkert kategori, gentagelse eller et for sent svar betyder nederlag. Fra Amatør bruger begge sider kategoriniveauet fra siden med det laveste niveau; hvert niveau har fem brede kategorier.'},
    sv: {title:'Sista bokstaven', intro:'Nästa svar börjar med sista bokstaven i föregående svar. Fem sekunder per tur; inga upprepningar.', task:'Kategori: DJUR. Startord: KATT', answer:'KATT → TIGER → RÄV → VARG', why:'Alla svar är djur och bokstäverna passar ihop. Fel begynnelsebokstav, fel kategori, upprepning eller för sent svar innebär förlust. Från Amatör använder båda sidor kategorinivån för sidan med den lägsta nivån; varje nivå har fem breda kategorier.'},
  },
};

export function wordDuelExample(id, language = 'en', round = {}) {
  if (!examples[id]) return null;
  const lang = examples[id][language] ? language : 'en';
  const example = { ...examples[id][lang] };
  if (id === 'no-e-parade') {
    const time = noETurnSeconds(round);
    example.intro += ' ' + wordDuelUi(lang).time(time.active, time.defender);
  }
  if (id === 'last-letter-duel' && levelIndex(lowerWordLevel(round)) < 2) {
    example.task = example.task.split('. ').slice(1).join('. ');
    example.why = {
      en:'The letters join correctly. At Novice the chain has no category restriction, also when the opponent is Amateur. Repeats, wrong initial letters and late answers lose.',
      nl:'De letters sluiten op elkaar aan. Bij Novice is de ketting niet aan een categorie gebonden, ook als de tegenstander Amateur is. Herhalingen, verkeerde beginletters en te late antwoorden betekenen verlies.',
      da:'Bogstaverne passer sammen. På Novice er der ingen kategori, heller ikke mod en Amatør. Gentagelser, forkerte begyndelsesbogstaver og for sene svar betyder nederlag.',
      sv:'Bokstäverna passar ihop. På Novis finns ingen kategoribegränsning, inte heller mot en Amatör. Upprepningar, fel begynnelsebokstäver och för sena svar innebär förlust.',
    }[lang];
  }
  return example;
}
