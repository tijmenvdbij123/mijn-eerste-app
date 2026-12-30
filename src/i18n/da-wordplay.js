import { WORD_DUEL_IDS, wordDuelContent } from "../packs/word-duels.js";
/** Danish-language starting words and alliteration examples, so word games remain playable in Danish. */
const ALLIT={
 B:['Blå blomster','Blå blomster blomstrer','Blå blomster blomstrer bedst'],
 S:['Små snegle','Små snegle smiler','Små søde snegle smiler'],
 C:['Cool cirkus','Cool cirkusklovne cykler','Cool cirkusklovne cykler cirkler'],
 F:['Flotte frøer','Flotte frøer fniser','Fire flotte frøer fniser'],
 P:['Pæne piger','Pæne piger peger','Pæne piger peger præcist'],
 T:['Tamme tigre','Tamme tigre tripper','Tre tamme tigre tripper'],
 M:['Mange mus','Mange mus mødes','Muntere mange mus mødes'],
 R:['Røde roser','Røde ræve ruller','Rask røde ræve ruller'],
 D:['Dygtige dansere','Dygtige dansere danser','Dygtige danske dansere danser'],
 L:['Lille løve','Lille løve leger','Lille legende løve leger'],
 W:['Weekendens vind','Weekendens vind vinder','Weekendens vilde vind vinder']
};
export function danishWordplayPrompts(game,round,content){
 const {id}=game;
 if (WORD_DUEL_IDS.has(id)) return wordDuelContent(game, round, "da");
 if(id==='alliteration-duel')return {...content,prompts:content.prompts.map(p=>{const match=p.text.match(/YOUR LETTER: ([A-Z])[\s\S]*?Write (\d+)-word/i);if(!match)return p;const letter=match[1],words=Number(match[2]);const example=ALLIT[letter]?.[Math.min(2,Math.max(0,words-2))]||['Små snegle','Små snegle smiler','Små søde snegle smiler'][Math.min(2,Math.max(0,words-2))];return {...p,text:`DIT BOGSTAV: ${letter}\nSkriv udtryk på ${words} ord. Alle ord begynder med ${letter}.\nEKSEMPEL: ${example}.`};})};
 return content;
}
