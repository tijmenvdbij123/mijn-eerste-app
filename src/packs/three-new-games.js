// V4.19 expanded: original EN/NL/DA challenge cards, indexed identically on
// all devices. Each card is an immutable, language-aware master prompt.
import { LEVELS } from '../levels.js';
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
    return makeLocalized([
      {text:`SECRET THING\n${en}`},
      {text:`GEHEIM VOORWERP OF BEGRIP\n${nl}`},
      {text:`HEMMELIG TING ELLER BEGREB\n${da}`},
    ], {secretForQuestioner:true});
  })
}])) };

// Four members of the same clear category + one unrelated entry. Entries are
// manually translated rather than machine-translated, so the odd item stays
// unambiguous in every language. Each block represents one tier's vocabulary.
const oddRows = [
 [
  `cat,dog,cow,horse,spoon|kat,hond,koe,paard,lepel|kat,hund,ko,hest,ske`,
  `red,blue,green,yellow,chair|rood,blauw,groen,geel,stoel|rød,blå,grøn,gul,stol`,
  `apple,banana,orange,pear,sock|appel,banaan,sinaasappel,peer,sok|æble,banan,appelsin,pære,sok`,
  `car,bus,train,bicycle,carrot|auto,bus,trein,fiets,wortel|bil,bus,tog,cykel,gulerod`,
  `shirt,coat,hat,glove,fish|shirt,jas,hoed,handschoen,vis|trøje,frakke,hat,handske,fisk`,
  `milk,water,juice,tea,shoe|melk,water,sap,thee,schoen|mælk,vand,saft,te,sko`,
  `table,chair,sofa,bed,butterfly|tafel,stoel,bank,bed,vlinder|bord,stol,sofa,seng,sommerfugl`,
  `football,tennis,basketball,swimming,banana|voetbal,tennis,basketbal,zwemmen,banaan|fodbold,tennis,basketball,svømning,banan`,
 ],
 [
  `Monday,Tuesday,Wednesday,Thursday,pencil|maandag,dinsdag,woensdag,donderdag,potlood|mandag,tirsdag,onsdag,torsdag,blyant`,
  `January,March,June,October,window|januari,maart,juni,oktober,raam|januar,marts,juni,oktober,vindue`,
  `circle,square,triangle,rectangle,rabbit|cirkel,vierkant,driehoek,rechthoek,konijn|cirkel,kvadrat,trekant,rektangel,kanin`,
  `lion,tiger,leopard,cheetah,cup|leeuw,tijger,luipaard,jachtluipaard,kopje|løve,tiger,leopard,gepard,kop`,
  `fork,knife,spoon,plate,cloud|vork,mes,lepel,bord,wolk|gaffel,kniv,ske,tallerken,sky`,
  `guitar,piano,violin,drum,banana|gitaar,piano,viool,trommel,banaan|guitar,klaver,violin,tromme,banan`,
  `rose,tulip,daisy,sunflower,car|roos,tulp,madeliefje,zonnebloem,auto|rose,tulipan,marguerit,solsikke,bil`,
  `sun,rain,snow,wind,book|zon,regen,sneeuw,wind,boek|sol,regn,sne,vind,bog`,
 ],
 [
  `Paris,Rome,Berlin,Madrid,elephant|Parijs,Rome,Berlijn,Madrid,olifant|Paris,Rom,Berlin,Madrid,elefant`,
  `Brazil,Canada,India,Japan,spoon|Brazilië,Canada,India,Japan,lepel|Brasilien,Canada,Indien,Japan,ske`,
  `Mercury,Venus,Earth,Mars,river|Mercurius,Venus,Aarde,Mars,rivier|Merkur,Venus,Jorden,Mars,flod`,
  `oxygen,hydrogen,carbon,helium,giraffe|zuurstof,waterstof,koolstof,helium,giraf|ilt,brint,kulstof,helium,giraf`,
  `oak,pine,birch,maple,pizza|eik,den,berk,esdoorn,pizza|eg,fyr,birk,ahorn,pizza`,
  `Atlantic,Pacific,Indian,Arctic,bicycle|Atlantische Oceaan,Grote Oceaan,Indische Oceaan,Noordelijke IJszee,fiets|Atlanterhavet,Stillehavet,Det Indiske Ocean,Ishavet,cykel`,
  `violin,flute,trumpet,clarinet,carrot|viool,fluit,trompet,klarinet,wortel|violin,fløjte,trompet,klarinet,gulerod`,
  `copper,iron,gold,silver,bread|koper,ijzer,goud,zilver,brood|kobber,jern,guld,sølv,brød`,
 ],
 [
  `triangle,hexagon,pentagon,octagon,lighthouse|driehoek,zeshoek,vijfhoek,achthoek,vuurtoren|trekant,sekskant,femkant,ottekant,fyrtårn`,
  `evaporation,condensation,freezing,melting,football|verdamping,condensatie,bevriezing,smelten,voetbal|fordampning,kondensation,frysning,smeltning,fodbold`,
  `Rome,Florence,Venice,Naples,tiger|Rome,Florence,Venetië,Napels,tijger|Rom,Firenze,Venedig,Napoli,tiger`,
  `brass,copper,bronze,steel,strawberry|messing,koper,brons,staal,aardbei|messing,kobber,bronze,stål,jordbær`,
  `saxophone,clarinet,oboe,bassoon,mountain|saxofoon,klarinet,hobo,fagot,berg|saxofon,klarinet,obo,fagot,bjerg`,
  `novel,poem,short story,play,volcano|roman,gedicht,kort verhaal,toneelstuk,vulkaan|roman,digt,novelle,skuespil,vulkan`,
  `heart,lungs,liver,kidneys,rocket|hart,longen,lever,nieren,raket|hjerte,lunger,lever,nyrer,raket`,
  `eagle,owl,parrot,penguin,train|adelaar,uil,papegaai,pinguïn,trein|ørn,ugle,papegøje,pingvin,tog`,
 ],
 [
  `Shakespeare,Dickens,Austen,Orwell,Saturn|Shakespeare,Dickens,Austen,Orwell,Saturn|Shakespeare,Dickens,Austen,Orwell,Saturn`,
  `Saturn,Neptune,Uranus,Jupiter,forest|Saturnus,Neptunus,Uranus,Jupiter,bos|Saturn,Neptun,Uranus,Jupiter,skov`,
  `photosynthesis,respiration,digestion,fermentation,cello|fotosynthese,ademhaling,spijsvertering,fermentatie,cello|fotosyntese,åndedræt,fordøjelse,gæring,cello`,
  `square,cube,sphere,cylinder,astronaut|vierkant,kubus,bol,cilinder,astronaut|kvadrat,terning,kugle,cylinder,astronaut`,
  `Amsterdam,Rotterdam,Utrecht,Groningen,piano|Amsterdam,Rotterdam,Utrecht,Groningen,piano|Amsterdam,Rotterdam,Utrecht,Groningen,klaver`,
  `Copenhagen,Aarhus,Odense,Aalborg,whale|Kopenhagen,Aarhus,Odense,Aalborg,walvis|København,Aarhus,Odense,Aalborg,hval`,
  `hydrogen,helium,neon,argon,bicycle|waterstof,helium,neon,argon,fiets|brint,helium,neon,argon,cykel`,
  `tornado,hurricane,blizzard,thunderstorm,pencil|tornado,orkaan,sneeuwstorm,onweer,potlood|tornado,orkan,snestorm,tordenvejr,blyant`,
 ],
 [
  `Newton,Einstein,Curie,Galileo,pineapple|Newton,Einstein,Curie,Galileo,ananas|Newton,Einstein,Curie,Galilei,ananas`,
  `democracy,monarchy,republic,dictatorship,umbrella|democratie,monarchie,republiek,dictatuur,paraplu|demokrati,monarki,republik,diktatur,paraply`,
  `mitochondria,nucleus,ribosome,chloroplast,trumpet|mitochondriën,celkern,ribosoom,chloroplast,trompet|mitokondrier,cellekerne,ribosom,kloroplast,trompet`,
  `Nile,Amazon,Danube,Rhine,microscope|Nijl,Amazone,Donau,Rijn,microscoop|Nilen,Amazonas,Donau,Rhinen,mikroskop`,
  `baroque,renaissance,impressionism,cubism,stethoscope|barok,renaissance,impressionisme,kubisme,stethoscoop|barok,renæssance,impressionisme,kubisme,stetoskop`,
  `Mars,Venus,Mercury,Neptune,Oak|Mars,Venus,Mercurius,Neptunus,eik|Mars,Venus,Merkur,Neptun,eg`,
  `pyramid,prism,cylinder,cone,butterfly|piramide,prisma,cilinder,kegel,vlinder|pyramide,prisme,cylinder,kegle,sommerfugl`,
  `DNA,RNA,protein,enzyme,bicycle|DNA,RNA,eiwit,enzym,fiets|DNA,RNA,protein,enzym,cykel`,
 ],
 [
  `Plato,Aristotle,Socrates,Descartes,hammer|Plato,Aristoteles,Socrates,Descartes,hamer|Platon,Aristoteles,Sokrates,Descartes,hammer`,
  `mitosis,meiosis,osmosis,diffusion,violin|mitose,meiose,osmose,diffusie,viool|mitose,meiose,osmose,diffusion,violin`,
  `quartz,feldspar,mica,calcite,guitar|kwarts,veldspaat,mica,calciet,gitaar|kvarts,feldspat,glimmer,calcit,guitar`,
  `Iceland,Norway,Sweden,Finland,telescope|IJsland,Noorwegen,Zweden,Finland,telescoop|Island,Norge,Sverige,Finland,teleskop`,
  `oxygen,nitrogen,hydrogen,argon,castle|zuurstof,stikstof,waterstof,argon,kasteel|ilt,kvælstof,brint,argon,slot`,
  `sonnet,haiku,ode,limerick,submarine|sonnet,haiku,ode,limerick,onderzeeër|sonet,haiku,ode,limerick,ubåd`,
  `Venus,Earth,Mars,Mercury,piano|Venus,Aarde,Mars,Mercurius,piano|Venus,Jorden,Mars,Merkur,klaver`,
  `theorem,lemma,proof,axiom,elephant|stelling,lemma,bewijs,axioma,olifant|sætning,lemma,bevis,aksiom,elefant`,
 ],
 [
  `helium,neon,argon,krypton,bicycle|helium,neon,argon,krypton,fiets|helium,neon,argon,krypton,cykel`,
  `isotope,proton,neutron,electron,waterfall|isotoop,proton,neutron,elektron,waterval|isotop,proton,neutron,elektron,vandfald`,
  `Homer,Virgil,Ovid,Dante,microwave|Homerus,Virgilius,Ovidius,Dante,magnetron|Homer,Vergil,Ovid,Dante,mikrobølgeovn`,
  `tundra,taiga,savanna,rainforest,keyboard|toendra,taiga,savanne,regenwoud,toetsenbord|tundra,taiga,savanne,regnskov,tastatur`,
  `neutrino,photon,electron,proton,cabbage|neutrino,foton,elektron,proton,kool|neutrino,foton,elektron,proton,kål`,
  `paleontology,archaeology,geology,astronomy,umbrella|paleontologie,archeologie,geologie,astronomie,paraplu|palæontologi,arkæologi,geologi,astronomi,paraply`,
  `cello,viola,violin,double bass,satellite|cello,altviool,viool,contrabas,satelliet|cello,bratsch,violin,kontrabas,satellit`,
  `Antarctica,Europe,Africa,Asia,thermometer|Antarctica,Europa,Afrika,Azië,thermometer|Antarktis,Europa,Afrika,Asien,termometer`,
 ]
];

function buildOddCard(groupIdx, cardIdx) {
  const count = groupIdx + 3;
  const rows = [...oddRows[Math.max(0,groupIdx-1)],...oddRows[groupIdx]];
  const out = Object.fromEntries(langs.map(lang=>[lang, {text:'',answer:''}]));
  for (let j=0; j<count; j++) {
    const row=rows[(cardIdx*3+j*5+groupIdx)%rows.length];
    const variants=row.split('|').map(v=>v.split(','));
    const pos=(cardIdx+j*2+groupIdx)%5;
    langs.forEach((lang,k)=>{
      const five=variants[k];
      if (five.length!==5) throw new Error('Odd Clue Out pack must contain exactly five entries');
      const odd=five.pop();five.splice(pos,0,odd);
      out[lang].text += `${j+1}. ${five.join(' · ')}${j<count-1?'\n':''}`;
      out[lang].answer += `${j+1}. ${odd}${j<count-1?'\n':''}`;
    });
  }
  const header={en:`FIND THE ODD WORD — ${count} SETS`,nl:`VIND HET AFWIJKENDE WOORD — ${count} REEKSEN`,da:`FIND ORDET DER IKKE PASSER — ${count} RÆKKER`};
  return makeLocalized(langs.map(lang=>({text:`${header[lang]}\n${out[lang].text}`,answer:out[lang].answer})),{setCount:count,requiredCorrect:count-1});
}
export const ODD_CLUE_PACKS = { 'odd-clue-out': Object.fromEntries(LEVELS.map(({id},i)=>[id,{
  prompts:Array.from({length:5},(_,card)=>buildOddCard(i,card)),
  description:`Find the unrelated word in each of ${i+3} sets of five words.`,
  win:`Find the odd word in at least ${i+2} of ${i+3} sets within 150 seconds.`,
}]))};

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
