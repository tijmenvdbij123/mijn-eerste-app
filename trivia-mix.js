import { topicCardDeck } from "./topic-card-decks.js";
import { NATIONAL } from "../i18n/sv-national.js";
import { NEW_FACTS, multilingualCard } from './trivia-v421.js';
import { TOPIC_QUESTIONS } from './topic-trivia.js';
import { TRIVIA_BANK } from './knowledge.js';
import { dutch } from '../i18n/nl.js';
import { danish } from '../i18n/da.js';
import { CLASSIC } from '../i18n/sv-classic.js';
import { SWEDISH_TOPICS } from '../i18n/sv-topics.js';
const levels=['beginner','novice','amateur','intermediate','competent','skilled','advanced','grandmaster'];
const cats=Object.keys(TOPIC_QUESTIONS);
const cache=new Map();
const langs=['en','nl','da','sv'];
function row(category,q,a,sv){return {category,languageVariants:{en:{text:q,answer:a},nl:{text:dutch(q),answer:dutch(a)},da:{text:danish(q),answer:danish(a)},sv:{text:sv?.[0]||CLASSIC[q]||q,answer:sv?.[1]||CLASSIC[a]||a}}};}
function classify(q){if(/\b(capital|continent|country|ocean|river|mountain|city|sea|island|border)\b/i.test(q))return 'geography';if(/\b(war|century|empire|president|king|queen|histor|ancient|revolution)\b/i.test(q))return 'history';if(/\b(sport|football|tennis|olympic|basketball|race|golf)\b/i.test(q))return 'sports';if(/\b(film|movie|actor|television|director)\b/i.test(q))return 'movies-tv';if(/\b(song|music|composer|instrument|band|album)\b/i.test(q))return 'music';if(/\b(book|novel|paint|poet|author|artist|wrote)\b/i.test(q))return 'arts-literature';if(/\b(planet|animal|chemical|gas|organ|element|metal|plant|physics|water|cell|species|energy)\b/i.test(q))return 'science-nature';if(/\b(festival|religion|language|tradition|food|dish)\b/i.test(q))return 'culture';return 'general';}
function topicRows(cat,level){return TOPIC_QUESTIONS[cat][level].map(p=>row(cat,p.text,p.answer,SWEDISH_TOPICS[cat][p.text]));}
function newRows(cat,level){const rank=[0,5,1,6,2,3,7,4][levels.indexOf(level)];return NEW_FACTS.filter(r=>r.category===cat&&r.rank===rank);}
export function extraTrivia(game,level,original,language){if(!game.startsWith("topic-trivia-")&&! ["team-trivia","quickfire-facts","trivia-board"].includes(game))return original;const key=[game,level,language,original.length].join('/');if(cache.has(key))return cache.get(key);let result=original;
 if(game.startsWith('topic-trivia-')) return topicCardDeck(game.slice(13), level, language);
 if(['team-trivia','quickfire-facts','trivia-board'].includes(game)){
 const effective=game==='quickfire-facts'?levels[Math.max(0,levels.indexOf(level)-1)]:level;
 const bank=TRIVIA_BANK[effective].map(f=>({...row(classify(f.question),f.question,f.answer),choices:f.choices,forceMultipleChoice:f.forceMultipleChoice}));
 const topics=cats.flatMap(cat=>[...newRows(cat,effective),...topicRows(cat,effective)]);
 const generalNew=newRows("general",effective);const pool=[...bank,...topics,...generalNew];
 const count=game==='team-trivia'?5:6;
 // Every original classic question anchors a card; rotate the other categories.
 const anchors=[...bank,...generalNew,...cats.flatMap(c=>newRows(c,effective))];
 result=anchors.map((anchor,i)=>{const selected=[anchor];const available=[...new Set(pool.map(r=>r.category))].filter(c=>c!==anchor.category);for(let j=0;j<count-1;j++){const cat=available[(i+j)%available.length];const candidates=pool.filter(r=>r.category===cat);selected.push(candidates[(i*7+j)%candidates.length]);}return mixedCard(selected,game,i,pool);});
 // Keep country-specific facts as anchors, with different-topic companions.
 for(const card of original.filter(p=>p.questionIds)){const variants=card.languageVariants;for(let i=0;i<card.questionIds.length;i++){const sv=NATIONAL[card.questionIds[i]];const q=card.text.split('\n')[i]?.replace(/^\d+\. /,'');const a=card.answer.split('\n')[i]?.replace(/^\d+\. /,'');if(!q||!a)continue;const anchor=row(classify(q),q,a,sv);for(const l of ['nl','da'])if(variants?.[l])anchor.languageVariants[l]={text:variants[l].text.split('\n')[i].replace(/^\d+\. /,''),answer:variants[l].answer.split('\n')[i].replace(/^\d+\. /,'')};const selected=[anchor];for(const cat of cats.filter(c=>c!==anchor.category).slice(0,count-1))selected.push(pool.filter(r=>r.category===cat)[i]);result.push({...mixedCard(selected,game,i,pool),regionalAnchorId:card.questionIds[i],danishExclusive:card.danishExclusive,dutchExclusive:card.dutchExclusive});}}
 }
 cache.set(key,result);return result;}

function mixedCard(rows,game,index,pool){const card=multilingualCard(rows);if(game!=="trivia-board"&&game!=="quickfire-facts")return card;
if(game!=="trivia-board"&&!rows.some(r=>r.forceMultipleChoice))return card;
for(const lang of langs){const v=card.languageVariants[lang];const qs=[],as=[];rows.forEach((r,i)=>{const a=r.languageVariants[lang].answer;const q=r.languageVariants[lang].text;if(!r.forceMultipleChoice&&(game!=="trivia-board"||index%3===2||index%3===1&&i%2===1)){qs.push(`${i+1}. ${q}`);as.push(`${i+1}. ${a}`);return;}const others=(r.choices||[]).filter(x=>x!==r.languageVariants.en.answer).map(x=>lang==="nl"?dutch(x):lang==="da"?danish(x):lang==="sv"?(CLASSIC[x]||x):x).filter(x=>x!==a).slice(0,3);if(others.length<3){qs.push(`${i+1}. ${q}`);as.push(`${i+1}. ${a}`);return;}const choices=[a,...others];const shift=(index+i)%4;const rotated=choices.slice(shift).concat(choices.slice(0,shift));qs.push(`${i+1}. ${q}\n   ${rotated.map((x,j)=>`${"ABCD"[j]}) ${x}`).join("  ")}`);as.push(`${i+1}. ${"ABCD"[rotated.indexOf(a)]}) ${a}`);});v.text=qs.join("\n");v.answer=as.join("\n");}return {...card,...card.languageVariants.en};}
