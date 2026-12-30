// V4.19 expanded: original EN/NL/DA challenge cards, indexed identically on
// all devices. Each card is an immutable, language-aware master prompt.
import { YES_NO_HINTS } from './yes-no-hints.js';
import { LEVELS } from '../levels.js';
import { oddClueRows } from './odd-clue-rows.js';
const langs = ['en','nl','da'];
const makeLocalized = (three, extra={}) => {
  const languageVariants = Object.fromEntries(langs.map((lang,i)=>[lang,three[i]]));
  return { ...languageVariants.en, languageVariants, localizedCard: true, ...extra };
};

// A familiar, tangible item or widely known thing. Even Grandmaster cards
// must have an immediately understandable answer, not obscure vocabulary.
const yesNoRows = {
 beginner: `ball|bal|bold;apple|appel|æble;chair|stoel|stol;shoe|schoen|sko;cat|kat|kat;spoon|lepel|ske;bed|bed|seng;cup|kopje|kop;hat|hoed|hat;car|auto|bil;banana|banaan|banan;book|boek|bog`,
 novice: `bicycle|fiets|cykel;umbrella|paraplu|paraply;clock|klok|ur;guitar|gitaar|guitar;elephant|olifant|elefant;backpack|rugzak|rygsæk;television|televisie|fjernsyn;train|trein|tog;toothbrush|tandenborstel|tandbørste;football|voetbal|fodbold;ice cream|ijsje|is;birthday cake|verjaardagstaart|fødselsdagskage`,
 amateur: `helicopter|helikopter|helikopter;piano|piano|klaver;washing machine|wasmachine|vaskemaskine;campfire|kampvuur|lejrbål;fire engine|brandweerwagen|brandbil;skateboard|skateboard|skateboard;traffic light|verkeerslicht|trafiklys;microwave|magnetron|mikrobølgeovn;dolphin|dolfijn|delfin;tent|tent|telt;waterfall|waterval|vandfald;camera|camera|kamera`,
 intermediate: `submarine|onderzeeër|ubåd;passport|paspoort|pas;volcano|vulkaan|vulkan;telescope|telescoop|teleskop;hot-air balloon|luchtballon|luftballon;wind turbine|windturbine|vindmølle;compass|kompas|kompas;keyboard|toetsenbord|tastatur;traffic jam|file|trafikprop;solar panel|zonnepaneel|solpanel;dinosaur|dinosaurus|dinosaur;Eiffel Tower|Eiffeltoren|Eiffeltårnet`,
 competent: `microscope|microscoop|mikroskop;electric guitar|elektrische gitaar|elektrisk guitar;spaceship|ruimteschip|rumskib;roller coaster|achtbaan|rutsjebane;lightning rod|bliksemafleider|lynleder;life jacket|reddingsvest|redningsvest;satellite|satelliet|satellit;parachute|parachute|faldskærm;aquarium|aquarium|akvarium;cash register|kassa|kasseapparat;skyscraper|wolkenkrabber|skyskraber;solar eclipse|zonsverduistering|solformørkelse`,
 skilled: `printing press|drukpers|trykpresser;ambulance|ambulance|ambulance;recycling bin|recyclingbak|genbrugsbeholder;wireless headphones|draadloze koptelefoon|trådløse høretelefoner;thermometer|thermometer|termometer;cruise ship|cruiseschip|krydstogtskib;greenhouse|broeikas|drivhus;weather balloon|weerballon|vejrballon;fossil|fossiel|fossil;archaeological dig|archeologische opgraving|arkæologisk udgravning;astronaut suit|ruimtepak|rumdragt;3D printer|3D-printer|3D-printer`,
 advanced: `particle accelerator|deeltjesversneller|partikelaccelerator;wind farm|windmolenpark|vindmøllepark;space telescope|ruimtetelescoop|rumteleskop;earthquake sensor|aardbevingssensor|jordskælvssensor;medical scanner|medische scanner|medicinsk scanner;electric car charger|laadpaal|ladestander;the Great Wall of China|de Chinese Muur|Den Kinesiske Mur;steam locomotive|stoomlocomotief|damplokomotiv;oil platform|olieplatform|olieplatform;robot vacuum cleaner|robotstofzuiger|robotstøvsuger;coral reef|koraalrif|koralrev;aircraft carrier|vliegdekschip|hangarskib`,
 grandmaster: `International Space Station|internationaal ruimtestation|Den Internationale Rumstation;DNA molecule|DNA-molecuul|DNA-molekyle;seismograph|seismograaf|seismograf;hydroelectric dam|waterkrachtcentrale|vandkraftværk;magnetic resonance scanner|MRI-scanner|MR-scanner;satellite dish|schotelantenne|parabolantenne;underwater robot|onderwaterrobot|undervandsrobot;solar-powered car|zonneauto|solbil;the Northern Lights|het noorderlicht|nordlys;wind tunnel|windtunnel|vindtunnel;electron microscope|elektronenmicroscoop|elektronmikroskop;rocket launchpad|raketlanceerplatform|raketaffyringsrampe`
};
export const YES_NO_PACKS = { 'guess-with-yes-no': Object.fromEntries(Object.entries(yesNoRows).map(([level,rows])=>[level,{
  prompts: rows.split(';').map(row=>{
    const [en,nl,da]=row.split('|');
    const item=YES_NO_HINTS[en];
    if(!item) throw new Error('Missing yes/no hints: '+en);
    const names={en,nl,da,sv:item.sv};
    const headers={en:'SECRET THING',nl:'GEHEIM VOORWERP OF BEGRIP',da:'HEMMELIG TING ELLER BEGREB',sv:'HEMLIG SAK ELLER BEGREPP'};
    const languageVariants=Object.fromEntries(Object.entries(names).map(([lang,target])=>[lang,{text:headers[lang]+'\n'+target,target,hints:item.hints[lang]}]));
    return {...languageVariants.en,languageVariants,localizedCard:true,secretForQuestioner:true,id:'yes-no-'+en.toLowerCase().replace(/[^a-z0-9]+/g,'-')};
  })
}])) };

// Four terms share a precise category. The fifth can still belong to the
// broader subject. The same row and exception position are used in each locale.
const oddLanguages = ["en", "nl", "da", "sv"];
const oddHeaders = {
  en: count => `FIND THE ODD WORD — ${count} SETS`,
  nl: count => `VIND HET AFWIJKENDE WOORD — ${count} REEKSEN`,
  da: count => `FIND ORDET DER IKKE PASSER — ${count} RÆKKER`,
  sv: count => `VILKET ORD SKA BORT? · ${count} GRUPPER`,
};

const oddPositions = [
  [2, 0, 4, 1, 3, 1, 4, 2, 3, 0],
  [4, 2, 2, 0, 1, 3, 0, 4, 1, 3],
  [1, 4, 0, 3, 0, 2, 3, 1, 2, 4],
  [0, 3, 1, 4, 2, 4, 2, 0, 3, 1],
  [3, 1, 0, 2, 4, 2, 1, 3, 4, 0],
];

function buildOddCard(levelIndex, cardIndex) {
  const count = levelIndex + 3;
  const bank = oddClueRows[levelIndex].split("\n");
  const languageVariants = Object.fromEntries(oddLanguages.map((lang, index) => {
    const lines = [oddHeaders[lang](count)];
    const answers = [];
    for (let rowIndex = 0; rowIndex < count; rowIndex++) {
      const row = bank[(cardIndex * 7 + rowIndex) % bank.length];
      const [terms, sharedLabel] = row.split("|")[index].split(":");
      const words = terms.split(",");
      const exception = words.pop();
      // Vary positions within each card so one answer does not predict the next.
      const position = oddPositions[(cardIndex + levelIndex) % oddPositions.length][rowIndex];
      words.splice(position, 0, exception);
      lines.push(`${rowIndex + 1}. ${words.join(" · ")}`);
      answers.push(`${rowIndex + 1}. ${exception} — ${sharedLabel}`);
    }
    return [lang, { text: lines.join("\n"), answer: answers.join("\n") }];
  }));
  return {
    ...languageVariants.en,
    languageVariants,
    localizedCard: true,
    setCount: count,
    requiredCorrect: count - 1,
  };
}

export const ODD_CLUE_PACKS = {
  "odd-clue-out": Object.fromEntries(LEVELS.map(({ id }, index) => [id, {
    prompts: Array.from({ length: 5 }, (_, card) => buildOddCard(index, card)),
    description: `In each of the ${index + 3} sets, four terms share a specific category. Find the term that falls outside it. All five may belong to the same broader subject.`,
    win: `Find the odd word in at least ${index + 2} of ${index + 3} sets within 150 seconds.`,
  }])),
};

// Recognizable shapes; a caller reads the card while a teammate draws with
// eyes closed. Seven different shapes on each card, five must be recognizable.
const shapes={
 circle:['circle','cirkel','cirkel'],square:['square','vierkant','kvadrat'],triangle:['triangle','driehoek','trekant'],rectangle:['rectangle','rechthoek','rektangel'],star:['five-pointed star','vijfpuntige ster','femtakket stjerne'],heart:['heart','hart','hjerte'],oval:['oval','ovaal','oval'],diamond:['diamond','ruit','rombe'],arrow:['arrow','pijl','pil'],crescent:['crescent moon','maansikkel','halvmåne'],cloud:['cloud outline','wolk','sky'],spiral:['spiral','spiraal','spiral'],cross:['cross','kruis','kors'],pentagon:['pentagon','vijfhoek','femkant'],hexagon:['hexagon','zeshoek','sekskant'],octagon:['octagon','achthoek','ottekant'],trapezoid:['trapezoid','trapezium','trapez'],semicircle:['semicircle','halve cirkel','halvcirkel'],lightning:['lightning bolt','bliksemschicht','lyn'],zigzag:['zigzag line','zigzaglijn','zigzaglinje'],wave:['wavy line','golvende lijn','bølgelinje'],cube:['cube','kubus','terning'],cone:['cone','kegel','kegle'],cylinder:['cylinder','cilinder','cylinder'],sphere:['sphere','bol','kugle']
};
const shapeLists = [
 'circle square triangle rectangle star heart oval',
 'star diamond arrow heart circle crescent cloud',
 'triangle rectangle oval arrow cross spiral square',
 'square pentagon star circle wave lightning diamond',
 'hexagon circle rectangle zigzag heart oval triangle',
 'octagon star cloud arrow trapezoid diamond semicircle',
 'crescent square spiral hexagon cone triangle heart',
 'oval trapezoid cylinder pentagon wave cube circle',
 'lightning hexagon spiral star semicircle arrow cube',
 'cone cylinder sphere pentagon cloud diamond circle',
 'rectangle sphere zigzag wave star octagon triangle',
 'cube cone trapezoid crescent hexagon heart arrow',
 ];
export const BLIND_SHAPE_PACKS = { 'blind-shape-builder': Object.fromEntries(LEVELS.map(({id},idx)=>[id,{
  prompts: Array.from({length:5},(_,card)=>{
    const keys=shapeLists[(idx+card)%shapeLists.length].split(' ');
    return makeLocalized(langs.map((lang,k)=>({text:[
      ['SEVEN SHAPES TO DESCRIBE','ZEVEN VORMEN OM TE BESCHRIJVEN','SYV FORMER DER SKAL BESKRIVES'][k],
      ...keys.map((key,n)=>`${n+1}. ${shapes[key][k]}`)
    ].join('\n')})),{shapeCount:7});
  })
}]))};

export const THREE_NEW_GAME_PACKS = { ...YES_NO_PACKS, ...ODD_CLUE_PACKS, ...BLIND_SHAPE_PACKS };
