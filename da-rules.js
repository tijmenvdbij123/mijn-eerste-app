import { animalSoundRules } from "../packs/animal-sounds.js";
import { memoryRules } from "../packs/text-memory.js";
import { guessingTarget } from '../packs/guessing-the-word.js';
import { noESettings } from "../packs/no-e-parade.js";
/** Danish game rules for every game, without modifying the English gameplay data. */
const LEVELS=['beginner','novice','amateur','intermediate','competent','skilled','advanced','grandmaster'];
const DIGITS=[3,4,5,6,7,8,10,12];
export function danishGameRules(game, round, content){
 if(game.id==="animal-sounds"){const [description,win]=animalSoundRules(round.difficulty,"da",round.format==="single");return {...content,description,win};}
 if(game.id==="text-memory"){const [description,win]=memoryRules(round.difficulty,"da",round.format==="single");return {...content,description,win};}
 const i=Math.max(0,LEVELS.indexOf(round.difficulty)), solo=round.format==='single', duel=['duel','battle'].includes(round.mode);
 const active=solo?'Den aktive spiller':'Det aktive hold', count=i<2?8:10;
 const words=(content.prompts?.[0]?.answer||'').split('\n').filter(x=>/^\d+\./.test(x)).length;
 let description='',win='';
 switch(game.id){
 case 'category-flood':
  if(solo&&duel){description='1 mod 1. Start de 150 sekunder, før I viser kortet. Begge skriver hver for sig så mange forskellige, korrekte svar som muligt i DEN SAMME kategori. Se ikke på hinandens papir. Sammenlign svarene bagefter.';win='Den aktive spiller får kun point, hvis vedkommende har flere forskellige korrekte svar end modstanderen. Uafgjort giver intet point.';}
  else if(solo){description=`Soloudfordring. Start de 150 sekunder, før du viser kortet. Nævn eller skriv ${count} forskellige korrekte svar i kategorien uden hjælp. En anden spiller kontrollerer svarene.`;win=`Den aktive spiller får ét point med ${count} korrekte, forskellige svar inden for 150 sekunder.`;}
  else {description=`Start de 150 sekunder, før I viser kortet. Find sammen ${count} forskellige svar i kategorien. En spiller fra et andet hold kontrollerer og fjerner gentagelser.`;win=`Det aktive hold får ét point med ${count} forskellige korrekte svar inden for 150 sekunder.`;} break;
 case 'no-e-parade': {
   const {target,seconds}=noESettings(round.difficulty);
   if(round.mode==='coop'){
     description=`Sig på skift et NYT ord uden bogstavet E. Lav en fejlfri kæde på ${target} forskellige ord. Tæl ${seconds} sekunder pr. tur.`;
     win=`Det aktive hold får ét point med ${target} gyldige, forskellige ord i træk. Én fejl bryder kæden.`;
   }else if(round.mode==='solo'){
     description=`Sig selv ${target} FORSKELLIGE ord uden E i træk. Tæl ${seconds} sekunder pr. ord. Ingen fejl.`;
     win=`${solo?'Den aktive spiller':'Det aktive hold'} får et point ved at sige ${target} gyldige ord i træk uden fejl.`;
   }else if(round.mode==='duel'){
     description=`1 mod 1: Sig på skift et NYT ord uden E. Tæl ${seconds} sekunder pr. tur. Gentagelse, et E eller intet ord i tide betyder nederlag.`;
     win=`${active} får kun point, hvis modstanderen begår den første fejl.`;
   }else{
     description=`2 mod 2: Skift mellem holdene, så alle fire spillere kommer på tur. Sig et NYT ord uden E. Tæl ${seconds} sekunder pr. tur. Det første hold, som fejler, taber.`;
     win='Det aktive hold får kun point, hvis modstanderholdet fejler først.';
   }
   break;
 }
 case 'paper-plane-flight':
   description=solo
     ? '1 mod 1. Fold hver ét papirfly. Start timeren på 150 sekunder, og fold og flyv inden tiden udløber. Kast fra den samme startlinje, og sammenlign flyvelængden.'
     : 'Holdkamp. Alle spillere på begge hold folder hver ét papirfly. Start timeren på 150 sekunder, og fold og flyv inden tiden udløber. Kast fra den samme startlinje, og sammenlign flyvelængden.';
   win=solo
     ? 'Den aktive spiller får kun point, hvis vedkommendes fly kommer længst. Hvis modstanderen vinder, eller der er uafgjort, gives intet point.'
     : 'Det aktive hold får kun point, hvis det fly, der kommer længst, tilhører en af holdets spillere. Hvis modstanderholdet vinder, eller der er uafgjort, gives intet point.';
   break;
 case 'word-length-staircase':
  description = round.mode === 'battle'
    ? '2 mod 2. Det aktive hold begynder med et ord på 3 bogstaver. Skift mellem holdene, og lad begge deltagere på hvert hold svare på skift. Fortsæt med ord på 4, 5, 6, 7, 8 og 9 bogstaver. Start forfra på 3 efter 9. Ingen egennavne. Hver spiller har 5 sekunder pr. tur.'
    : '1 mod 1. Den aktive spiller begynder med et ord på 3 bogstaver. Sig på skift ord på 4, 5, 6, 7, 8 og 9 bogstaver. Start forfra på 3 efter 9. Ingen egennavne. I har 5 sekunder pr. tur.';
  win = `${active} får kun point, hvis modstanderen først siger et ord med det forkerte antal bogstaver, bruger et egennavn eller ikke svarer inden for 5 sekunder. Hvis den aktive side fejler først, gives intet point.`;
  break;
 case 'guess-with-yes-no':
   description='Start timeren på 150 sekunder, FØR det hemmelige kort vises. Én holdkammerat ser den hemmelige ting eller det hemmelige begreb. De andre stiller spørgsmål, som vedkommende KUN må besvare med JA eller NEJ. Ingen ekstra hints. Gætterne må ikke se kortet.';
   win='Det aktive hold får ét point, hvis de andre gætter den hemmelige ting eller det hemmelige begreb inden for 150 sekunder. Ingen modstander deltager.';
   break;
 case 'odd-clue-out': {
   const sets=i+3,correct=sets-1;
   description=solo?`Soloudfordring. Start timeren på 150 sekunder, FØR tekstkortet vises. Find det ene ord, der ikke passer sammen med de fire andre, i hver af de ${sets} rækker. Du må ikke få hjælp.`:`Start timeren på 150 sekunder, FØR tekstkortet vises. Find sammen det ene ord, der ikke passer sammen med de fire andre, i hver af de ${sets} rækker.`;
   win=`${active} får ét point med mindst ${correct} af ${sets} rækker rigtige inden for 150 sekunder. Der er ingen duel.`;
   break;
 }
 case 'blind-shape-builder':
   description='Start timeren på 150 sekunder, FØR tekstkortet vises. Én spiller læser syv former på skærmen og beskriver dem. En anden spiller tegner formerne på papir med LUKKEDE ØJNE. Tegneren holder øjnene lukkede, indtil tiden er gået. Den, der læser op, må ikke røre papiret.';
   win='Det aktive hold får ét point, hvis mindst fem af de syv tegnede former kan genkendes inden for 150 sekunder. Der deltager ikke noget modstanderhold.';
   break;
 case 'guessing-the-word': {
   const required = guessingTarget(round.difficulty);
   description='Start timeren på 150 sekunder, FØR I viser det hemmelige kort. Én spiller beskriver de fem ord eller navne ét ad gangen, mens holdkammeraterne gætter. Kun den, der forklarer, må se kortet. Ud for hvert svar står et forbudt ord. Den, der forklarer, må hverken sige svaret, det forbudte ord eller dele af dem. Gætterne må selvfølgelig sige deres gæt højt, også det rigtige svar.';
   win=`Gæt mindst ${required} af de 5 ord inden for 150 sekunder. Hvis den, der forklarer, siger svaret, det forbudte ord eller dele af dem, bliver holdet straks diskvalificeret og får ingen point.`;
   break;
 }
 case 'dictionary-definitions':
   if(solo && (round.mode==='duel')) {description='1 mod 1. Start timeren på 150 sekunder, før I åbner kortet. Begge spillere gætter hver for sig fem ord ud fra ordbogsdefinitioner. Afslut forsøget og vis svarene, hvis I er færdige før tid.';win='Den aktive spiller får kun point, hvis vedkommende har FLERE rigtige ord end modstanderen. Uafgjort giver intet point.';}
   else if(solo || round.mode==='solo') {description='Soloudfordring. Start timeren på 150 sekunder, før kortet åbnes. Gæt fem ord ud fra deres ordbogsdefinitioner uden hjælp. Du kan afslutte tidligere og vise svarene.';win='Den aktive spiller får point med mindst TRE af FEM ord rigtige.';}
   else if(round.mode==='battle') {description='Holdkamp 2 mod 2. To spillere fra hvert hold gætter fem ord ud fra ordbogsdefinitioner uafhængigt af modstanderne. Start de 150 sekunder, før I viser kortene. En eventuel tredje spiller på holdet deltager ikke. Afslut kun før tid, når begge hold er færdige.';win='Det aktive hold får kun point med FLERE rigtige svar end modstanderholdet. Uafgjort giver intet point.';}
   else {description='Samarbejde. Start timeren på 150 sekunder, før kortet åbnes. Gæt sammen de fem ord ud fra ordbogsdefinitionerne. I må afslutte før tid og vise svarene.';win='Det aktive hold får point med mindst FIRE af FEM rigtige ord.';}
   break;
 case 'last-letter-duel': description=solo||duel?'1 mod 1 uden hovedtimer. Begynd med ordet på kortet. Sig på skift et nyt ord, der starter med det foregående ords sidste bogstav. I har fem sekunder til hvert svar.':'Holdduel uden hovedtimer. Sid i en rundkreds med begge holds spillere. Begynd med ordet på kortet og gå på skift med uret. Hvert ord skal begynde med sidste bogstav i det forrige. Fem sekunder pr. person.';win=`${active} får kun point, hvis modstanderen først ikke kan finde et gyldigt ord, gentager et ord eller overskrider tiden.`;break;
 case 'rhyme-rally':description=solo?'1 mod 1 uden hovedtimer. Begynd med ordet på kortet. Den aktive spiller siger et ANDET ord, der rimer. Skift derefter til at sige nye rimord. Fem sekunder pr. svar; gentagelser er forbudt.':'Ingen hovedtimer. Den aktive side siger først et ANDET ord, der rimer på kortets ord. Fortsæt med uret gennem ALLE spillere på begge hold. Fem sekunder pr. svar.';description+=i<4?' Næsten-rim er også tilladt.':' Kun rigtige slutrim er tilladt.';win=`${active} scorer kun, hvis modstanderen først ikke kan rime, gentager et ord eller svarer for sent.`;break;
 case 'team-trivia':description=solo?'Svar selv på fem spørgsmål på dit niveau. Du må ikke få hjælp. Notér ét svar til hvert spørgsmål, og kontroller dem bagefter.':'Samarbejd om fem spørgsmål på holdets niveau. Diskutér svarene, og skriv ét svar pr. spørgsmål. Ingen modstander i denne runde.';win=solo?'Mindst 3 af 5 rigtige giver et point.':'Mindst 4 af 5 rigtige giver et point.';break;
 case 'quickfire-facts':description=solo?(duel?'1 mod 1. Begge spillere svarer hver for sig på seks hurtige spørgsmål på eget niveau.':'Soloudfordring. Den aktive spiller svarer alene på seks hurtige spørgsmål på sit niveau.'):'Én udvalgt spiller svarer på seks spørgsmål uden hjælp fra holdkammerater. Ved duel får hver spiller sine egne spørgsmål.';win=solo?(duel?'Mindst 3 af 6 rigtige OG flere rigtige end modstanderen. Uafgjort giver intet point.':'Mindst 3 af 6 rigtige giver et point.'):'Mindst 4 af 6 rigtige OG flere end modstanderen ved duel. Uafgjort giver intet point.';break;
 case 'trivia-board':description=solo?'1 mod 1. Besvar hver for sig seks spørgsmål på jeres egne niveauer. Der kan være multiple choice og åbne spørgsmål. Sammenlign svarene bagefter.':'Hold mod hold. Begge hold besvarer hver for sig seks spørgsmål på deres respektive niveauer. Skriv svarene ned, og sammenlign dem bagefter.';win=solo?'Mindst 3 af 6 rigtige OG flere end modstanderen giver et point. Uafgjort giver intet point.':'Mindst 4 af 6 rigtige OG flere end modstanderen giver et point. Uafgjort giver intet point.';break;
 case 'sketch-guess':description='Start de 150 sekunder, FØR det hemmelige kort vises. Én spiller tegner de angivne ting uden ord eller bogstaver. Holdkammeraterne gætter.';win='Holdet får et point, hvis mindst fire af de seks ting bliver gættet inden for 150 sekunder. Følg eventuelle højere krav på kortet.';break;
 case 'shape-copy':description=`Start de 150 sekunder, FØR I viser kortet. Kun de to valgte spillere må se forlægget; holdkammeraterne kigger væk. ${content.alwaysVisible?'På dette niveau må forlægget blive synligt under tegningen.':`Efter ${content.previewSeconds||15} sekunder skjules kortet automatisk. Tegn derefter efter hukommelsen.`} Hvis kortet blev åbnet ved en fejl, kan værten genstarte visningen efter bekræftelse.`;win='Den aktive spiller får kun point, hvis tegningen har flere korrekt placerede detaljer end modstanderens. Uafgjort giver intet point.';break;
 case 'picture-race':description='Start de 150 sekunder, før I viser kortet. Hele holdet tegner ÉT fælles billede, og alle skal bidrage. Ingen skal gætte; medtag så mange af de efterspurgte detaljer som muligt. Et andet hold bedømmer.';win='Holdet scorer, hvis nok af de krævede detaljer kan genkendes i den fælles tegning inden for 150 sekunder. Antallet står på kortet.';break;
 case 'shopping-basket':description='1 mod 1 uden hovedtimer. Begynd med varen på kortet. Sig på skift: »Jeg gik ud for at handle og købte ...« Gentag ALLE tidligere varer i den rigtige rækkefølge, og tilføj én ny. Fem sekunder til at begynde.';win='Den aktive spiller scorer kun, hvis modstanderen først glemmer en vare, ændrer rækkefølgen eller starter for sent.';break;
 case 'digit-duel':description=solo?`Hukommelsesleg i to faser: Se ${DIGITS[i]} cifre i 20 sekunder, og skriv derefter rækken ned fra hukommelsen på 30 sekunder. ${duel?'1 mod 1: Begge spillere ser DEN SAMME række og skriver hver for sig.':'Solo: Den aktive spiller er alene.'} Ved fejlstart kan forsøget genstartes med bekræftelse.`:`To udvalgte spillere ser ${DIGITS[i]} cifre i 20 sekunder. Derefter skjules kortet, og de får 30 sekunder til at skrive rækken ned fra hukommelsen. Ingen timer på 150 sekunder.`;win=solo?(duel?'Den aktive spiller scorer kun, hvis vedkommende husker flere cifre på de korrekte pladser end modstanderen.':'Den aktive spiller scorer kun, hvis hele talrækken er skrevet korrekt.'):'Den aktive side scorer, hvis den husker flere cifre på de rigtige pladser end modstanderen.';break;
 case 'word-recall-battle':description=solo?'1 mod 1. Begge spillere ser DEN SAMME liste med 16 ord i 25 sekunder. Derefter forsvinder ordene, og I har 90 sekunder til hver for sig at skrive flest mulige af de huskede ord. Sammenlign svarene bagefter.':'Tryk Start. Hvert hold ser sin hemmelige ordliste i 25 sekunder. Når ordene forsvinder, har I 90 sekunder til at skrive så mange huskede ord som muligt. Skriv ikke under visningen. Værten afslører listen efter tiden.';win=`${active} får kun point med flere forskellige korrekt huskede ord end modstanderen. Uafgjort giver intet point.`;break;
 case 'missing-numbers':description=solo?'Start de 150 sekunder, FØR kortet vises. Løs selv otte talrækker.':'Start FØRST de 150 sekunder, og vis SÅ kortet. Løs de otte talrækker sammen.';win='Point, når alle krævede tal er udfyldt korrekt inden tiden. Brug kortets krav.';break;
 case 'clock-duel':description=solo?'Soloudfordring. Start de 150 sekunder, FØR kortet vises. Løs klokkeopgaverne selv uden hjælp.':'Start de 150 sekunder, FØR I viser kortet. Løs klokkeopgaverne på eget niveau. En dommer kontrollerer svarene.';win=solo?'Den aktive spiller skal have alle seks svar rigtige inden tiden for at få et point.':'Følg kortets krav for at få et point.';break;
 case 'target-number':description='Start de 90 sekunder, FØR kortet vises. Brug tallene og de tilladte regnearter til at nå måltallet. I en duel arbejder begge sider hver for sig.';win=`${active} får kun point, hvis vedkommende finder en korrekt løsning før eller bedre end modstanderen. Ved uafgjort gives intet point.`;break;
 case 'silent-charades':description='Start de 150 sekunder, FØR kortet vises. Én spiller mimer opgaverne uden at tale eller lave lyde. Holdkammeraterne gætter.';win='Holdet får et point ved at gætte det krævede antal opgaver inden tiden.';break;
 case 'reaction-rules':description='Læs reglerne på kortet omhyggeligt. En oplæser læser tallene højt med det angivne interval. Reagér straks med den rigtige bevægelse. Husk selv, hvornår reglerne skifter. På Begynder-niveau må du få hjælp undervejs.';win='Den aktive spiller får kun point, hvis alle reaktioner er korrekte uden fejl.';break;
 case 'mime-relay':description='Start de 150 sekunder, FØR kortet vises. Holdmedlemmerne skiftes til at mime de hemmelige handlinger uden ord. De andre gætter.';win='Holdet får et point, når det krævede antal handlinger er gættet inden tiden.';break;
 case 'alphabet-story':description=`Start de 150 sekunder før kortet vises. Fortæl en historie på skift, hvor den næste sætning starter med det næste bogstav i alfabetet. I denne sværhedsgrad fortsætter I efter kortets angivne sidste bogstav.`;win=solo?'1 mod 1: Den, der først ikke kan fortsætte korrekt, taber. Hvis hele historien gennemføres, vinder forsvareren, så den aktive spiller får intet point.':'Det aktive hold får kun point, hvis modstanderen først laver en fejl. Ved gennemført historie vinder den forsvarende side.';break;
 case 'alliteration-duel':description='1 mod 1 uden hovedtimer. Brug begyndelsesbogstavet på kortet, og lav så mange nye ordforbindelser som muligt, hvor alle ordene begynder med samme bogstav. Sig dem på skift.';win='Den aktive spiller scorer kun ved at lave flere gyldige bogstavrim end modstanderen.';break;
 case 'headline-teams':description='Start de 150 sekunder, før kortet vises. Skriv kreative avisoverskrifter på højst ti ord til de givne situationer. Hvis der er en neutral tredje side, dømmer den; ellers bedømmer I sammen.';win='Den aktive side får kun point ved at vinde flere situationer end modstanderen. Uafgjort giver intet point.';break;
 case 'codebreaker':description=solo?`Soloudfordring. Start de 150 sekunder, før kortet vises. Afkod ${words} ord med bogstavkoden A=1 til Z=26.`:`Start de 150 sekunder, før kortet vises. Brug bogstavkoden A=1 til Z=26 til at løse ${words} ord.`;win=solo?`Den aktive spiller får et point med mindst 3 af ${words} ord rigtige inden tiden.`:i<=1?`Holdet skal have mindst 3 af ${words} ord rigtige.`:`Holdet skal afkode alle ${words} ord korrekt inden 150 sekunder.`;break;
 case 'count-to-thirty':description=`Ingen hovedtimer eller særskilt kort. Begynd på 1, og sig på skift ét, to eller tre tal i rækkefølge. Den, der siger ${i<=2?20:30}, taber.`;win=`Den aktive spiller får kun point, hvis modstanderen tvinges til at sige ${i<=2?20:30}.`;break;
 case 'rps-council':description='Sten, saks, papir: først til tre vundne, afgørende runder. Begge sider vælger hemmeligt et tegn og viser det samtidig. Sten slår saks; saks slår papir; papir slår sten. UAFGJORT tæller IKKE som en runde. Prøv samme runde igen. Ingen hovedtimer.';win='Den aktive side får kun point, hvis den som den første vinder tre afgørende runder. Uafgjorte kast tæller ikke.';break;
 case 'staring-contest':description='Altid 1 mod 1 uden timer. Kig hinanden i øjnene uden at blinke. Den, der blinker først, taber. Er der et neutralt tredje hold, er en af deres spillere dommer. Ellers bedømmer I retfærdigt sammen og tager omkamp ved tvivl.';win='Den aktive spiller får kun point, hvis modstanderen blinker først.';break;
 case 'make-laugh':description='1 mod 1. Få modstanderen til at grine inden for 60 sekunder. Sjove ansigter, tale, lyde og bevægelser er tilladt. Modstanderen forsøger at holde masken.';win='Den aktive spiller får kun point, hvis modstanderen griner inden for 60 sekunder.';break;
 case 'rebus': {const n=i<=1?3:i<=3?4:i<=5?5:i===6?6:7;description=`Rebus med ${n} quizspørgsmål. Start de 150 sekunder, før begge sider ser det SAMME kort. Svar på hvert spørgsmål, og tag det angivne bogstav fra hvert svar. Bogstaverne danner et hemmeligt ord. Hver side har kun ÉT endeligt gæt.`;win='Den, der først gætter det hemmelige ord korrekt, vinder. Et forkert første gæt giver straks modstanderen sejren. Kun den aktive side kan få et point på sin tur.';break;}
 case 'arm-wrestling':description='Altid 1 mod 1. Sæt jer ved et solidt bord, læg albuerne på bordet, og tag fat i hinandens hænder. Start samtidig, og pres forsigtigt modstanderens hånd ned. Stop straks, hvis noget gør ondt. Ingen timer.';win='Den aktive spiller får kun point ved at vinde armbrydningen.';break;
 case 'dance-competition':
   description=solo?'Altid 1 mod 1. Afspil det første minut af sangen på kortet via jeres egen streamingtjeneste. Begge spillere danser i 60 sekunder. En neutral tredje spiller bedømmer konkurrencen. Stop, hvis nogen føler sig utrygge.':'Altid 1 mod 1. Afspil det første minut af sangen på kortet via jeres egen streamingtjeneste. Begge udvalgte spillere danser i 60 sekunder. Et neutralt hold bedømmer konkurrencen, hvis der er et; ellers vælger de øvrige holdkammerater vinderen sammen og på fair vis. Stop, hvis nogen føler sig utrygge.';
   win='Kun den aktive spiller eller det aktive hold kan få ét point. Tab eller uafgjort giver intet point.';break;
 case 'riddle-round':{const [n,m]=[[0,0],[2,1],[3,2],[3,2],[3,2],[3,2],[4,3],[5,4]][i];description=`Start de 150 sekunder, FØR kortet vises. Løs ${n} gåder, hvoraf mindst ${m} skal være rigtige. En anden spiller kontrollerer svarene efter tiden.`;win=`${active} får point med mindst ${m} af ${n} gåder rigtige inden 150 sekunder.`;break;}
 default:if(game.id.startsWith('topic-trivia-')){description=solo?'1 mod 1. Begge spillere besvarer hver for sig fem spørgsmål om emnet på deres eget niveau. På samme niveau ser begge DET SAMME kort; forskellige niveauer får hver deres kort.':'Hold mod hold. Begge hold svarer hver for sig på fem spørgsmål om emnet. Ved samme niveau ser de DET SAMME kort, ellers får de niveau-tilpassede kort.';win='Den aktive side får kun point med FLERE rigtige svar end modstanderen. Uafgjort giver intet point.';}else return content;
 }
 return {...content,description,win};
}
