export const SWEDISH_EXAMPLES = {
  "rebus": {
    "title": "Rebus – det hemliga ordet",
    "intro": "Besvara frågorna och ta en bokstav ur varje svar. Räkna bara bokstäver.",
    "task": "1. Vad faller från himlen på vintern i vita flingor? Ta bokstav 1.\n2. Vilket djur säger mu? Ta bokstav 2.\n3. Hos vilket stort kattdjur har hanen en man runt huvudet? Ta bokstav 1.",
    "answer": "SNÖ → S\nKO → O\nLEJON → L\nHemligt ord – SOL",
    "why": "Läs bokstäverna uppifrån och ner. Bara den första slutgissningen räknas. Gissar ni fel vinner motståndaren direkt."
  },
  "riddle-round": {
    "title": "Gåtor",
    "intro": "Använd alla ledtrådar för att lista ut svaret.",
    "task": "Jag har tänder men kan inte tugga. Du använder mig för att reda ut håret. Vad är jag?",
    "answer": "En kam.",
    "why": "En kam har tänder som glider genom håret."
  },
  "last-letter-duel": {
    "title": "Sista bokstaven",
    "intro": "Nästa ord ska börja med sista bokstaven i ordet före.",
    "task": "Startordet är KATT. Vilka ord kan komma sedan?",
    "answer": "KATT → TAK → KO → OST",
    "why": "Katt slutar på T, tak slutar på K och ko slutar på O. Säg ett nytt ord inom fem sekunder."
  },
  "category-flood": {
    "title": "Kategorijakten",
    "intro": "Hitta olika svar i samma kategori. Upprepningar räknas bara en gång.",
    "task": "Kategori – djur",
    "answer": "katt, hund, ko, häst, gris, anka, får, get, räv, älg",
    "why": "Alla svar är olika djur. Om det finns ett exempel på kortet räknas det som ett svar."
  },
  "rhyme-rally": {
    "title": "Rimstafetten",
    "intro": "Säg nya ord som rimmar på startordet.",
    "task": "Vilka ord rimmar på HATT?",
    "answer": "Katt, skatt, natt och skratt.",
    "why": "Orden låter likadant på slutet. Inget ord får användas två gånger."
  },
  "shopping-basket": {
    "title": "Varukorgen",
    "intro": "Upprepa hela listan i rätt ordning och lägg till en ny vara varje gång.",
    "task": "Första varan är mjölk. Vad kan ni säga på de följande turerna?",
    "answer": "A – Jag gick och handlade och köpte mjölk.\nB – Jag gick och handlade och köpte mjölk och bröd.\nA – Jag gick och handlade och köpte mjölk, bröd och ost.",
    "why": "Börja inom fem sekunder. Den som glömmer något, byter ordning eller upprepar en vara förlorar."
  },
  "target-number": {
    "title": "Måltalet",
    "intro": "Använd alla fyra tal exakt en gång var och försök komma så nära måltalet som möjligt.",
    "task": "Måltal 14. Talen är 1, 2, 3 och 8.",
    "answer": "1 + 2 + 3 + 8 = 14",
    "why": "Varje tal används en gång. Resultatet blir exakt 14."
  },
  "missing-numbers": {
    "title": "Talen som saknas",
    "intro": "Hitta mönstret i talföljden. Ersätt frågetecknet med rätt tal.",
    "task": "2, 5, 8, 11, ?",
    "answer": "14",
    "why": "Talet ökar med 3 i varje steg. Lägg 3 till 11 för att få 14."
  },
  "alphabet-story": {
    "title": "Alfabetssagan",
    "intro": "Berätta en sammanhängande historia där varje ny mening börjar med nästa bokstav i alfabetet.",
    "task": "Temat är åska. Börja meningarna med A, B, C och D.",
    "answer": "Anna hörde åskan.\nBlixten lyste upp himlen.\nCykeln fick stå kvar ute.\nDå sprang Anna in.",
    "why": "Varje mening för berättelsen vidare och börjar med rätt bokstav."
  },
  "count-to-thirty": {
    "title": "Räkna till trettio",
    "intro": "Räkna från 1. Säg ett, två eller tre tal i följd var.",
    "task": "Den som säger {target} förlorar. Vad händer om A slutar på {previous}?",
    "answer": "B måste säga {target} och förlorar.",
    "why": "Man får varken hoppa över ett tal eller stå över sin tur."
  },
  "codebreaker": {
    "title": "Kodknäckaren",
    "intro": "Byt ut varje tal mot motsvarande bokstav i det svenska alfabetet. A är 1, Z är 26, Å är 27, Ä är 28 och Ö är 29.",
    "task": "K(1)TT eller 11-1-20-20\n2-27-20",
    "answer": "KATT och BÅT",
    "why": "11 är K, 1 är A och 20 är T. I det andra ordet står 2 för B och 27 för Å."
  },
  "word-length-staircase": {
    "title": "Ordtrappan",
    "intro": "Börja med tre bokstäver. Öka med en bokstav för varje tur upp till nio och börja sedan om på tre.",
    "task": "Vad kan komma efter SOL?",
    "answer": "SOL (3) → KATT (4) → HÄSTEN (6) blir fel.\nSOL (3) → KATT (4) → CYKEL (5) blir rätt.",
    "why": "Efter fyra bokstäver krävs fem. Namn är inte tillåtna. Varje spelare har fem sekunder på sig."
  },
  "no-e-parade": {
    "title": "Ord utan E",
    "intro": "Säg ett nytt ord utan bokstaven E när det är din tur.",
    "task": "Först säger någon KATT. Sedan säger nästa person HUND. Får du säga SOL, HÄSTEN eller KATT?",
    "answer": "✓ SOL är tillåtet.\n✕ HÄSTEN innehåller E.\n✕ KATT har redan sagts.",
    "why": "Varken E eller e får förekomma. Ett fel, en upprepning eller för lång betänketid bryter kedjan."
  },
  "guessing-the-word": {
    "title": "Förklara ordet",
    "intro": "Bara den som förklarar får se kortet. Först står svaret, sedan ordet som inte får användas.",
    "task": "1. Cykel – hjul\n2. Banan – gul\n3. Måne – natt\n4. Paris – Frankrike\n5. Piano – tangenter",
    "answer": "✓ Tillåtet – ”Du trampar på pedalerna för att ta dig fram.”\n✕ Förbjudet – ”Det är ett fordon med två hjul.” Du använde det förbjudna ordet ”hjul”.\nLagkamraterna får gissa ”cykel” högt.",
    "why": "Den som förklarar får varken säga ”cykel”, ”hjul” eller delar av orden. Även ”cykelväg” diskvalificerar laget. Starta timern innan ni öppnar spelkortet. Gissa rätt på minst {required} av 5 ord inom 150 sekunder."
  }
};
