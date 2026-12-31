import { ANIMAL_SOUNDS_BY_LEVEL } from "./animal-sounds-data.js";
export { ANIMAL_SOUNDS_BY_LEVEL, ANIMAL_SOUND_CATEGORIES, ANIMAL_SOUND_LABELS } from "./animal-sounds-data.js";

export const SOUND_LANGUAGES = ["en", "nl", "da", "sv"];
export const ANIMAL_SOUNDS_REVISION = "4.33-animal-sound-catalogue";
const COPY = {
  en: {
    title: "Guess the Animal Sound",
    team: "Work together to identify the animals in five recordings.",
    solo: "Identify the animals in five recordings on your own, without help.",
    instructions: "Start the 150-second timer before opening the card. Press the play icon next to each sound yourself. You can listen again within the time. Remember or write down your guesses before revealing the answers.",
    target: n => `Name at least ${n} out of 5 animals correctly within 150 seconds to earn one point.`,
    card: "Listen to each animal sound and name the animal.",
    sound: "Animal sound", play: "Play", stop: "Stop", error: "Could not play this animal sound. Try again or check your device and connection.", credits: "Recording credits and licences",
  },
  nl: {
    title: "Raad het dierengeluid",
    team: "Raad samen welke dieren je in vijf geluidsopnamen hoort.",
    solo: "Raad zelfstandig welke dieren je in vijf geluidsopnamen hoort, zonder hulp van anderen.",
    instructions: "Start de timer van 150 seconden voordat je de speelkaart opent. Druk zelf op het afspeelicoontje bij elk geluid. Je mag binnen de tijd zo vaak luisteren als je wilt. Onthoud of noteer je antwoorden voordat je de oplossingen bekijkt.",
    target: n => `Raad binnen 150 seconden minstens ${n} van de 5 dieren goed om één punt te verdienen.`,
    card: "Luister naar elk dierengeluid en raad welk dier je hoort.",
    sound: "Dierengeluid", play: "Afspelen", stop: "Stoppen", error: "Dit dierengeluid kon niet worden afgespeeld. Probeer het opnieuw of controleer het volume en je verbinding.", credits: "Bronnen en licenties van de geluidsopnamen",
  },
  da: {
    title: "Gæt dyrelyden",
    team: "Gæt sammen hvilke dyr I hører på fem lydoptagelser.",
    solo: "Gæt selv hvilke dyr du hører på fem lydoptagelser uden hjælp fra andre.",
    instructions: "Start timeren på 150 sekunder, før spilkortet åbnes. Tryk selv på afspilningsikonet ved hver lyd. Lyt gerne igen, så længe der er tid tilbage. Husk eller skriv svarene ned, før facit vises.",
    target: n => `Gæt mindst ${n} af de 5 dyr rigtigt inden for 150 sekunder for at få ét point.`,
    card: "Lyt til hver dyrelyd, og gæt hvilket dyr du hører.",
    sound: "Dyrelyd", play: "Afspil", stop: "Stop", error: "Dyrelyden kunne ikke afspilles. Prøv igen, eller tjek lydstyrken og forbindelsen.", credits: "Kilder og licenser for lydoptagelserne",
  },
  sv: {
    title: "Gissa djurlätet",
    team: "Hjälps åt att gissa vilka djur ni hör i fem ljudinspelningar.",
    solo: "Gissa vilka djur du hör i fem ljudinspelningar på egen hand, utan hjälp från andra.",
    instructions: "Starta timern på 150 sekunder innan spelkortet öppnas. Tryck själv på uppspelningsikonen vid varje ljud. Lyssna gärna igen så länge tiden räcker. Kom ihåg eller skriv ner dina svar innan facit visas.",
    target: n => `Gissa minst ${n} av de 5 djuren rätt inom 150 sekunder för att få en poäng.`,
    card: "Lyssna på varje djurläte och gissa vilket djur du hör.",
    sound: "Djurläte", play: "Spela upp", stop: "Stoppa", error: "Djurlätet kunde inte spelas upp. Försök igen eller kontrollera volymen och anslutningen.", credits: "Källor och licenser för ljudinspelningarna",
  },
};

export function animalSoundCopy(language = "en") {
  return COPY[language] || COPY.en;
}

export function animalSoundTarget(level) {
  return ["beginner", "novice", "amateur", "intermediate"].includes(level) ? 3 : 4;
}

export function animalSoundRules(level, language = "en", solo = false) {
  const copy = animalSoundCopy(language);
  return [`${solo ? copy.solo : copy.team} ${copy.instructions}`, copy.target(animalSoundTarget(level))];
}

// Every recording leads a card. The four remaining clips are spread through
// the level pool, skipping repeated animal names on the same card. Fixed IDs
// and ordering keep shared cards identical on every connected device.
export const ANIMAL_SOUND_PACKS = Object.fromEntries(
  Object.entries(ANIMAL_SOUNDS_BY_LEVEL).map(([level, rows]) => [level, {
    prompts: rows.map((_, offset) => {
      const chosen = [rows[offset]];
      const animals = new Set([rows[offset][1]]);
      const stride = Math.max(1, Math.floor(rows.length / 5));
      for (let slot = 1; slot < 5; slot++) {
        for (let probe = 0; probe < rows.length; probe++) {
          const row = rows[(offset + slot * stride + probe) % rows.length];
          if (animals.has(row[1])) continue;
          chosen.push(row);
          animals.add(row[1]);
          break;
        }
      }
      if (chosen.length !== 5) throw new Error(`Not enough distinct animal calls for ${level}`);
      const languageVariants = Object.fromEntries(SOUND_LANGUAGES.map((lang, i) => [
        lang, {
          text: animalSoundCopy(lang).card,
          answer: chosen.map((row, j) => `${j + 1}. ${row[i + 1]}`).join("\n"),
        },
      ]));
      return {
        ...languageVariants.en, localizedCard: true, languageVariants,
        audioFiles: chosen.map(row => row[0]),
        requiredCorrect: animalSoundTarget(level),
      };
    }),
  }])
);
