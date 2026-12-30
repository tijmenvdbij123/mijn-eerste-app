// V4.29: a category battle at every level, with a separate limit for each side.
const levels = ['beginner', 'novice', 'amateur', 'intermediate', 'competent', 'skilled', 'advanced', 'grandmaster'];
const examples = Object.freeze({ en: ['CAT', 'DOG', 'LION'], nl: ['KAT', 'HOND', 'WOLF'], da: ['KAT', 'HUND', 'ULV'], sv: ['KATT', 'HUND', 'VARG'] });
export const NO_E_LEVELS = Object.freeze(Object.fromEntries(levels.map((level, index) =>
  [level, Object.freeze({ seconds: index < 3 ? 10 : 5, examples })]
)));
export function noESettings(level) { return NO_E_LEVELS[level] || NO_E_LEVELS.skilled; }
