import { mediaFacts } from "./trivia-expanded-media.js";
import { worldFacts } from "./trivia-expanded-world.js";
import { knowledgeFacts } from "./trivia-expanded-knowledge.js";
import { generalFacts } from "./trivia-expanded-general.js";
import { TOPIC_LEVELS } from "./topic-trivia.js";

const languages = ["en", "nl", "da", "sv"];
const sportNames = {
  football: "Football (soccer)~Voetbal~Fodbold~Fotboll",
  basketball: "Basketball~Basketbal~Basketball~Basket",
  tennis: "Tennis", swimming: "Swimming~Zwemmen~Svømning~Simning",
  athletics: "Track and field~Atletiek~Atletik~Friidrott",
  gymnastics: "Artistic gymnastics~Artistieke gymnastiek~Idrætsgymnastik~Artistisk gymnastik",
  formula: "Formula 1~Formule 1~Formel 1~Formel 1", golf: "Golf",
  cycling: "Road cycling~Wielrennen op de weg~Landevejscykling~Landsvägscykling",
  skating: "Figure skating~Kunstrijden~Kunstskøjteløb~Konståkning",
  skiing: "Alpine skiing~Alpineskiën~Alpint skiløb~Alpin skidåkning",
  boxing: "Boxing~Boksen~Boksning~Boxning", judo: "Judo",
  tabletennis: "Table tennis~Tafeltennis~Bordtennis~Bordtennis", badminton: "Badminton",
  fencing: "Fencing~Schermen~Fægtning~Fäktning", weightlifting: "Weightlifting~Gewichtheffen~Vægtløftning~Tyngdlyftning",
};

const prompts = {
  film: ["Name a film featuring {clue}.", "Noem een film met {clue}.", "Nævn en film med {clue}.", "Nämn en film med {clue}."],
  series: ["Which TV series features {clue}?", "In welke tv-serie komt {clue} voor?", "Hvilken tv-serie har {clue} med?", "I vilken tv-serie finns {clue} med?"],
  dir: ["Who directed {clue}?", "Wie regisseerde {clue}?", "Hvem instruerede {clue}?", "Vem regisserade {clue}?"],
  author: ["Who wrote {clue}?", "Wie schreef {clue}?", "Hvem skrev {clue}?", "Vem skrev {clue}?"],
  book: ["Name a book featuring {clue}.", "Noem een boek met {clue}.", "Nævn en bog med {clue}.", "Nämn en bok med {clue}."],
  painter: ["Who painted {clue}?", "Wie schilderde {clue}?", "Hvem malede {clue}?", "Vem målade {clue}?"],
  sculptor: ["Who sculpted {clue}?", "Wie maakte het beeld {clue}?", "Hvem skabte skulpturen {clue}?", "Vem skulpterade {clue}?"],
  artist: ["Who is the recording artist or credited performer for {clue}?", "Welke artiest bracht de opname {clue} uit of is vermeld als uitvoerder?", "Hvilken kunstner udgav indspilningen {clue} eller står som udøver?", "Vilken artist gav ut inspelningen {clue} eller står som medverkande?"],
  composer: ["Who composed {clue}?", "Wie componeerde {clue}?", "Hvem komponerede {clue}?", "Vem komponerade {clue}?"],
  athlete: ["In which sport is {clue} best known?", "In welke sport is {clue} het bekendst?", "Hvilken sportsgren er {clue} bedst kendt for?", "I vilken sport är {clue} mest känd?"],
  capital: ["Name the capital of {clue}.", "Noem de hoofdstad van {clue}.", "Hvad er hovedstaden i {clue}?", "Vad är huvudstaden i {clue}?"],
  located: ["In which country is {clue}?", "In welk land ligt {clue}?", "I hvilket land ligger {clue}?", "I vilket land ligger {clue}?"],
  river: ["Which major river flows through {clue}?", "Welke grote rivier stroomt door {clue}?", "Hvilken stor flod løber gennem {clue}?", "Vilken stor flod rinner genom {clue}?"],
  island: ["On which island is {clue} located?", "Op welk eiland ligt {clue}?", "På hvilken ø ligger {clue}?", "På vilken ö ligger {clue}?"],
  year: ["Give the year for this event: {clue}.", "Noem het jaar van deze gebeurtenis: {clue}.", "Hvilket år fandt denne begivenhed sted: {clue}?", "Vilket år inträffade den här händelsen: {clue}?"],
  food: ["Which country or culinary tradition is usually associated with {clue}?", "Met welk land of welke keuken wordt {clue} meestal geassocieerd?", "Hvilket land eller køkken forbindes typisk med {clue}?", "Vilket land eller kök förknippas vanligen med {clue}?"],
  trad: ["Which country is associated with this tradition: {clue}?", "Met welk land wordt deze traditie geassocieerd: {clue}?", "Hvilket land forbindes med denne tradition: {clue}?", "Vilket land förknippas med den här traditionen: {clue}?"],
  symbol: ["Which element has the chemical symbol {clue}?", "Welk element heeft het chemische symbool {clue}?", "Hvilket grundstof har det kemiske symbol {clue}?", "Vilket grundämne har den kemiska beteckningen {clue}?"],
  formula: ["Give a standard name of the compound with formula {clue}.", "Geef een gangbare naam van de verbinding met formule {clue}.", "Nævn et almindeligt navn på forbindelsen med formlen {clue}.", "Ge ett vanligt namn på föreningen med formeln {clue}."],
  planet: ["What is planet number {clue}, counting out from the Sun?", "Welke planeet staat op plek {clue}, geteld vanaf de zon?", "Hvilken planet er nummer {clue}, regnet fra Solen?", "Vilken planet är nummer {clue}, räknat från solen?"],
  shape: ["Give a name for a polygon with {clue} sides.", "Hoe heet een veelhoek met {clue} zijden?", "Hvad hedder en polygon med {clue} sider?", "Vad kallas en månghörning med {clue} sidor?"],
  opposite: ["What is the opposite of {clue}?", "Wat is het tegenovergestelde van {clue}?", "Hvad er det modsatte af {clue}?", "Vad är motsatsen till {clue}?"],
  roman: ["What number does the Roman numeral {clue} represent?", "Welk getal stelt het Romeinse cijfer {clue} voor?", "Hvilket tal står romertallet {clue} for?", "Vilket tal står den romerska siffran {clue} för?"],
  prefix: ["What factor does the metric prefix {clue}- represent?", "Welke factor geeft het metrische voorvoegsel {clue}- aan?", "Hvilken faktor angiver præfikset {clue}-?", "Vilken faktor står SI-prefixet {clue}- för?"],
};

const groups = {
  film: "film-characters", series: "television", dir: "directors",
  author: "literature", book: "literary-characters", painter: "painting", sculptor: "sculpture",
  artist: "recorded-music", composer: "composers", food: "food", trad: "traditions",
  symbol: "chemistry-elements", formula: "chemistry-compounds", planet: "astronomy",
};

function variant(value, index) {
  const values = value.split("~");
  return values[index] || values[0];
}

function parseFact(category, level, fact, index) {
  const [type, clue, value] = fact.split(";");
  const answer = category === "sports" ? sportNames[type] : value;
  const isPlain = type === "plain" || type.startsWith("plain-");
  const template = category === "sports" ? "athlete" : category === "geography" ? type.includes("-") ? type.split("-")[0] : "capital" :
    category === "history" ? "year" : type;
  if (!clue || !answer || !(isPlain || prompts[template])) {
    throw new Error(`Invalid V4.25 trivia entry ${category}/${level}/${index + 1}`);
  }
  return {
    id: `v425-${category}-${level}-${index + 1}`,
    category, level, subtopic: groups[type] || type.replace(/^(?:plain|located)-/, ""), audience: "world",
    languageVariants: Object.fromEntries(languages.map((lang, i) => {
      const phrase = variant(clue, i);
      return [lang, { text: isPlain ? phrase : prompts[template][i].replace("{clue}", phrase), answer: variant(answer, i) }];
    })),
  };
}

const packs = { ...worldFacts, ...knowledgeFacts, ...mediaFacts, general: generalFacts };
export const releaseTrivia = Object.fromEntries(Object.entries(packs).map(([category, tiers]) => {
  if (tiers.length !== TOPIC_LEVELS.length) throw new Error(`Incomplete V4.25 tiers for ${category}`);
  return [category, Object.fromEntries(TOPIC_LEVELS.map((level, tier) => {
    const facts = tiers[tier].trim().split("\n").map(line => line.trim());
    if (facts.length !== 10) throw new Error(`Expected ten V4.25 questions for ${category}/${level}`);
    return [level, facts.map((fact, i) => parseFact(category, level, fact, i))];
  }))];
}));
