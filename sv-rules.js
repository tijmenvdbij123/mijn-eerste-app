import { animalSoundRules } from "../packs/animal-sounds.js";
import { memoryRules } from "../packs/text-memory.js";
import { CARD_TEXT } from './sv-cards.js';
import { levelIndex } from '../levels.js';
import { guessingTarget } from '../packs/guessing-the-word.js';
import { noESettings } from '../packs/no-e-parade.js';

// The round carries the chosen mode and difficulty, including any manual override.
export function swedishRules(id, round, content) {
 if(id==="animal-sounds"){const [description,win]=animalSoundRules(round.difficulty,"sv",round.format==="single");return {description,win};}
 if(id==="text-memory"){const [description,win]=memoryRules(round.difficulty,"sv",round.format==="single");return {description,win};}
  const {difficulty, mode} = round;
  const i = levelIndex(difficulty);
  const single = round.format === 'single';
  const versus = mode === 'duel' || mode === 'battle';
  const group = mode === 'battle' || mode === 'coop';
  const active = group ? 'Det aktiva laget' : 'Den aktiva spelaren';
  const order = group ? 'Börja i det aktiva laget och gå medsols runt båda lagen.' : 'Den aktiva spelaren börjar. Turas sedan om.';
  const solo = mode === 'solo';
  const first = content.prompts[0];
  const rule = (description,win) => ({description,win});
  const more = (what='rätt') => `${active} behöver fler ${what} än motståndaren för att få poäng. Vid lika resultat blir det ingen poäng.`;
  const fails = `${active} får poäng om motståndaren gör det första misstaget eller inte svarar i tid.`;
  const need = (n,total) => `${active} behöver minst ${n} rätt av ${total} inom 150 sekunder.`;
  const timer = 'Starta timern på 150 sekunder innan ni visar kortet. ';
  const ready = 'Starta timern på 150 sekunder när ni är redo. ';
  const work = solo ? 'Lös uppgiften på egen hand. ' : 'Hjälps åt i laget. ';
  if (id.startsWith('topic-trivia-')) return rule(timer +
    (single ? 'Svara var för sig' : 'Svara lagvis') + ' på fem frågor i det valda ämnet. Skriv ner svaren utan att visa dem för motståndaren. Spelar ni på samma nivå får ni samma frågor. Annars får ni frågor på er egen nivå.', more());
  switch (id) {
    case 'category-flood': {
      const n = i < 2 ? 8 : 10;
      return single && versus
        ? rule(timer + 'Skriv var sin lista med så många olika svar som möjligt i samma kategori. Titta inte på varandras listor. Jämför när tiden är ute och stryk upprepningar och ogiltiga svar. Det finns inget minimikrav.', more('giltiga svar'))
        : rule(timer + work + `Nämn ${solo ? 'eller skriv ' : ''}${n} olika saker i kategorin. Låt någon som inte deltar kontrollera svaren.` +
          (i < 2 ? ' Exemplet på kortet räknas som ett svar.' : ''), `Ge ${n} olika giltiga svar inom 150 sekunder.`);
    }
    case 'last-letter-duel': return rule(`Utgå från ordet på kortet. ${order} Säg ett nytt ord som börjar på sista bokstaven i föregående ord. Ni har fem sekunder var. Inga upprepningar.`, fails);
    case 'rhyme-rally': return rule(`${order} Säg ett nytt ord som rimmar på ordet på kortet. Ni har fem sekunder var. Inga upprepningar. ` +
        (i < 4 ? 'Även halvrim går bra, till exempel sol och bok.' : 'Bara fullrim räknas, till exempel sol och stol.'), fails);
    case 'team-trivia': return rule(ready + (single ? 'Svara på egen hand. ' : 'Diskutera frågorna i laget. ') + 'Skriv ner ett svar på var och en av de fem frågorna. Kontrollera svaren mot facit efteråt.', need(single ? 3 : 4,5));
    case 'quickfire-facts': return rule(ready + (solo ? 'Svara på sex frågor utan hjälp.' : 'Svara på sex frågor var utan hjälp. Var och en får frågor på sin nivå.'),
        need(single ? 3 : 4,6) + (versus ? ' Dessutom krävs fler rätt än motståndaren.' : ''));
    case 'trivia-board': return rule(ready + (single ? 'Spelarna får var sitt kort' : 'Lagen får var sitt kort') +
        ' med sex frågor på sin nivå. Det kan vara flervalsfrågor, öppna frågor eller en blandning. Håll svaren hemliga och jämför dem när tiden är ute.', more());
    case 'sketch-guess': return rule(timer + 'Bara den som ritar får se de sex motiven. Rita ett i taget utan att prata eller skriva bokstäver eller ord. Resten av laget gissar.', `Gissa rätt på minst ${i < 4 ? 4 : 5} av 6 motiv inom 150 sekunder.`);
    case 'shape-copy': return rule(timer + 'Bara de två som tävlar får se beskrivningen. Rita var sin bild utan hjälp. Värden kan visa förlagan igen när tiden är ute. ' +
        (content.alwaysVisible || !Number.isInteger(content.previewSeconds) ? 'Kortet får ligga framme medan ni ritar.' : `Läs i ${content.previewSeconds} sekunder. När kortet döljs ritar ni ur minnet.`), more('rätt placerade detaljer'));
    case 'picture-race': return rule(timer + 'Alla i det aktiva laget ska bidra till en gemensam bild. Rita de sex detaljerna på kortet. Ett annat lag granskar bilden efteråt.', `Minst ${i < 4 ? 4 : 5} av 6 detaljer ska synas tydligt när de 150 sekunderna har gått.`);
    case 'shopping-basket': return rule('Börja med varan på kortet. Säg ”Jag gick och handlade och köpte …”, upprepa alla varor i rätt ordning och lägg till en ny. Turas om. Börja svara inom fem sekunder.', 'Den aktiva spelaren får poäng om motståndaren först glömmer en vara, ändrar ordningen eller upprepar en vara.');
    case 'digit-duel': return rule(`${solo ? 'Du har' : 'Båda spelarna har'} 20 sekunder på ${solo ? 'dig' : 'sig'} att memorera ${[3,4,5,6,7,8,10,12][i]} siffror. När raden döljs har ${solo ? 'du' : 'ni'} 30 sekunder att skriva den ur minnet.`,
        solo ? 'Alla siffror måste stå på rätt plats.' : more('siffror på rätt plats'));
    case 'word-recall-battle': return rule((single ? 'Båda spelarna får samma lista' : 'Varje lag får en lista') +
        ' med 16 ord. Memorera orden i 25 sekunder utan att skriva. När listan döljs har ni 90 sekunder på er att skriva ner så många ord som möjligt ur minnet.', more('unika ord från listan'));
    case 'missing-numbers': return rule(timer + work + 'Hitta mönstret i varje talföljd. Vilket tal ska stå där frågetecknet är?', need(6,8));
    case 'clock-duel': return rule(timer + 'Använd 24-timmarsformat. ' + (solo ? 'Lös de sex tidsuppgifterna på egen hand.' : 'Lös de sex tidsuppgifterna var för sig. Jämför svaren efteråt.'), solo ? 'Alla sex svar ska vara rätt inom 150 sekunder.' : more());
    case 'target-number': return rule('Starta timern på 90 sekunder innan ni visar kortet. Kom så nära måltalet som möjligt. Använd alla fyra tal exakt en gång var. Ni får använda +, −, ×, ÷ och parenteser.', `${active} får poäng om uträkningen följer reglerna och resultatet ligger närmare måltalet än motståndarens. Lika avstånd ger ingen poäng.`);
    case 'silent-charades': return rule(timer + 'En i laget tittar på kortet och visar de fem handlingarna en i taget med gester, utan att säga något. De andra gissar.', need(i < 3 ? 4 : 5,5));
    case 'reaction-rules': {
      const [,gap] = first.text.match(/EVERY (\d+)/) || [];
      const how = CARD_TEXT.reactions[first.text.split('\n')[1]];
      const tip = i === 0 && !single ? ' Lagkamraterna får hjälpa till genom att påminna om regeln.'
        : i === 1 ? ' Udda tal är 1, 3, 5, 7 och 9. Jämna tal är 2, 4, 6, 8 och 10.'
        : i === 3 ? ' Försvararen får inte säga till när regeln ändras.' : '';
      return rule(`Bara försvararen ser listan och läser upp ett tal var ${gap === '10' ? 'tionde' : gap === '5' ? 'femte' : 'tredje'} sekund. Den aktiva spelaren ska reagera direkt. ${how}${tip}`,
        'Den aktiva spelaren måste reagera rätt på varje tal. Försvararen bedömer rörelserna och behöver inte göra dem själv.');
    }
    case 'mime-relay': return rule(timer + 'En i laget ser kortet och mimar de tio ledtrådarna utan ljud. En annan gissar. En tredje lagkamrat får hjälpa till att gissa.', need([8,8,8,8,9,9,10,10][i],10));
    case 'alphabet-story': {
      const n = [0,4,4,6,6,10,20,26][i];
      const last = String.fromCharCode(64+n);
      return rule(timer + (single ? 'Den aktiva spelaren börjar. ' : '') +
        `Turas om att berätta en sammanhängande historia på temat. Börja första meningen med A, nästa med B och fortsätt i bokstavsordning till ${last}.`,
        single ? 'Fel begynnelsebokstav, en mening som inte hänger ihop med berättelsen eller en missad tur innebär förlust. Den aktiva spelaren får bara poäng om motståndaren gör fel först. Om båda klarar hela berättelsen blir det ingen poäng.' : `Berätta en sammanhängande historia i ${n} meningar från A till ${last} inom 150 sekunder.`);
    }
    case 'alliteration-duel': return rule(timer + `Skriv var för sig så många olika fraser som möjligt med exakt ${[2,2,2,2,2,3,3,4][i]} ord i varje. Alla ord ska börja på bokstaven på kortet. Fraserna måste vara begripliga. Exemplet på kortet räknas inte.`, more('giltiga fraser'));
    case 'headline-teams': return rule(timer + `${single ? 'Skriv var för sig' : 'Skriv lagvis'} en rolig rubrik på högst tio ord till var och en av de ${i < 3 ? 'fyra' : 'sex'} situationerna. Låt en neutral domare utse den bästa rubriken för varje situation. Finns ingen domare får ni avgöra det tillsammans. Om ni inte kan enas om en situation blir det oavgjort i just den situationen.`, more('vinnande rubriker'));
    case 'codebreaker': {
      const n = first.answer.split('\n').length;
      return rule(timer + work + 'Byt ut talen mot bokstäver. A är 1, Z är 26, Å är 27, Ä är 28 och Ö är 29.' + (i < 2 ? ' Låt bokstäverna som redan står där vara kvar.' : ''),
        single || i < 2 ? need(3,n) : `Knäck koden för ${n === 2 ? 'båda orden' : 'alla ' + n + ' orden'} inom 150 sekunder.`);
    }
    case 'count-to-thirty': {
      const n = i < 3 ? 20 : 30;
      return rule(`Den aktiva spelaren börjar på 1. Säg ett, två eller tre tal i följd var. Den som säger ${n} förlorar.`, `Den aktiva spelaren får poäng om motståndaren tvingas säga ${n}.`);
    }
    case 'rps-council': return rule((single ? 'Visa era tecken samtidigt.' : 'Välj ett tecken tillsammans i laget. En spelare från varje lag visar tecknet samtidigt som motståndaren.') +
      ' Sten slår sax, sax slår påse och påse slår sten. Vid lika gör ni om kastet.', `${active} måste vinna tre kast först. Oavgjorda kast räknas inte.`);
    case 'staring-contest': return rule('Titta varandra i ögonen utan att blinka. Be någon utomstående döma om det går. Spela om vid tveksamheter.', 'Den aktiva spelaren får poäng om motståndaren blinkar först.');
    case 'make-laugh': return rule('Försök få motståndaren att skratta med miner, roliga röster, skämt eller skådespel. Undvik kroppskontakt och farliga upptåg.', 'Den aktiva spelaren får poäng om motståndaren skrattar inom 60 sekunder.');
    case 'rebus': return rule(timer + 'Båda sidor ser samma frågor. Plocka ut den angivna bokstaven ur varje svar för att bilda det hemliga ordet. Bara den första slutgissningen räknas.',
      `${active} får poäng genom att gissa rätt först eller om motståndaren gissar fel först. Ingen gissning inom 150 sekunder ger ingen poäng.`);
    case 'arm-wrestling': return rule('Bryt bara arm om båda vill. Sitt vid ett stadigt bord med stöd för armbågarna. Börja samtidigt och undvik att vrida armen. Avbryt genast om någon får ont eller vill sluta.', 'Den aktiva spelaren får poäng om hen vinner armbrytningen.');
    case 'dance-competition': return rule('Sök upp låten på kortet i en musiktjänst. Starta timern och dansa till låtens första 60 sekunder. Avbryt om någon känner sig otrygg. ' + (single ? 'En spelare som inte dansar utser vinnaren.' : 'Ett lag som inte deltar utser vinnaren. Om bara två lag är med avgör de som inte dansar gemensamt vem som vinner.'), 'Den aktiva spelaren får poäng om hen vinner. Oavgjort ger ingen poäng.');
    case 'riddle-round': {
      const n = first.answer.split('\n').length;
      return rule(timer + work + 'Lös gåtorna. Låt någon annan kontrollera svaren efteråt.',need(n-1,n));
    }
    case 'no-e-parade': {
      const {seconds,target} = noESettings(difficulty);
      return rule((solo ? 'Spela på egen hand.' : mode === 'coop' ? 'Turas om i laget.' : mode === 'battle' ? 'Spela två mot två. Lagen turas om och de två i varje lag svarar varannan gång.' : 'Turas om, en mot en.') +
        ` Säg ett nytt ord utan bokstaven E varje gång. Inga upprepningar. Räkna ${seconds} sekunder per ord.`,
        versus ? fails : `Säg ${target} olika giltiga ord i följd utan misstag.`);
    }
    case 'paper-plane-flight': return rule('Starta timern. Alla som deltar viker var sitt pappersflygplan på 150 sekunder. Kasta sedan från samma linje och jämför hur långt planen flyger.',
      (single ? 'Den aktiva spelarens plan' : 'Ett av det aktiva lagets plan') + ' måste flyga längst. Oavgjort ger ingen poäng.');
    case 'word-length-staircase': return rule((group ? 'Spela två mot två. Lagen turas om och de två i varje lag svarar varannan gång. Det aktiva laget' : 'Den aktiva spelaren') +
      ' börjar med ett ord på tre bokstäver. Turas om och öka längden med en bokstav i taget upp till nio. Börja sedan om på tre. Inga namn. Fem sekunder per ord.', fails);
    case 'guessing-the-word': return rule(timer + 'Bara den som förklarar får se kortet. Beskriv ett ord eller namn i taget. Vid varje svar står ett förbjudet ord. Lagkamraterna får gissa högt och säga själva svaret.',
      `Gissa rätt på minst ${guessingTarget(difficulty)} av 5 ord inom 150 sekunder. Om den som förklarar säger svaret, det förbjudna ordet eller delar av något av orden diskvalificeras laget direkt och får ingen poäng.`);
    case 'guess-with-yes-no': return rule(timer + 'Bara en i laget får se vad som står på kortet. De andra ställer frågor och försöker gissa vad det är. Den som ser kortet får bara svara ja eller nej.', 'Laget får poäng om någon av dem som gissar kommer på rätt svar inom 150 sekunder.');
    case 'odd-clue-out': return rule(timer + work + 'I varje grupp hör fyra ord ihop. Vilket av de fem orden ska bort?', `Hitta rätt ord i minst ${first.requiredCorrect} av ${first.setCount} grupper inom 150 sekunder.`);
    case 'blind-shape-builder': return rule(timer + 'En i laget läser listan med sju former och beskriver dem utan att röra pennan eller pappret. En lagkamrat ritar på papper och blundar hela tiden. Öppna ögonen först när tiden är ute.', 'Minst fem av de sju formerna ska gå att känna igen efter 150 sekunder.');
    case 'dictionary-definitions': {
      const who = versus ? (single ? 'Spela en mot en. ' : 'Spela två mot två. En eventuell tredje lagkamrat står över. ') : work;
      const task = versus ? 'Använd definitionerna för att lista ut fem ord utan att visa svaren för motståndaren. ' : 'Lista ut fem ord med hjälp av ordboksdefinitionerna. ';
      const early = versus ? 'När båda sidor är klara kan ni visa facit även om det är tid kvar.' : solo ? 'Klar i förtid? Du kan visa facit innan tiden är ute.' : 'Klara i förtid? Ni kan visa facit innan tiden är ute.';
      return rule(timer + who + task + early, versus ? more('rätt') : need(solo ? 3 : 4,5));
    }
    default: throw new Error('Missing Swedish rules for ' + id);
  }
}
