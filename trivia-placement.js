export const taylorQuestion = "What is the title of Taylor Swift's 2014 album named for her birth year?";
export const haitiQuestions = [
  "Which Caribbean revolution was Toussaint Louverture a leader of?",
  "In which year did Haiti declare independence?",
];

// The legacy second appearances were carried over from the preceding pool.
// Apply each move from its first appearance and cap at Grandmaster.
export function topicLevelOverride(text) {
  if (text === haitiQuestions[0]) return "advanced";
  if (text === haitiQuestions[1]) return "grandmaster";
  return null;
}

export function classicLevelOverride(text) {
  return text === taylorQuestion ? "competent" : topicLevelOverride(text);
}

// English decks use the international bank. These markers identify inherited
// questions that specifically require British geography, history or culture.
const ukSpecific = /\b(?:United Kingdom|Great Britain|Britain|British|England|Scotland|Scottish|Wales|Welsh|Northern Ireland|London|Wimbledon|Wembley|Buckingham|Westminster|Edinburgh|Cardiff|Thames|Stonehenge|Tudor|Magna Carta|Trafalgar|Victorian era|Glorious Revolution|HMS Beagle|Guy Fawkes|Elizabeth I|Henry VIII|Queen Victoria|King John|Winston Churchill|John Locke|Mayflower|Highland dress|Baker Street|Fleetwood Mac\b.*Brit)\b|\bEnglish (?:king|queen|monarch|philosopher|singer|painter)\b/i;

export function isInternational({ text, answer }) {
  return !ukSpecific.test(`${text} ${answer}`);
}
