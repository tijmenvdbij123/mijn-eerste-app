import en from './text-memory/en.js';
import nl from './text-memory/nl.js';
import da from './text-memory/da.js';
import sv from './text-memory/sv.js';
const levels=['beginner','novice','amateur','intermediate','competent','skilled','advanced','grandmaster'];
const rank=level=>Math.max(0,levels.indexOf(level));
export const memorySeconds=level=>60+10*rank(level);
export const memoryQuestionCount=level=>rank(level)<2?3:rank(level)<4?4:5;
export const memoryTarget=level=>memoryQuestionCount(level)-1;
export const MEMORY_REVISION=430;
const banks=Object.fromEntries(Object.entries({en,nl,da,sv}).map(([language,raw])=>[language,raw.trim().split('\n').map((line,index)=>{
 const [style,text,...questions]=line.split('|');
 const qa=questions.map(pair=>pair.split('~'));
 const level=levels[Math.floor(index/5)];
 if(!level||!['normal','goofy'].includes(style)||qa.length!==memoryQuestionCount(level)||qa.some(pair=>pair.length!==2||pair.some(s=>!s.trim()))||text.trim().split(/\s+/u).length>50+20*rank(level)) throw new Error(`Invalid text-memory story: ${language}/${index}`);
 return {style,text,questions:qa.map(([q],i)=>`${i+1}. ${q}`).join('\n'),answer:qa.map(([,a],i)=>`${i+1}. ${a}`).join('\n')};
})]));
if(Object.values(banks).some(rows=>rows.length!==40)) throw new Error('Text Memory needs five stories at each of eight levels.');
export const TEXT_MEMORY_PACKS=Object.fromEntries(levels.map((level,levelIndex)=>{
 const cards=Array.from({length:5},(_,i)=>{
  const index=levelIndex*5+i, style=banks.en[index].style;
  const languageVariants=Object.fromEntries(Object.entries(banks).map(([lang,rows])=>{
   if(rows[index].style!==style) throw new Error('Text Memory translations have different story order.');
   const {style:_,...card}=rows[index];return [lang,card];
  }));
  return {id:`memory-${level}-${i+1}`,style,...languageVariants.en,languageVariants,localizedCard:true,questionCount:memoryQuestionCount(level),requiredCorrect:memoryTarget(level)};
 });
 return [level,{stylePrompts:Object.fromEntries(['normal','goofy'].map(style=>[style,cards.filter(card=>card.style===style)]))}];
}));
export function memoryRules(level,lang='en',solo=false){const n=memorySeconds(level),t=memoryTarget(level),q=memoryQuestionCount(level);return ({
 en:[`Choose a funny or normal story. Read for ${n} seconds ${solo?'alone':'together'}. When the text disappears, answer ${q} questions from memory. Do not copy the story or take notes.`,`Answer at least ${t} of ${q} correctly to earn a point. One wrong answer is allowed.`],
 nl:[`Kies een grappig of gewoon verhaal. Lees ${n} seconden ${solo?'zelfstandig':'samen'}. Beantwoord na het verdwijnen van de tekst ${q} vragen uit je geheugen. Schrijf de tekst niet over en maak geen aantekeningen.`,`Beantwoord minstens ${t} van de ${q} vragen goed voor een punt. Je mag één fout maken.`],
 da:[`Vælg en sjov eller almindelig historie. Læs i ${n} sekunder ${solo?'alene':'sammen'}. Besvar ${q} spørgsmål fra hukommelsen, når teksten forsvinder. Skriv ikke teksten af, og tag ikke noter.`,`Svar rigtigt på mindst ${t} af ${q} spørgsmål for at få et point. Du må have én fejl.`],
 sv:[`Välj en rolig eller vanlig berättelse. Läs i ${n} sekunder ${solo?'på egen hand':'tillsammans'}. Svara på ${q} frågor ur minnet när texten försvinner. Skriv inte av texten och gör inga anteckningar.`,`Svara rätt på minst ${t} av ${q} frågor för att få en poäng. Du får ha ett fel.`]
})[lang]||memoryRules(level,'en',solo);}

const exampleData={
 en:['Text Memory','Mila visited the library on Friday. She brought a green bag and borrowed a book about foxes. At four, she went home by bus.','Which day?~Friday.','What colour was the bag?~Green.','What was the book about?~Foxes.','What time did she leave?~Four.','How did she travel home?~By bus.'],
 nl:['Tekstgeheugen','Mila ging vrijdag naar de bibliotheek. Ze had een groene tas en leende een boek over vossen. Om vier uur ging ze met de bus naar huis.','Welke dag?~Vrijdag.','Welke kleur had de tas?~Groen.','Waar ging het boek over?~Vossen.','Hoe laat vertrok ze?~Vier uur.','Hoe ging ze naar huis?~Met de bus.'],
 da:['Teksthukommelse','Mila besøgte biblioteket fredag. Hun havde en grøn taske og lånte en bog om ræve. Klokken fire tog hun bussen hjem.','Hvilken dag?~Fredag.','Hvilken farve havde tasken?~Grøn.','Hvad handlede bogen om?~Ræve.','Hvornår gik hun?~Klokken fire.','Hvordan kom hun hjem?~Med bus.'],
 sv:['Textminne','Mila besökte biblioteket på fredagen. Hon hade en grön väska och lånade en bok om rävar. Klockan fyra tog hon bussen hem.','Vilken dag?~Fredag.','Vilken färg hade väskan?~Grön.','Vad handlade boken om?~Rävar.','När gick hon?~Klockan fyra.','Hur åkte hon hem?~Med buss.']
};
export function memoryExample(level='beginner',language='en'){
 const lang=exampleData[language]?language:'en', [title,text,...qa]=exampleData[lang],n=memoryQuestionCount(level),target=memoryTarget(level);
 const intro={en:'Practise with this short story. Read it, cover it, then answer the questions below.',nl:'Oefen met dit korte verhaal. Lees het, dek het af en beantwoord de vragen hieronder.',da:'Øv med denne korte historie. Læs den, dæk den til, og besvar spørgsmålene nedenfor.',sv:'Öva med den här korta berättelsen. Läs den, täck över den och besvara frågorna nedan.'}[lang];
 const why={en:`In the real round the story disappears after ${memorySeconds(level)} seconds. ${target} of ${n} correct is enough: one wrong answer is allowed. Check only after giving all your answers.`,nl:`In de echte ronde verdwijnt het verhaal na ${memorySeconds(level)} seconden. ${target} van de ${n} goed is voldoende: één fout mag. Controleer pas nadat je alle antwoorden hebt gegeven.`,da:`I den rigtige runde forsvinder historien efter ${memorySeconds(level)} sekunder. ${target} af ${n} rigtige er nok: én fejl er tilladt. Kontroller først, når alle svar er givet.`,sv:`I den riktiga omgången försvinner berättelsen efter ${memorySeconds(level)} sekunder. ${target} av ${n} rätt räcker: ett fel är tillåtet. Kontrollera först när alla svar har lämnats.`}[lang];
 return {title,intro,task:text+'\n\n'+qa.slice(0,n).map((pair,i)=>`${i+1}. ${pair.split('~')[0]}`).join('\n'),answer:qa.slice(0,n).map((pair,i)=>`${i+1}. ${pair.split('~')[1]}`).join('\n'),why};
}
