import { yesNoUi, applyYesNoHint, GUESSING_REVISION } from './guessing-games.js';
import { wordDuelContent, wordDuelUi, noETurnSeconds, WORD_DUEL_IDS, WORD_DUEL_REVISION } from "./packs/word-duels.js";
import { simonSaysCopy } from "./simon-says.js";
import { animalAudioCard, animalAudioCredits, createAnimalAudioPlayer } from "./animal-audio.js";
import { ANIMAL_SOUNDS_REVISION } from "./packs/animal-sounds.js";
import { games as drinkingGames } from "./drinking/content.js";
import { advance, changeClock, clockRemaining, createDrinking, drawTurn, eligibleGames, maxPlayers, maxRounds, minPlayers, restartDrinking, redrawPersonalCard, sipLevels, thirdGuessers } from "./drinking/game.js";
import { drinkingLocale } from "./drinking/locale.js";
import { drinkingSession, gameNavigation, renderDrinking, timeLabel } from "./drinking/view.js";
import { memorySeconds, memoryRules } from "./packs/text-memory.js";
import { levelLabel } from "./levels.js";
import { swedish, swedishName, translateSwedishPage } from "./i18n/sv.js";
import { swedishContent } from "./i18n/sv-content.js";
import { CATEGORIES, GAMES, GAME_LEVELS, GAME_STYLES, MODE_NAMES } from "./games.js";
import { makeInitialState, makeTeam, selectFormat, validateSetup, availableGames, startGame, finishRound, restartToSetup, totalTurns, currentCycle, estimatedMinutes, contentForRound, gameDuration, skipCurrentChallenge, DIFFICULTIES, allowedDefenders, hasDifficulty, isLevelAllowedForGame, createRound } from "./engine.js";
import { LEVELS, EIGHT_LEVEL_GAME_IDS, levelIndex, isAdjacentLevel } from "./levels.js";
import { SINGLE_EXCLUDED_GAMES } from "./single-mode.js";
import { SessionLink, MAX_DEVICES } from "./session.js";
import { EQUIPMENT_UI, SUPPLY_LABELS, requiredSupplies, selectedGames, excludedGames, stateWithAvailableSupplies } from "./equipment.js";
import { EXAMPLE_GAME_IDS, exampleUi, workedExample } from "./examples.js";
import { translatePage, dutch } from "./i18n/nl.js";
import { DUTCH_REBUS_PACKS, dutchCodebreakerPrompt } from "./i18n/nl-puzzles.js";
import { dutchGameRules } from "./i18n/nl-rules.js";
import { DUTCH_RIDDLE_PACKS } from "./i18n/nl-riddles.js";
import { danish, translateDanishPage } from "./i18n/da.js";
import { DANISH_REBUS_PACKS, danishCodebreakerPrompt } from "./i18n/da-puzzles.js";
import { danishGameRules } from "./i18n/da-rules.js";
import { DANISH_RIDDLE_PACKS } from "./i18n/da-riddles.js";
import { danishWordplayPrompts } from "./i18n/da-wordplay.js";
// Locale-specific Danish trivia is generated at round selection; rendering
// chooses translated text while the underlying question IDs stay identical.
function displayDenmarkPrompt(prompt, language) {
  if (!prompt?.languageVariants) return prompt;
  const variant = prompt.languageVariants[language] || prompt.languageVariants.en;
  return { ...prompt, ...variant };
}

// Migrate selections from before the expanded 4.19 catalogue just once.
const ADDENDUM_GAMES = ["guess-with-yes-no", "odd-clue-out", "blind-shape-builder"];
const CATALOGUE_REVISION = "4.19-three-new-games";
const STORAGE_KEY = "living-room-battles-v4-33";
const root = document.querySelector("#app");
const animalAudio = createAnimalAudioPlayer();
const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);

function loadState() {
  try {
    const direct = localStorage.getItem(STORAGE_KEY);
    const saved = JSON.parse(direct || localStorage.getItem("living-room-battles-v4-32") || localStorage.getItem("living-room-battles-v4-31") || localStorage.getItem("living-room-battles-v4-30") || localStorage.getItem("living-room-battles-v4-29") || localStorage.getItem("living-room-battles-v4-28") || localStorage.getItem("living-room-battles-v4-27") || localStorage.getItem("living-room-battles-v4-26") || localStorage.getItem("living-room-battles-v4-25") || localStorage.getItem("living-room-battles-v4-24") || localStorage.getItem("living-room-battles-v4-23") || localStorage.getItem("living-room-battles-v4-22") || localStorage.getItem("living-room-battles-v4-21") || localStorage.getItem("living-room-battles-v4-20") || localStorage.getItem("living-room-battles-v4-19") || localStorage.getItem("living-room-battles-v4-18") || localStorage.getItem("living-room-battles-v4-17") || localStorage.getItem("living-room-battles-v4-16") || localStorage.getItem("living-room-battles-v4-15") || localStorage.getItem("living-room-battles-v4-14") || localStorage.getItem("living-room-battles-v4-13") || localStorage.getItem("living-room-battles-v4-12") || localStorage.getItem("living-room-battles-v4-11") || localStorage.getItem("living-room-battles-v4-10") || localStorage.getItem("living-room-battles-v4-9") || localStorage.getItem("living-room-battles-v4-8") || localStorage.getItem("living-room-battles-v4-7") || localStorage.getItem("living-room-battles-v4-6") || localStorage.getItem("living-room-battles-v4-5") || localStorage.getItem("living-room-battles-v4-4") || localStorage.getItem("living-room-battles-v4-3") || localStorage.getItem("living-room-battles-v4-2") || localStorage.getItem("living-room-battles-v4-1") || localStorage.getItem("living-room-battles-v4-0") || localStorage.getItem("living-room-battles-v3-6") || localStorage.getItem("living-room-battles-v3-5") || localStorage.getItem("living-room-battles-v3-4") || localStorage.getItem("living-room-battles-v3-3"));
    if (["3.3", "3.4", "3.5", "3.6", "4.0", "4.1", "4.2", "4.3", "4.4", "4.5", "4.6", "4.7", "4.8", "4.9", "4.10", "4.11", "4.12", "4.13", "4.14", "4.15", "4.16", "4.17", "4.18", "4.19", "4.20", "4.21", "4.22", "4.23", "4.24", "4.25", "4.26", "4.27", "4.28", "4.29", "4.30", "4.31", "4.32", "4.33"].includes(saved?.version) && Array.isArray(saved.teams) && Array.isArray(saved.enabledCategories)) {
      if (["4.25", "4.26", "4.27", "4.28", "4.29", "4.30", "4.31", "4.32"].includes(saved.version)) {
        if (Array.isArray(saved.enabledGameIds)) {
          const selected = new Set(saved.enabledGameIds);
          if (saved.version === "4.25" && saved.enabledCategories.includes("memory")) selected.add("animal-sounds");
          if (["4.25", "4.26"].includes(saved.version) && saved.enabledCategories.includes("party-challenges")) selected.add("simon-says");
          saved.enabledGameIds = [...selected];
        }
        saved.version = "4.33";
      }
      if (saved.version !== "4.33") {
        // Old in-progress cards/timers may have different rules. Keep the
        // current format, names, levels and categories, but start at setup.
        // For V4.18 and V4.19, preserve every individually selected game
        // and category. Older versions may need newly introduced categories.
        if (["4.22", "4.23", "4.24"].includes(saved.version) && saved.drinking) {
          const turn = saved.drinking.turn;
          if (turn && saved.version !== "4.24") {
            const duration = drinkingGames.find(game => game.id === turn.game)?.seconds;
            turn.pausedMs = duration && turn.deadline != null ? clockRemaining(turn, duration) : null;
            turn.deadline = null;
            turn.third = null;
            turn.skipped = [];
          }
          return { ...saved, version: "4.33", timerRunning: false, fullscreenCard: false, categoryDialog: false, currentRound: null };
        }
        const previousSelection = ["4.18","4.19","4.20","4.21","4.22","4.23","4.24"].includes(saved.version);
        const additions = [...(saved.catalogueRevision === CATALOGUE_REVISION ? [] : ADDENDUM_GAMES), ...(!["4.21","4.22","4.23","4.24"].includes(saved.version) && saved.enabledCategories.includes("memory") ? ["text-memory"] : []), ...(saved.enabledCategories.includes("memory") ? ["animal-sounds"] : [])];
        if (saved.enabledCategories.includes("party-challenges")) additions.push("simon-says");
        return { ...restartToSetup(saved), screen: "language", language: null, version: "4.33", contentLanguage: null, format: saved.format === "single" ? "single" : "team", uncheckedSupplies: [],
          enabledCategories: previousSelection ? saved.enabledCategories.filter(id => CATEGORIES.some(c => c.id === id)) : [...new Set([...saved.enabledCategories, "topic-trivia", "party-challenges"])],
          catalogueRevision: CATALOGUE_REVISION,
          enabledGameIds: previousSelection && Array.isArray(saved.enabledGameIds)
            ? [...new Set([...saved.enabledGameIds.filter(id => GAMES.some(g => g.id === id)), ...additions])]
            : GAMES.map((g) => g.id) };
      }
      saved.enabledGameIds = Array.isArray(saved.enabledGameIds) ? saved.enabledGameIds.filter((id) => GAMES.some((g) => g.id === id)) : GAMES.map((g) => g.id);
      if (saved.catalogueRevision !== CATALOGUE_REVISION) {
        saved.enabledGameIds = [...new Set([...saved.enabledGameIds, ...ADDENDUM_GAMES])];
        saved.catalogueRevision = CATALOGUE_REVISION;
      }
      if (saved.currentRound?.gameId === "odd-clue-out" && !saved.currentRound.oddClueRevision) {
        Object.assign(saved.currentRound, {
          oddClueRevision: 1, promptVisible: false, answerVisible: false,
          timerExpired: false, revealUsed: false,
        });
        saved.timerRemaining = saved.currentRound.duration;
        saved.timeUpModal = false;
      }
      if (WORD_DUEL_IDS.has(saved.currentRound?.gameId) && saved.currentRound.wordDuelRevision !== WORD_DUEL_REVISION) {
        const previousId = saved.currentRound.gameId;
        try {
          saved.currentRound = createRound({ ...saved, enabledGameIds: [previousId], recentGameIds: [] });
          saved.timerRemaining = saved.currentRound.duration;
        } catch {
          // For example, a former Beginner rhyme round is no longer eligible.
          saved.currentRound = null;
          saved.screen = "setup";
          saved.timerRemaining = 0;
        }
        saved.timerRunning = false;
        saved.timeUpModal = false;
      }
      if (["guessing-the-word", "guess-with-yes-no", "text-memory"].includes(saved.currentRound?.gameId) && saved.currentRound.contentRevision !== GUESSING_REVISION) {
        const round = saved.currentRound;
        const game = GAMES.find(item => item.id === round.gameId);
        Object.assign(round, { contentRevision: GUESSING_REVISION, hintsUsed: 0, promptIndex: 0, promptVisible: false, answerVisible: false, revealUsed: false, timerExpired: false });
        round.duration = game.id === "text-memory" ? memorySeconds(round.difficulty) : gameDuration(game);
        saved.timerRemaining = round.duration;
        saved.timerRunning = false;
        saved.timeUpModal = false;
      }
      if (saved.currentRound?.gameId === "animal-sounds" && saved.currentRound.contentRevision !== ANIMAL_SOUNDS_REVISION) {
        const round = saved.currentRound;
        Object.assign(round, { contentRevision: ANIMAL_SOUNDS_REVISION, promptIndex: 0, promptVisible: false, answerVisible: false, revealUsed: false, timerExpired: false });
        round.duration = 150;
        saved.timerRemaining = round.duration;
        saved.timerRunning = false;
        saved.timeUpModal = false;
      }
      const wasRunning = saved.timerRunning;
      saved.timerRunning = false; // after a refresh, resume deliberately
      saved.uncheckedSupplies = Array.isArray(saved.uncheckedSupplies) ? saved.uncheckedSupplies.filter(key => ["paper","pen","table","space","music"].includes(key)) : [];
      saved.categoryDialog = false;
      saved.fullscreenCard = false;
      const game = GAMES.find((item) => item.id === saved.currentRound?.gameId);
      if (game?.clock === "staged" && wasRunning && saved.currentRound?.stageIndex === 0 && saved.currentRound?.revealUsed) {
        saved.currentRound.stageIndex = 1;
        saved.timerRemaining = game.stages[1].seconds;
        saved.currentRound.promptVisible = false;
      }
      if (saved.currentRound?.revealUsed && saved.currentRound?.revealRemaining != null) {
        saved.currentRound.promptVisible = false; // timed secret cards never reopen on refresh
        saved.currentRound.revealRemaining = 0;
      }
      if (saved.screen === "play" && !saved.currentRound) return makeInitialState();
      saved.language = ["en", "nl", "da", "sv"].includes(saved.language) ? saved.language : "en";
      // Existing sessions preserve this origin, even when a phone's
      // language is changed for display or a guest joins from abroad.
      saved.contentLanguage = ["en", "nl", "da", "sv"].includes(saved.contentLanguage) ? saved.contentLanguage : saved.language;
      return saved;
    }
  } catch { /* a corrupted browser cache should not stop the app */ }
  return makeInitialState();
}

const LANGUAGE_PREFERENCE_KEY = "living-room-battles-device-language";
let localLanguageOverride = (() => {
  try { const value = localStorage.getItem(LANGUAGE_PREFERENCE_KEY); return ["en","nl","da","sv"].includes(value) ? value : null; } catch { return null; }
})();
let state = loadState();
if (localLanguageOverride && (state.language || localLanguageOverride === "sv")) state.language = localLanguageOverride;
const expandedCategories = new Set();
let languageMenuOpen = false;
let skipConfirmOpen = false;
let examplePopup = null; // Local-only: never broadcast or persisted; no game/timer changes
let session = null;
let sessionStatus = "";
let joinCode = "";
let guestReady = false;
let timerId = null;
let revealId = null;
let revealDeadline = 0;
let timerStartedAt = 0;
let timerStartedWith = 150;
let latestError = "";
const drinkingExpanded = new Set();
let drinkingCardOpen = false;
let editDrinkingGames = false;
let drinkingGuestAcknowledged = false;
let drinkingTimerId = null;

function isDrinkingScreen() {
  return state.screen.startsWith("drinking-");
}

function updateDrinkingClock() {
  const turn = state.drinking?.turn;
  const clock = document.querySelector("#drinking-clock");
  const seconds = drinkingGames.find(game => game.id === turn?.game)?.seconds;
  if (!clock || !seconds || turn.deadline == null) {
    if (drinkingTimerId !== null) clearInterval(drinkingTimerId);
    drinkingTimerId = null;
    return;
  }
  const remaining = clockRemaining(turn, seconds);
  clock.textContent = timeLabel(Math.ceil(remaining / 1000));
  const disc = document.querySelector("#drinking-clock-disc");
  disc?.style.setProperty("--progress", `${(1 - remaining / (seconds * 1000)) * 100}%`);
  if (remaining === 0) {
    const status = document.querySelector("#drinking-clock-status");
    if (status) status.textContent = drinkingLocale(state.language).timeUp;
    const pause = document.querySelector("#drinking-pause");
    if (pause) pause.hidden = true;
    if (drinkingTimerId !== null) clearInterval(drinkingTimerId);
    drinkingTimerId = null;
  } else if (drinkingTimerId === null) {
    drinkingTimerId = setInterval(updateDrinkingClock, 250);
  }
}

function handleDrinkingAction(action, target) {
  const guest = session?.role === "guest";
  const d = state.drinking;
  const index = Number(target.dataset.index);
  if (action === "drinking-accept" && guest && d) {
    drinkingGuestAcknowledged = true;
    return render();
  }
  if (action === "drinking-home" && (isDrinkingScreen() || d)) {
    if (!guest && (state.screen === "drinking-play" || session?.role === "host")
        && !window.confirm(drinkingLocale(state.language).confirmMenu)) return;
    const link = session;
    session = null;
    link?.close();
    sessionStatus = "";
    guestReady = false;
    drinkingGuestAcknowledged = false;
    drinkingCardOpen = false;
    editDrinkingGames = false;
    state = guest ? { ...makeInitialState(), language: localLanguageOverride || state.language }
      : { ...state, screen: "home", drinking: null };
    save();
    return render();
  }
  if (!canControl()) return;
  if (action === "drinking-other" && state.screen === "home") {
    state.screen = "drinking-other";
  } else if (action === "drinking-choose" && state.screen === "drinking-other") {
    state.drinking = createDrinking();
    state.screen = "language";
  } else if (action === "drinking-accept" && state.screen === "drinking-warning") {
    state.screen = "drinking-setup";
  } else if (action === "drinking-expand" && (state.screen === "drinking-setup" || editDrinkingGames)
      && Object.hasOwn(drinkingLocale(state.language).groups, target.dataset.category)) {
    const group = target.dataset.category;
    if (drinkingExpanded.has(group)) drinkingExpanded.delete(group);
    else drinkingExpanded.add(group);
    return render();
  } else if (action === "drinking-restart" && ["drinking-play", "drinking-results"].includes(state.screen)) {
    if (!window.confirm(drinkingLocale(state.language).confirmRestart)) return;
    state.drinking = restartDrinking(d);
    state.screen = state.drinking.turn ? "drinking-play" : "drinking-setup";
    drinkingCardOpen = false;
    editDrinkingGames = false;
  } else if (state.screen === "drinking-setup") {
    if (action === "drinking-add" && d.players.length < maxPlayers) {
      d.players.push("");
    } else if (action === "drinking-remove" && d.players.length > minPlayers && Number.isInteger(index) && index >= 0 && index < d.players.length) {
      d.players.splice(index, 1);
    } else if (action === "drinking-start" && Number.isInteger(d.rounds) && d.rounds >= 1 && d.rounds <= maxRounds) {
      const turn = drawTurn(d);
      if (!turn) return;
      d.turn = turn;
      drinkingCardOpen = false;
      state.screen = "drinking-play";
    } else return;
  } else if (state.screen === "drinking-play") {
    const game = drinkingGames.find(item => item.id === d.turn.game);
    if (action === "drinking-edit-games") {
      editDrinkingGames = !editDrinkingGames;
      return render();
    }
    if (action === "drinking-card" && game.card) {
      drinkingCardOpen = !drinkingCardOpen;
      return render(); // The reveal is local to the host and never synchronized.
    }
    if (["drinking-timer", "drinking-pause", "drinking-reset-timer"].includes(action)) {
      if (!game.seconds || !changeClock(d.turn, game.seconds, action)) return;
    } else if (action === "drinking-skip-card") {
      if (!redrawPersonalCard(d.turn)) return;
    } else if (action === "drinking-skip-item" && game.id === "guess" && drinkingCardOpen
        && Number.isInteger(index) && index >= 0 && index < 5) {
      const skipped = new Set(d.turn.skipped);
      if (skipped.has(index)) skipped.delete(index);
      else skipped.add(index);
      d.turn.skipped = [...skipped];
    } else if (action === "drinking-next" || action === "drinking-skip-round") {
      state.drinking = advance(d);
      drinkingCardOpen = false;
      if (!state.drinking.turn) {
        state.screen = "drinking-results";
        editDrinkingGames = false;
      }
    } else return;
  } else if (action === "drinking-again" && state.screen === "drinking-results") {
    state.drinking = { ...d, completed: 0, nextPlayer: 0, turn: null };
    state.screen = "drinking-setup";
  } else return;
  save();
  render();
}


function save() {
  if (session?.role !== "guest") {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* private browsing may block storage */ }
    if (session?.role === "host") session.broadcast(state);
  }
}

function categoryById(id) { return CATEGORIES.find((item) => item.id === id); }
function currentGame() { return GAMES.find((game) => game.id === state.currentRound?.gameId); }
function currentContent() {
  if (WORD_DUEL_IDS.has(currentGame()?.id)) return wordDuelContent(currentGame(), state.currentRound, state.language || "en");
  const content = contentForRound(currentGame(), state.currentRound);
  if(currentGame().id === "text-memory") {const [description,win]=memoryRules(state.currentRound.difficulty,state.language,state.format === "single");return {...content,description,win,prompts:content.prompts.map(p=>({...p,...p.languageVariants[state.language],localizedCard:true}))};}
  if (state.language === "sv") return swedishContent(currentGame(), state.currentRound, content);
  if (state.language !== "nl" && state.language !== "da") return {...content, prompts: content.prompts.map(p => displayDenmarkPrompt(p, "en"))};
  const nl = state.language === "nl";
  let adjusted=content;
  const languagePacks = nl ? {rebus: DUTCH_REBUS_PACKS, riddle: DUTCH_RIDDLE_PACKS} : {rebus: DANISH_REBUS_PACKS, riddle: DANISH_RIDDLE_PACKS};
  if (currentGame()?.id === "rebus" && languagePacks.rebus[state.currentRound?.difficulty])
    adjusted={...content, prompts: languagePacks.rebus[state.currentRound.difficulty].prompts};
  if (currentGame()?.id === "riddle-round" && languagePacks.riddle[state.currentRound?.difficulty])
    adjusted={...content, prompts: languagePacks.riddle[state.currentRound.difficulty].prompts};
  if (currentGame()?.id === "codebreaker")
    adjusted={...content, prompts: content.prompts.map((p) => nl ? dutchCodebreakerPrompt(p,state.currentRound.difficulty) : danishCodebreakerPrompt(p,state.currentRound.difficulty))};
  if (currentGame()?.id === "dance-competition") {
    adjusted = {...adjusted, prompts: adjusted.prompts.map((prompt) => {
      const songAndArtist = prompt.text.replace(/^Dance on the first one minute of this song: /, "");
      return {...prompt, text: (nl ? "Dans op de eerste minuut van dit nummer: " : "Dans til det første minut af denne sang: ") + songAndArtist};
    })};
  }
  const localized = nl ? dutchGameRules(currentGame(), state.currentRound, adjusted) : danishGameRules(currentGame(), state.currentRound, danishWordplayPrompts(currentGame(), state.currentRound, adjusted));
  return {...localized, prompts: localized.prompts.map(p => displayDenmarkPrompt(p, state.language))};
}
function defenderTeam() { return state.teams.find((team) => team.id === state.currentRound?.matchup?.defenderTeamId); }
function defenderContent() {
  const team = defenderTeam();
  if (!team) return null;
  // Single-player Word Recall is a fair duel over exactly the same word list,
  // even if the two players have different proficiency levels.
  if (state.format === "single" && currentGame()?.id === "word-recall-battle") return currentContent();
  const defenderContent = contentForRound(currentGame(), { ...state.currentRound, difficulty: team.level });
  if (state.language === "sv") return swedishContent(currentGame(), {...state.currentRound, difficulty: team.level}, defenderContent);
  return {...defenderContent, prompts: defenderContent.prompts.map(p => displayDenmarkPrompt(p, state.language))};
}
function defenderPrompt() { return defenderContent()?.prompts[state.currentRound.defenderPromptIndex ?? 0]; }
function canControl() { return !session || session.role !== "guest"; }
function nameForDisplay(name) {
  if (state.language === 'sv') return swedishName(name);
  if (state.language === 'nl') return name.replace(/^Player (\d+)$/, 'Speler $1');
  if (state.language === 'da') return name.replace(/^Team ([A-F])$/, 'Hold $1').replace(/^Player (\d+)$/, 'Spiller $1');
  return name;
}
function levelText(id) { return levelLabel(id, state.language); }
function defaultLevelNote(untimed) {
  const level = levelText(activeTeam().level);
  const [label, instruction] = ({
    nl: ['Standaard', 'Kies het niveau vóór het starten van de klok en het openen van de speelkaart.'],
    da: ['Standardniveau', 'Vælg niveau, før du starter timeren og åbner spilkortet.'],
    sv: ['Förvald nivå', 'Välj nivå innan du startar timern eller visar kortet.'],
  })[state.language] || ['Default', 'Choose before starting the clock or revealing the card.'];
  return `${label}: ${level}.` + (untimed ? '' : ' ' + instruction);
}
function levelOptions(selected) { return LEVELS.map((level) => `<option value="${level.id}" data-no-translate ${level.id === selected ? "selected" : ""}>${levelLabel(level.id, state.language, true)}</option>`).join(""); }
function activeTeam() { return state.teams[state.turnIndex]; }
function formatTime(seconds) { return `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`; }
function clockMode(game) { return game.clock || "standard"; }
function stageLength(game, round) { return clockMode(game) === "staged" ? game.stages[round.stageIndex].seconds : round.duration; }

function button(label, action, variant = "soft", extra = "", disabled = false) {
  return `<button type="button" class="btn btn-${variant} ${extra}" data-action="${action}" ${disabled ? "disabled" : ""}>${label}</button>`;
}

function categoryTiles(inModal = false) {
  const isSingle = state.format === "single";
  const choices = new Set(state.enabledGameIds || GAMES.map((g) => g.id));
  const blocks = CATEGORIES.map((category) => {
    const games = GAMES.filter((game) => game.category === category.id && !(isSingle && SINGLE_EXCLUDED_GAMES.has(game.id)));
    const selectedCount = games.filter((game) => choices.has(game.id)).length;
    const selected = state.enabledCategories.includes(category.id) && selectedCount > 0;
    const expanded = expandedCategories.has(category.id);
    return `<div class="category-group ${expanded ? "is-expanded" : ""}">
      <div class="category-tile ${selected ? "selected" : ""}">
        <label class="category-select">
          <input type="checkbox" data-role="category" value="${category.id}" ${selected ? "checked" : ""} />
          <span class="cat-icon color-${category.color}">${escapeHtml(category.icon)}</span>
          <span class="category-copy"><strong>${escapeHtml(category.name)}</strong><small>${selected ? selectedCount : 0} / ${games.length} minigames</small></span>
          <span class="check-indicator">${selected ? "✓" : "+"}</span>
        </label>
        <button type="button" class="category-expand" data-action="expand-category" data-category="${category.id}"
          aria-label="${expanded ? "Hide" : "Choose"} games in ${escapeHtml(category.name)}"
          aria-expanded="${expanded}" title="Choose individual games">${expanded ? "▴" : "▾"}</button>
      </div>
      ${expanded ? `<div class="category-game-panel">
        <div class="category-game-actions">
          <span>Choose minigames</span>
          ${button("✓ Select all", "select-category-games", "text", "mini-category-button")}
          ${button("⊘ Clear all", "clear-category-games", "text", "mini-category-button")}
        </div>
        <div class="category-game-list">${games.map((game) => `<label class="category-game-choice"><input type="checkbox" data-role="category-game" data-category="${category.id}" value="${escapeHtml(game.id)}" ${selected && choices.has(game.id) ? "checked" : ""}/><span>${escapeHtml(game.name)}</span></label>`).join("")}</div>
      </div>` : ""}
    </div>`;
  }).join("");
  return `<div class="category-grid">${blocks}</div>
    <div class="category-footer"><span ${state.language === "nl" ? "data-no-translate" : ""}><strong>${state.enabledCategories.length}</strong>${state.language === "nl" ? ` van ${CATEGORIES.length} categorieën geselecteerd` : ` of ${CATEGORIES.length} categories enabled`}</span>
      <div class="category-actions">${button("Select all", "select-all", "text")}${button("Clear", "clear-categories", "text")}</div>
    </div>${inModal ? '<p class="fine-print">Changes apply to the next round, not the challenge already on screen.</p>' : ""}`;
}

function teamEditor(team, index) {
  const badge = String(index + 1).padStart(2, "0");
  if (state.format === "single") return `<div class="team-editor single-player-editor">
    <div class="team-editor-head"><span class="team-index">${badge}</span><div class="team-label"><span>PLAYER ${index + 1} · ONE-PERSON TEAM</span><strong>${escapeHtml(team.name || `Player ${index + 1}`)}</strong></div>
      ${state.teams.length > 2 ? `<button class="icon-button danger" title="Remove player" aria-label="Remove player ${index + 1}" data-action="remove-team" data-index="${index}">×</button>` : ""}</div>
    <label class="input-label">Player name <input aria-label="Player ${index + 1} name" data-role="solo-player-name" data-index="${index}" maxlength="32" value="${escapeHtml(state.language === "nl" && team.players[0] === `Player ${index + 1}` ? `Speler ${index + 1}` : team.players[0])}" /></label>
    <label class="input-label proficiency-label">Player proficiency <select aria-label="Player ${index + 1} proficiency" data-role="team-level" data-index="${index}">${levelOptions(team.level)}</select></label>
    <p class="single-player-note" ${state.language === "nl" ? "data-no-translate" : ""}>${state.language === "nl" ? "Deze speler behoort tot zijn eigen team en kan alleen een punt scoren in zijn eigen beurt." : "This player is their own team. Their score counts only on their turns."}</p>
  </div>`;
  return `<div class="team-editor">
    <div class="team-editor-head"><span class="team-index">${badge}</span><div class="team-label"><span>TEAM ${index + 1}</span><strong>Choose your side</strong></div>
      ${state.teams.length > 2 ? `<button class="icon-button danger" title="Remove team" aria-label="Remove team ${index+1}" data-action="remove-team" data-index="${index}">×</button>` : ""}
    </div>
    <label class="input-label">Team name <input aria-label="Team ${index+1} name" data-role="team-name" data-index="${index}" maxlength="32" value="${escapeHtml(team.name)}" /></label>
    <label class="input-label proficiency-label">Team proficiency <select aria-label="Team ${index+1} proficiency" data-role="team-level" data-index="${index}">${levelOptions(team.level)}</select></label>
    <div class="players-title"><span>PLAYERS</span><span>${team.players.length} / 3</span></div>
    <div class="player-fields">${team.players.map((player, playerIndex) => `<div class="player-row"><span class="player-number">${playerIndex + 1}</span>
      <input aria-label="Team ${index+1} player ${playerIndex+1} name" data-role="player-name" data-index="${index}" data-player-index="${playerIndex}" maxlength="32" value="${escapeHtml(player)}" />
      ${playerIndex === 2 ? `<button class="mini-remove" title="Remove third player" aria-label="Remove third player" data-action="remove-player" data-index="${index}">×</button>` : ""}</div>`).join("")}</div>
    ${team.players.length < 3 ? `<button type="button" class="add-player" data-action="add-player" data-index="${index}">+ Add third player</button>` : ""}
  </div>`;
}

function sessionControls() {
  if (session?.role === "host") return `<section class="session-box session-active"><div><span class="step-label">LIVE SESSION · HOST</span><h3>Share code <code class="session-code">${escapeHtml(session.code)}</code></h3><p>${escapeHtml(sessionStatus || "Connecting…")} ${session.connected}/${5} devices connected. Only this host can control clocks and answers.</p></div>${button("End session", "end-session", "outline")}</section>`;
  if (session?.role === "guest") return `<section class="session-box session-active"><div><span class="step-label">LIVE SESSION · GUEST</span><h3>Joined <code class="session-code">${escapeHtml(session.code)}</code></h3><p>${escapeHtml(sessionStatus)} · Read-only game view.</p></div>${button("Leave session", "leave-session", "outline")}</section>`;
  return `<section class="session-box"><div><span class="step-label">OPTIONAL · PLAY TOGETHER ON PHONES</span><h3>Create or join a session</h3><p>One host plus up to four guest devices. The host controls all timers, cards, answers and scoring; guests can read along. Requires internet on every device.</p></div><div class="session-actions">${button("✦ Make session", "make-session", "primary")}<label class="session-code-field">Join with code<input data-role="join-code" aria-label="Session code" maxlength="8" placeholder="8-letter code" value="${escapeHtml(joinCode)}" /></label>${button("Join session", "join-session", "outline")}</div>${sessionStatus ? `<p class="session-status">${escapeHtml(sessionStatus)}</p>` : ""}</section>`;
}

function renderHome() {
  if (session?.role === "guest") return `<div class="guest-waiting">${sessionControls()}<h1>Waiting for your host<span class="headline-dot">.</span></h1></div>`;
  return `<section class="format-home">
    <div class="eyebrow"><span class="eyebrow-line"></span> LIVING ROOM BATTLES · V4.33</div>
    <h1>Choose your<br/><em>game night.</em></h1>
    <p>Two formats. The same one-point-per-turn challenge. Pick how many people play on each side.</p>
    ${gameNavigation(state.language)}
    <div class="format-grid">
      <article class="format-card"><span class="format-icon">✳</span><span class="step-label">ORIGINAL FORMAT</span><h2>Team Battles</h2><p>2–6 teams, each with 2 or 3 players. Work together or face another team in 49 living-room minigames.</p><div class="format-stats"><span>2–3 players per team</span><span>49 minigames</span></div>${button('Play Team Battles ↗', 'choose-team', 'primary', 'full')}</article>
      <article class="format-card format-single"><span class="format-icon">✦</span><span class="step-label">ONE-PLAYER FORMAT</span><h2>Solo Showdown</h2><p>2 to 6 players total. Every person is their own team. Play alone for a point or challenge one opponent.</p><div class="format-stats"><span>1 player per team</span><span>42 minigames</span></div>${button('Play Solo Showdown ↗', 'choose-single', 'primary', 'full')}</article>
    </div>
  </section><section class="setup-content">${sessionControls()}</section>`;
}

function renderLanguage() {
  const single = state.format === "single";
  return `<section class="language-screen"><div class="eyebrow"><span class="eyebrow-line"></span> STEP 02 · LANGUAGE / TAAL</div>
  <h1>Choose your<br/><em>language.</em></h1>
  <p>${state.drinking ? "Drinking Edition" : single ? "Solo Showdown" : "Team Battles"} · Choose the language for the entire game, including rules, game cards, questions, answers and timers.</p>
  <div class="language-grid" role="group" aria-label="Choose language">
    <button class="language-tile" type="button" data-action="language-english"><span class="language-mark">EN</span><strong>English</strong><span>Play in English</span><span class="language-arrow">↗</span></button>
    <button class="language-tile" type="button" data-action="language-other"><span class="language-mark">🌐</span><strong>Other language</strong><span>Nederlands, Dansk, Svenska</span><span class="language-arrow">↗</span></button>
  </div>
  <div class="language-back">${button("← Back to game formats", "back-format", "text")}
  ${state.drinking ? button(drinkingLocale(state.language).menu, "drinking-home", "text") : ""}</div></section>`;
}

function renderLanguageList() {
  return `<section class="language-screen"><div class="eyebrow"><span class="eyebrow-line"></span> OTHER LANGUAGES / ANDERE TALEN</div>
  <h1>Choose another <em>language.</em></h1><p>Choose your language · Kies je taal · Vælg dit sprog · Välj språk</p>
  <div class="language-grid language-grid-other"><button class="language-tile" type="button" data-action="language-dutch"><span class="language-mark">NL</span><strong>Nederlands</strong><span>Speel het hele spel in het Nederlands</span><span class="language-arrow">↗</span></button>
  <button class="language-tile" type="button" data-action="language-danish"><span class="language-mark">DA</span><strong>Dansk</strong><span>Spil hele spillet på dansk</span><span class="language-arrow">↗</span></button>
  <button class="language-tile" type="button" data-action="language-swedish"><span class="language-mark">SV</span><strong>Svenska</strong><span>Spela hela spelet på svenska</span><span class="language-arrow">↗</span></button></div>
  <div class="language-back">${button("← Back / Terug", "back-language", "text")}
  ${state.drinking ? button(drinkingLocale(state.language).menu, "drinking-home", "text") : ""}</div></section>`;
}

function renderSetup() {
  if (session?.role === "guest") return `<div class="guest-waiting">${sessionControls()}<h1>Waiting for your host<span class="headline-dot">.</span></h1><p>Your host will set up teams and start the game. Their instructions and cards will appear here automatically.</p></div>`;
  const gameCount = availableGames(state).length;
  const single = state.format === "single";
  return `<section class="setup-intro ${single ? "solo-intro" : ""}">
    <div class="eyebrow"><span class="eyebrow-line"></span> ${single ? "SOLO SHOWDOWN · ONE PLAYER PER TEAM" : "TEAM BATTLES · ORIGINAL FORMAT"}</div>
    <h1>${single ? "Every player<br/><em>for themselves.</em>" : "Make the room<br/><em>your arena.</em>"}</h1>
    <p>${single ? "Each person is their own one-player team. Take turns earning your point solo or block the current player in a duel." : "Bring your people, pick your favorite challenges, and let the friendly rivalry begin. Quick living-room games. One point at a time."}</p>
    <div class="intro-stats"><div><strong>${single ? "1" : "2–3"}</strong><span>player${single ? "" : "s"} per team</span></div><i></i><div><strong>~3 min</strong><span>per turn</span></div><i></i><div><strong>${gameCount}</strong><span>available games</span></div></div>
    <div class="intro-decoration" aria-hidden="true"><div class="decor-card decor-a">✳ <small>PLAY TOGETHER</small></div><div class="decor-card decor-b">✦ <small>PLAY TO WIN</small></div><div class="decor-star">✶</div></div>
  </section>
  <section class="setup-content">
    ${button(state.language === "nl" ? "← Verander spelvorm" : "← Change game format", 'back-home', 'outline', 'format-back')}
    ${sessionControls()}
    <div class="section-heading"><div><div class="step-label">STEP 01 <span>—</span> ${single ? "PLAYERS" : "YOUR SQUAD"}</div><h2>Who's playing?</h2><p ${state.language === "nl" ? "data-no-translate" : ""}>${single ? (state.language === "nl" ? "Voer 2 tot 6 namen van spelers in. Elke speler behoort tot precies één team en ontvangt een individuele score." : "Enter 2 to 6 player names. Each person has exactly one team and an individual score.") : (state.language === "nl" ? "Hernoem je team en voer elke spelersnaam in." : "Rename your teams and enter every player's name.")}</p></div><span class="section-count">${state.teams.length} ${single ? "PLAYERS" : "TEAMS"}</span></div>
    <p class="rounds-explainer" ${state.language === "nl" ? "data-no-translate" : ""}>${state.language === "nl" ? (single ? "Kies het niveau van elke speler. De standaardinstelling selecteert automatisch vragen die bij het niveau van de speler passen. Bij intellectuele en strategische duels hebben tegenstanders maximaal één niveau verschil." : "Kies het niveau van elk team. De standaardinstelling selecteert automatisch een vraag passend bij het niveau van het team dat aan de beurt is. Bij intellectuele of strategische duels strijden alleen teams met maximaal één niveau verschil tegen elkaar.") : `Choose a proficiency for each ${single ? "player" : "team"}. By default, questions use that ${single ? "person's" : "team's"} level. Intellectual/strategy duels match opponents of the same or one adjacent level; trivia can compare different levels using different questions.`}</p>
    <div class="team-grid">${state.teams.map(teamEditor).join("")}</div>
    <div class="add-team-wrap">${state.teams.length < 6 ? button(`<span class="plus-symbol">+</span> Add another ${single ? "player" : "team"}`, 'add-team', 'outline', 'full') : `<span class="fine-print">Maximum ${single ? "six players" : "six teams"} reached.</span>`}</div>
    <div class="section-heading rounds-heading"><div><div class="step-label">STEP 02 <span>—</span> GAME LENGTH</div><h2>How many rounds?</h2><p>${state.language === "nl" ? "Een ronde betekent dat elk team precies één keer aan de beurt is geweest." : "One round means every team gets exactly one turn, in order."}</p></div></div>
    <div class="rounds-config"><label class="input-label" for="rounds-input">Rounds per team <input id="rounds-input" type="number" data-role="round-count" min="1" max="20" step="1" value="${state.roundsPerTeam}" /></label><div class="duration-estimate"><span>ESTIMATED GAME LENGTH</span><strong id="duration-estimate">~${estimatedMinutes(state)} minutes</strong><small id="duration-detail">${totalTurns(state)} turns overall · ~${state.teams.length * 3} minutes per full round</small></div></div>
    <p class="rounds-explainer">${state.language === "nl" ? "Enkele spellen gebruiken kortere of helemaal geen klok." : "Estimate: about 2 minutes 30 seconds for a standard challenge, plus ~30 seconds for rules and scoring. Some games use shorter clocks or no main clock at all, so actual playtime will vary."}</p>
    <div class="section-heading categories-heading"><div><div class="step-label">STEP 03 <span>—</span> YOUR VIBE</div><h2>Pick your categories.</h2><p>All categories are on by default. Turn off anything your group doesn't fancy.</p></div><span class="section-count">${gameCount} GAMES</span></div>
    ${categoryTiles()}
    <div class="setup-launch"><div><strong>Ready to rumble?</strong><span ${state.language === "nl" ? "data-no-translate" : ""}>${state.language === "nl" ? (single ? "Iedereen heeft zijn eigen score en komt even vaak aan de beurt. Je instelling is opgeslagen in de browser." : "Eén apparaat bestuurt het spel. Je instelling is opgeslagen in de browser.") : `${single ? "Everyone has their own score and gets an equal number of turns." : "One device controls the game."} Your setup is saved in this browser.`}</span></div>
      ${button('Start the game <span class="arrow">↗</span>', 'start-game', 'primary', 'launch-button')}</div>
    ${latestError ? `<p class="form-error" role="alert">${escapeHtml(latestError)}</p>` : ""}
  </section>`;
}

// The host reviews equipment after choosing teams, rounds and minigames.
// Changes only remove games after the explicit confirmation step.
function renderEquipment(warning = false) {
  const lang = ["en", "nl", "da", "sv"].includes(state.language) ? state.language : "en";
  const ui = EQUIPMENT_UI[lang];
  const supplies = requiredSupplies(state);
  const removed = excludedGames(state);
  const count = selectedGames(state).length - removed.length;
  const translate = text => lang === "sv" ? swedish(text, state) : lang === "nl" ? dutch(text) : lang === "da" ? danish(text) : text;
  const name = game => translate(game.name);
  // Keep the warning in sync with the device language even when it changes mid-screen.
  const error = latestError && (removed.length && count === 0 ? ui.noGames : translate(latestError));
  const guest = !canControl();
  return `<section class="equipment-screen" data-no-translate lang="${lang}">
    <div class="eyebrow"><span class="eyebrow-line"></span> ${escapeHtml(ui.eyebrow)}</div>
    <h1>${escapeHtml(warning ? ui.warningTitle : ui.heading)}</h1>
    <p>${escapeHtml(warning ? ui.warningIntro : ui.intro)}</p>
    ${warning ? `<div class="equipment-warning" role="alert"><ul>${removed.map(game => `<li>${escapeHtml(name(game))}</li>`).join("")}</ul></div>`
      : supplies.length ? `<div class="equipment-list">${supplies.map(key => `<label class="equipment-check"><input type="checkbox" data-role="equipment-item" value="${key}" ${!(state.uncheckedSupplies || []).includes(key) ? "checked" : ""} ${guest ? "disabled" : ""}/><span>${escapeHtml(SUPPLY_LABELS[lang][key])}</span></label>`).join("")}</div>`
      : `<p class="equipment-no-supplies">${escapeHtml(ui.none)}</p>`}
    <p class="equipment-count">${escapeHtml(warning ? ui.remaining : ui.summary)}: <strong>${count} / ${selectedGames(state).length}</strong></p>
    ${error && !guest ? `<p class="form-error" role="alert">${escapeHtml(error)}</p>` : ""}
    ${guest ? `<p class="fine-print">${lang === "nl" ? "De host bestuurt het spel." : lang === "da" ? "Værten styrer spillet." : lang === "sv" ? "Spelvärden styr spelet." : "Your host controls the game."}</p>` :
      `<div class="equipment-actions">${button(warning ? ui.warningBack : ui.back, warning ? "back-equipment" : "back-equipment-setup", "outline")}${button(warning ? ui.warningContinue : ui.continue, warning ? "begin-without-games" : "confirm-equipment", "primary")}</div>`}
  </section>`;
}

function scoreboard() {
  return `<div class="scoreboard" aria-label="Scoreboard">${state.teams.map((team, index) => `<div class="score-tile ${index === state.turnIndex ? "is-active" : ""}">
    <div class="score-team"><span class="score-team-dot"></span>${escapeHtml(team.name)} ${index === state.turnIndex ? '<span class="turn-flag">TURN</span>' : ""}</div>
    <div class="score-bottom"><strong>${team.score}</strong><span>${team.players.length} ${team.players.length === 1 ? "PLAYER" : "PLAYERS"}</span></div>
  </div>`).join("")}</div>`;
}

function optionList(teams, selected) {
  return teams.map((team) => `<option value="${escapeHtml(team.id)}" ${team.id === selected ? "selected" : ""}>${escapeHtml(team.name)}</option>`).join("");
}

function playerOptionList(players, selected) {
  return players.map((name, index) => `<option value="${index}" ${index === selected ? "selected" : ""}>${escapeHtml(name)}</option>`).join("");
}

function twoPlayerBattlePairFields(team, pair, side, editable) {
  const selected = Array.isArray(pair) && pair.length === 2 ? pair : [0, 1];
  // Two-player teams have nothing to configure; a three-player team can
  // choose which two take part, but never the same player twice.
  if (!editable || team.players.length <= 2) return `<small>${selected.map(i => escapeHtml(team.players[i] || team.players[0])).join(" · ")}</small>`;
  return `<div class="no-e-pair-selects">${selected.map((selectedIndex, slot) =>
    `<label>Player ${slot+1}<select data-role="no-e-${side}-${slot}" aria-label="${side} player ${slot+1}">${team.players.map((name, idx) =>
      `<option value="${idx}" ${idx === selectedIndex ? "selected" : ""} ${idx === selected[1-slot] ? "disabled" : ""}>${escapeHtml(name)}</option>`).join("")}</select></label>`).join("")}</div>`;
}

function matchupCard(mode) {
  if (currentGame().id === "simon-says") {
    const copy = simonSaysCopy(state.language);
    const caller = activeTeam().players[state.currentRound.soloPlayerIndex ?? 0];
    return `<div class="match-card" data-no-translate><div class="card-overline">${escapeHtml(copy.caller)}</div><h3>${escapeHtml(nameForDisplay(caller))}</h3></div>`;
  }
  if (mode === "coop") return `<div class="match-card"><div class="card-overline">WHO PLAYS?</div><h3>All in, together.</h3><p>${state.language === "nl" ? `Elke teamgenoot van <strong>${escapeHtml(activeTeam().name)}</strong> werkt samen om een punt te verdienen. Geen verdedigend team in deze ronde.` : `Every member of <strong>${escapeHtml(activeTeam().name)}</strong> works toward the same point. No defending team in this round.`}</p><div class="people-pills">${activeTeam().players.map((name) => `<span>${escapeHtml(name)}</span>`).join("")}</div></div>`;
  if (mode === "solo") {
    if (state.format === "single") return `<div class="match-card"><div class="card-overline">WHO PLAYS?</div><h3>${escapeHtml(activeTeam().name)} plays alone.</h3><p>${state.language === "nl" ? `Geen tegenstander(s) deze ronde. ${escapeHtml(activeTeam().name)} moet het doel behalen om een punt te scoren. Een tegenstander mag de antwoorden controleren.` : `No defender competes in this round. ${escapeHtml(activeTeam().name)} must meet the listed target to earn the point. Anyone else may check the answers but cannot score.`}</p></div>`;
    const canChoose = canControl() && (currentGame().id === "no-e-parade" || (!state.timerRunning && !state.currentRound.revealUsed && !state.currentRound.promptVisible));
    const chosen = state.currentRound.soloPlayerIndex ?? 0;
    return `<div class="match-card"><div class="card-overline">WHO PLAYS?</div><h3>${currentGame().id === "no-e-parade" ? "One player. Word chain without E." : currentGame().id === "dictionary-definitions" ? "One player. Five definitions." : "One player. Six questions."}</h3><p>${currentGame().id === "no-e-parade" ? (state.language === "nl" ? `Eén speler van <strong>${escapeHtml(activeTeam().name)}</strong> noemt zelf de woorden. Teamgenoten helpen niet.` : state.language === "da" ? `Én spiller fra <strong>${escapeHtml(activeTeam().name)}</strong> siger selv ordene uden hjælp.` : `One player from <strong>${escapeHtml(activeTeam().name)}</strong> names the words alone.`) : `${state.language === "nl" ? `Eén speler van <strong>${escapeHtml(activeTeam().name)}</strong> beantwoordt de vragen alleen.` : `One member of <strong>${escapeHtml(activeTeam().name)}</strong> answers alone.`} ${state.language === "nl" ? "Teamgenoten mogen niet helpen. Er doet geen verdedigend team mee." : "Teammates must not help; no defending team participates."}`}</p>${canChoose ? `<label class="match-label">Choose the player<select aria-label="Solo player" data-role="solo-player">${playerOptionList(activeTeam().players, chosen)}</select></label>` : `<div class="people-pills"><span>${escapeHtml(activeTeam().players[chosen])}</span></div>`}</div>`;
  }
  const m = state.currentRound.matchup;
  const defender = defenderTeam();
  const opponents = allowedDefenders(state, currentGame());
  const assigned = m.method === "assigned";
  const editable = canControl() && !state.currentRound.rhymeFinished && !assigned && (clockMode(currentGame()) === "none" || !(state.timerRunning || state.currentRound.revealUsed || state.currentRound.promptVisible));
  const single = state.format === "single";
  const judgeGame = ["headline-teams", "staring-contest", "dance-competition"].includes(currentGame().id);
  const neutralJudge = judgeGame ? state.teams.find((team) => team.id !== activeTeam().id && team.id !== defender.id) : null;
  const noETwoVersus = ["no-e-parade", "word-length-staircase"].includes(currentGame().id) && mode === "battle"
    ? `<div class="match-versus no-e-2v2"><div><span>ACTIVE TEAM</span><strong>${escapeHtml(activeTeam().name)}</strong>${twoPlayerBattlePairFields(activeTeam(), m.activePairIndices, "active", editable)}</div><span class="versus-symbol">VS</span><div><span>DEFENDERS</span><strong>${escapeHtml(defender.name)}</strong>${twoPlayerBattlePairFields(defender, m.defenderPairIndices, "defender", editable)}</div></div>`
    : null;
  return `<div class="match-card"><div class="card-overline">THE MATCHUP <span class="method-badge">${assigned ? "✧ APP ASSIGNED" : "✎ PLAYER CHOICE"}</span></div>
    <h3>${single || mode === "duel" ? "One player. One rival." : ["rebus", "dictionary-definitions", "no-e-parade", "word-length-staircase"].includes(currentGame().id) ? "Two players per team: 2v2." : "Team versus team."}</h3>
    <p>${assigned ? "The app selected this matchup." : single ? `The active player, ${escapeHtml(activeTeam().name)}, chooses an opponent.` : mode === "duel" ? (state.language === "nl" ? `Het actieve team, ${escapeHtml(activeTeam().name)}, kiest zowel zijn eigen speler als zijn tegenstander.` : `The active team, ${escapeHtml(activeTeam().name)}, chooses BOTH its own player and the opposing player.`) : `The active team, ${escapeHtml(activeTeam().name)}, chooses its defending team.`}</p>
    ${editable ? `<label class="match-label">Defending team<select data-role="defender-team">${optionList(opponents, defender.id)}</select></label>` : ""}
    ${mode === "duel" ? `<div class="match-versus"><div><span>ACTIVE PLAYER</span>${!editable || single ? `<strong>${escapeHtml(activeTeam().players[m.activePlayerIndex])}</strong>` : `<select aria-label="Active player" data-role="active-player">${playerOptionList(activeTeam().players, m.activePlayerIndex)}</select>`}</div><span class="versus-symbol">VS</span><div><span>DEFENDER</span>${!editable || single ? `<strong>${escapeHtml(defender.players[m.defenderPlayerIndex])}</strong>` : `<select aria-label="Defending player" data-role="defender-player">${playerOptionList(defender.players, m.defenderPlayerIndex)}</select>`}</div></div>` : noETwoVersus || `<div class="match-versus"><div><span>ACTIVE TEAM</span><strong>${escapeHtml(activeTeam().name)}</strong><small>${["rebus", "dictionary-definitions", "no-e-parade", "word-length-staircase"].includes(currentGame().id) && mode === "battle" ? "Select any TWO players; third sits out" : activeTeam().players.map(escapeHtml).join(" · ")}</small></div><span class="versus-symbol">VS</span><div><span>DEFENDERS</span><strong>${escapeHtml(defender.name)}</strong><small>${["rebus", "dictionary-definitions", "no-e-parade", "word-length-staircase"].includes(currentGame().id) && mode === "battle" ? "Select any TWO players; third sits out" : defender.players.map(escapeHtml).join(" · ")}</small></div></div>`}
    ${["rebus", "dictionary-definitions", "no-e-parade", "word-length-staircase"].includes(currentGame().id) && mode === "battle" && state.language !== "nl" ? `<p class="neutral-judge">✦ 2v2: Each team selects exactly TWO participating players. If a team has three players, the third must sit out and may not suggest answers.</p>` : ""}
    ${judgeGame && (neutralJudge || state.language !== "nl" || currentGame().id === "dance-competition") ? `<p class="neutral-judge">${neutralJudge ? `⚖ Neutral judge: <strong>${escapeHtml(neutralJudge.name)}</strong> ${currentGame().id === "staring-contest" ? "watches for the first blink." : currentGame().id === "dance-competition" ? "judges which dancer wins." : "decides which headline wins each situation."}` : currentGame().id === "staring-contest" ? "⚖ No neutral team: both sides decide fairly who blinked first; replay disputes." : currentGame().id === "dance-competition" ? "⚖ No neutral team: non-dancing teammates from both teams judge fairly together." : "⚖ No neutral team: both sides decide together. Disagreements count as ties."}</p>` : ""}
    <p class="level-match-note" data-no-translate>${escapeHtml(nameForDisplay(activeTeam().name))}: ${escapeHtml(levelText(activeTeam().level))}<br/>${escapeHtml(nameForDisplay(defender.name))}: ${escapeHtml(levelText(defender.level))}</p>
    <div class="defense-note" ${state.language === "da" ? "data-no-translate" : ""}>${state.language === "nl" ? "🛡 Het verdedigende team kan het punt voorkomen, maar nooit verdienen." : state.language === "da" ? (single ? "🛡 Modstanderen kan forhindre den aktive spiller i at få point, men kan ikke selv få point på denne tur." : "🛡 Modstanderholdet kan forhindre det aktive hold i at få point, men kan ikke selv få point på denne tur.") : "🛡 The defending side can stop the point, but never earn one this turn."}</div>
  </div>`;
}

function clockInstruction(game, round) {
  if (WORD_DUEL_IDS.has(game.id)) {
    const { active, defender } = game.id === "no-e-parade" ? noETurnSeconds(round) : { active: 5, defender: 5 };
    return wordDuelUi(state.language).time(active, defender);
  }
  if (game.id === "simon-says") return simonSaysCopy(state.language).clock;
  // Danish timing instructions are complete sentences rather than literal
  // word-by-word translations. Keep the solo/team and memory-stage wording
  // consistent with the selected format and actual timer behavior.
  if (game.id === "word-length-staircase") {
    const seconds = 5;
    return state.language === "nl" ? `GEEN TIMER NODIG. Tel zelf ${seconds} seconden per beurt; er is geen speelkaart.`
      : state.language === "da" ? `INGEN TIMER NØDVENDIG. Tæl selv ${seconds} sekunder pr. tur; der er intet spilkort.`
      : `NO TIMER NEEDED. Count ${seconds} seconds per spoken turn; no game card is used.`;
  }
  if (game.id === "paper-plane-flight") {
    return state.language === "nl" ? "TIMER NODIG: 150 seconden. Start de timer voordat je de vliegtuigjes gaat vouwen. Geen speelkaart."
      : state.language === "da" ? "TIMER NØDVENDIG: 150 sekunder. Start timeren, før I folder flyene. Intet spilkort."
      : "CLOCK NEEDED: 150 seconds. Start the timer before folding the planes. No game card.";
  }
  if (state.language === "da") {
    if (clockMode(game) === "none") return game.id === "reaction-rules"
      ? "INGEN TIMER NØDVENDIG."
      : "INGEN TIMER NØDVENDIG. Følg reglerne på spilkortet.";
    if (clockMode(game) === "staged") return game.id === "digit-duel"
      ? "Tryk på »Start hukommelsesleg«: 20 sekunder til at huske cifrene → 30 sekunder til at skrive cifrene ned fra hukommelsen. Faserne skifter automatisk."
      : "Tryk på »Start hukommelsesleg«: 25 sekunder til at huske ordene → 90 sekunder til at skrive ordene ned fra hukommelsen. Faserne skifter automatisk.";
    return `TIMER NØDVENDIG: ${round.duration} sekunder. ${game.requiresTimerBeforeReveal
      ? "START timeren, før du åbner spilkortet."
      : state.format === "single" ? "Start timeren, når du er klar til at spille." : "Start timeren, når holdet er klar til at spille."}`;
  }
  if (clockMode(game) === "none") return state.language === "nl" && game.id === "reaction-rules" ? "GEEN TIMER NODIG." : state.language === "nl" ? "GEEN TIMER NODIG. Volg de regels op de speelkaart." : "NO MAIN CLOCK NEEDED. Follow the spoken-turn rules; nothing needs to be started.";
  if (clockMode(game) === "staged") {
    if (state.language === "nl" && game.id === "digit-duel") return "Druk op ‘Begin geheugenspel’: 20 seconden om de cijfers te onthouden → 30 seconden om vanuit het geheugen de cijfers op te schrijven. De fases wisselen automatisch.";
    if (state.language === "nl" && game.id === "word-recall-battle") return "Druk op ‘Begin geheugenspel’: 25 seconden om de woorden te onthouden → 90 seconden om de woorden vanuit het geheugen op te schrijven. De fases wisselen automatisch.";
    return `CLOCK NEEDED. Press Start: ${game.stages.map((s) => `${s.seconds}s ${s.label.toLowerCase()}`).join(" → ")}. The stages switch automatically. No 150-second timer.`;
  }
  return state.language === "nl" ? `TIMER NODIG: ${round.duration} seconden. ${game.requiresTimerBeforeReveal ? "START de timer voordat je de speelkaart opent." : "Begin wanneer je team klaar is om te spelen."}` : `CLOCK NEEDED: ${round.duration} seconds. ${game.requiresTimerBeforeReveal ? "START the timer BEFORE revealing the game card." : "Start when your team is ready to play."}`;
}

function timerPanel(game, compact = false) {
  const round = state.currentRound;
  const mode = clockMode(game);
  if (WORD_DUEL_IDS.has(game.id)) return `<div class="${compact ? "fullscreen-clock" : "timer-card no-clock-card"}"><p data-no-translate>${escapeHtml(clockInstruction(game, round))}</p></div>`;
  if (mode === "none") return `<div class="${compact ? "fullscreen-clock" : "timer-card no-clock-card"}"><strong>◷ NO CLOCK NEEDED</strong><p>${["word-length-staircase"].includes(game.id)
    ? (state.language === "nl" ? `Geen app-timer of speelkaart. Tel per beurt ${5} seconden.` : state.language === "da" ? `Ingen app-timer eller spilkort. Tæl ${5} sekunder pr. tur.` : `No app timer or game card. Count ${5} seconds per turn.`)
    : state.language === "nl" ? (game.id === "reaction-rules" ? "" : "Volg de regels op de speelkaart.") : "Follow the game-card rules. There is no countdown for this challenge."}</p></div>`;
  const length = stageLength(game, round);
  const stageLabel = game.id === "text-memory" ? ({en:"READING TIME",nl:"LEESTIJD",da:"LÆSETID",sv:"LÄSTID"})[state.language] : mode === "staged" ? `STAGE ${round.stageIndex + 1} OF ${game.stages.length}: ${game.stages[round.stageIndex].label}` : `${round.duration}-SECOND CHALLENGE`;
  const label = game.id === "text-memory" ? (round.timerExpired ? ({en:"Reading finished",nl:"Leestijd voorbij",da:"Læsetiden er slut",sv:"Lästiden är slut"})[state.language] : state.timerRunning ? ({en:"Reading…",nl:"Aan het lezen…",da:"Læser…",sv:"Läser…"})[state.language] : ({en:"Start reading",nl:"Begin met lezen",da:"Begynd at læse",sv:"Börja läsa"})[state.language]) : round.timerExpired ? "Time's up ✓" : state.timerRunning ? mode === "staged" ? "Timer running…" : "Pause timer" : round.revealUsed && mode === "staged" ? "Resume writing timer ▶" : state.timerRemaining === length ? mode === "staged" ? "Start memory challenge ↗" : "Start timer ↗" : "Resume timer ▶";
  const action = state.timerRunning && mode === "standard" ? "pause-timer" : "start-timer";
  const disabled = round.timerExpired || (state.timerRunning && (mode === "staged" || game.id === "text-memory"));
  return `<div class="${compact ? "fullscreen-clock" : "timer-card"}"><div class="card-overline">${escapeHtml(stageLabel)}</div><div class="timer-disc" style="--progress:${((length - state.timerRemaining) / length * 100).toFixed(1)}%"><span class="timer-value">${formatTime(state.timerRemaining)}</span><small>MIN : SEC</small></div>${canControl() ? `<div class="timer-controls">${button(label, action, state.timerRunning && mode === "standard" ? "outline" : "primary", "full", disabled)}</div>` : `<span class="guest-timer-label">Only the host controls this timer.</span>`}</div>`;
}

function yesNoHintPanel(prompt, round) {
  const copy = yesNoUi(state.language), used = round.hintsUsed || 0;
  const allowed = state.timerRunning && !round.timerExpired && round.revealUsed && used < 3;
  return `<section class="yes-no-hints" data-no-translate aria-label="${escapeHtml(copy.title)}"><h3>${escapeHtml(copy.title)}</h3><p>${escapeHtml(copy.used(used))}</p>${used ? `<ol aria-live="polite">${(prompt.hints || []).slice(0, used).map(hint => `<li>${escapeHtml(hint)}</li>`).join("")}</ol>` : `<p>${escapeHtml(copy.ready)}</p>`}${used < 3 && canControl() ? button(copy.button, "yes-no-hint", "outline", "", !allowed) : used === 3 ? `<p>${escapeHtml(copy.done)}</p>` : ""}</section>`;
}

function challengeCard(game, fullScreen = false) {
  if(game.id === "text-memory") {
    const r=state.currentRound,c=currentContent(),p=c.prompts[r.promptIndex],l=state.language;
    const words=({en:["Text Memory","Normal","Funny","Start reading","Questions","Reveal answers","Story type"],nl:["Tekstgeheugen","Gewoon","Grappig","Begin met lezen","Vragen","Toon antwoorden","Soort verhaal"],da:["Teksthukommelse","Almindelig","Sjov","Begynd at læse","Spørgsmål","Vis svar","Historietype"],sv:["Textminne","Vanlig","Rolig","Börja läsa","Frågor","Visa svar","Typ av berättelse"]})[l];
    return `<article class="challenge-card" data-no-translate><div class="challenge-name-row"><h2>${words[0]}</h2><button type="button" class="example-help-icon" data-action="open-example" title="${escapeHtml(exampleUi(l).icon)}" aria-label="${escapeHtml(exampleUi(l).icon)}" aria-haspopup="dialog">?</button></div><p>${escapeHtml(c.description)}</p><p>${escapeHtml(c.win)}</p>${canControl()&&!r.revealUsed?`<label>${words[6]} <select data-role="style"><option value="normal" ${r.style==='normal'?'selected':''}>${words[1]}</option><option value="goofy" ${r.style==='goofy'?'selected':''}>${words[2]}</option></select></label>`:''}${r.promptVisible&&state.timerRunning&&!r.timerExpired?`<div class="prompt-text">${escapeHtml(p.text)}</div>`:''}${r.timerExpired?`<h3>${words[4]}</h3><div class="prompt-text">${escapeHtml(p.questions).replace(/\n/g,'<br>')}</div>${canControl()?button(words[5],"toggle-answer","outline"):''}${r.answerVisible?`<div class="answer-box">${escapeHtml(p.answer).replace(/\n/g,'<br>')}</div>`:''}`:''}</article>`;
  }
  const category = categoryById(game.category);
  const round = state.currentRound;
  const mode = round.mode;
  const content = currentContent();
  const prompt = content.prompts[round.promptIndex];
  const promptText = escapeHtml(prompt?.text || "").replace(/\n/g, "<br/>");
  // Only the clue-giver may see these five secret answers. The structured
  // pairs are already localized in displayDenmarkPrompt(), not auto-translated.
  const guessingCard = game.id === "guessing-the-word";
  const guessingCardText = guessingCard && prompt?.pairs?.length === 5
    ? `<div class="guessing-pairs">${prompt.pairs.map(({word, forbidden}, i) => `<div class="guessing-pair"><span class="guessing-number">${i+1}</span><div><small>${state.language === "nl" ? "TE RADEN WOORD" : state.language === "da" ? "ORD DER SKAL GÆTTES" : state.language === "sv" ? "ORD ATT GISSA" : "WORD TO GUESS"}</small><strong>${escapeHtml(word)}</strong></div><div class="guessing-forbidden"><small>${state.language === "nl" ? "VERBODEN HINT" : state.language === "da" ? "FORBUDT HINT" : state.language === "sv" ? "FÖRBJUDET ORD" : "FORBIDDEN CLUE"}</small><strong>${escapeHtml(forbidden)}</strong></div></div>`).join("")}</div>`
    : game.id === "animal-sounds" ? animalAudioCard(prompt,state.language,round.timerExpired || !state.timerRunning || round.answerVisible) : promptText;
  const danishExclusiveCard = state.language === "sv" || Boolean(prompt?.danishExclusive || prompt?.dutchExclusive || prompt?.localizedCard || prompt?.dictionaryCard);
  const localizedPuzzle = danishExclusiveCard || ["nl", "da"].includes(state.language) && ["rebus", "codebreaker", "riddle-round", "dance-competition", "no-e-parade"].includes(game.id);
  const answerText = escapeHtml(prompt?.answer || "").replace(/\n/g, "<br/>");
  const staged = clockMode(game) === "staged";
  const untimed = clockMode(game) === "none";
  const mustStart = game.requiresTimerBeforeReveal && !state.timerRunning;
  const timed = !staged && Number.isInteger(content.previewSeconds);
  const expired = timed && round.revealUsed && !round.promptVisible;
  const levelLocked = !canControl() || WORD_DUEL_IDS.has(game.id) || (!untimed && (round.revealUsed || state.timerRunning || round.timerExpired || round.promptVisible));
  const levelPicker = hasDifficulty(game) ? `<label class="variant-label">CHOOSE DIFFICULTY <select aria-label="Difficulty level" data-role="difficulty" ${levelLocked ? "disabled" : ""}>${LEVELS.map((level) => `<option value="${level.id}" data-no-translate ${level.id === round.difficulty ? "selected" : ""} ${!isLevelAllowedForGame(game, level.id) ? "disabled" : ""}>${levelLabel(level.id, state.language, false, !isLevelAllowedForGame(game, level.id))}</option>`).join("")}</select></label>` : "";
  const stylePicker = GAME_STYLES[game.id] ? `<label class="variant-label">CHOOSE SITUATIONS <select aria-label="Headline style" data-role="style" ${levelLocked ? "disabled" : ""}><option value="goofy" ${round.style === "goofy" ? "selected" : ""}>Goofy</option><option value="normal" ${round.style === "normal" ? "selected" : ""}>Normal / everyday</option></select></label>` : "";
  const timerWarning = mustStart ? `<p class="reveal-warning">${state.language === "nl" ? `⏱ Start de timer van ${round.duration} seconden voordat je de speelkaart opent.` : `⏱ Start the ${round.duration}-second timer before revealing this card.`}</p>` : "";
  const previewWarning = timed ? `<p class="reveal-note">${state.language === "nl" ? `De gekozen spelers krijgen <strong>${content.previewSeconds} seconden</strong> de tijd om de omschrijving van de tekening te bestuderen. Daarna verdwijnt de speelkaart automatisch. ${game.allowRevealReset ? "Als er iets fout gaat, gebruik dan de resetknop om de tijd te resetten." : "Je kunt de speelkaart niet opnieuw openen."}` : `The selected players get <strong>${content.previewSeconds} seconds</strong> to study the card. It then hides automatically. ${game.allowRevealReset ? "If something goes wrong, use the confirmed re-view option to restart both clocks." : "You cannot reveal it again."}`}</p>` : content.alwaysVisible ? `<p class="reveal-note">${state.language === "nl" ? "Op dit niveau mogen de gekozen spelers de omschrijving tijdens het tekenen blijven bekijken. Teamgenoten mogen niet helpen." : "At this level, the selected players may keep the card visible while drawing. Teammates may not help."}</p>` : "";
  const previewCountdown = timed && round.promptVisible ? `<div class="reveal-countdown" role="timer">Card hides in <strong class="reveal-seconds">${round.revealRemaining ?? content.previewSeconds}</strong> seconds</div>` : "";
  const buttonLabel = expired ? "Card viewed ✓" : round.promptVisible ? timed ? "Card is visible" : "Hide game card" : timed ? `Reveal for ${content.previewSeconds} seconds` : "Reveal game card";
  const mustFinishToAnswer = ["word-recall-battle", "digit-duel", "rebus", "riddle-round", "dictionary-definitions", "odd-clue-out", "animal-sounds"].includes(game.id) || game.id.startsWith("topic-trivia-");
  const answerAllowed = game.id === "rhyme-rally" ? Boolean(round.rhymeFinished) : !mustFinishToAnswer || round.timerExpired;
  const finishAndCheck = canControl() && ["rebus", "riddle-round", "dictionary-definitions", "animal-sounds"].includes(game.id) || canControl() && game.id.startsWith("topic-trivia-");
  const finishAndCheckButton = finishAndCheck && round.promptVisible && !round.timerExpired ? button("✓ Finish attempt & reveal answers", "finish-and-reveal", "outline") : "";
  const answerButton = canControl() && prompt?.answer && answerAllowed ? button(round.answerVisible ? "Hide answers" : "Reveal answers", "toggle-answer", "text") : "";
  const revealButton = !canControl() || untimed || staged ? "" : button(buttonLabel, "toggle-prompt", "outline", "", mustStart || (timed && round.revealUsed) || round.timerExpired);
  const redoButton = canControl() && game.allowRevealReset && round.revealUsed ? button("↺ Re-view card (reset both timers)", "reset-reveal", "text") : "";
  const restartMemoryButton = canControl() && ["digit-duel", "word-recall-battle"].includes(game.id) && round.revealUsed ? button("↺ Restart memory challenge", "reset-memory", "text") : "";
  const shapeReviewButton = canControl() && game.id === "shape-copy" && round.timerExpired ? button(round.answerVisible ? "Hide original shape" : "Show original shape", "toggle-answer", "text") : "";
  const defenderCanHaveOwnQuestion = (["quickfire-facts", "trivia-board", "word-recall-battle", "dictionary-definitions"].includes(game.id) || game.id.startsWith("topic-trivia-")) && !["coop", "solo"].includes(mode) && Boolean(defenderTeam());
  const possibleDefenderPrompt = defenderCanHaveOwnQuestion ? defenderPrompt() : null;
  const sharedTopicTrivia = (game.id.startsWith("topic-trivia-") || game.id === "dictionary-definitions") && round.difficulty === defenderTeam()?.level;
  const defenderDifferentQuestions = defenderCanHaveOwnQuestion && !sharedTopicTrivia && possibleDefenderPrompt?.text !== prompt?.text;
  const defenderQ = defenderDifferentQuestions ? possibleDefenderPrompt : null;
  return `<article class="challenge-card ${fullScreen ? "challenge-fullscreen" : ""}">
    <div class="challenge-top"><span class="mode-pill mode-${mode}" ${game.id === "simon-says" ? "data-no-translate" : ""}>${escapeHtml(game.id === "simon-says" ? simonSaysCopy(state.language).mode : MODE_NAMES[mode])}</span><span class="equipment">✎ ${escapeHtml(content.equipment || game.equipment)}</span>${fullScreen ? `${canControl() ? button("↷ Skip question", "skip-challenge", "outline") : ""}${button("✕ Exit fullscreen", "exit-fullscreen", "outline")}` : button(game.noGameCard ? "⛶ Fullscreen rules" : "⛶ Fullscreen card", "enter-fullscreen", "outline")}</div>
    <div class="challenge-identity"><span class="challenge-cat-icon color-${category.color}">${escapeHtml(category.icon)}</span><div class="challenge-name-block"><div class="challenge-category">${escapeHtml(category.name)}</div><div class="challenge-name-row"><h2>${escapeHtml(game.name)}</h2>${EXAMPLE_GAME_IDS.includes(game.id) ? `<button type="button" class="example-help-icon" data-action="open-example" title="${escapeHtml(exampleUi(state.language).icon)}" aria-label="${escapeHtml(exampleUi(state.language).icon)}" aria-haspopup="dialog">?</button>` : ""}</div></div></div>
    ${levelPicker || stylePicker ? `<div class="variant-picker">${levelPicker}${stylePicker}<small data-no-translate>${escapeHtml(WORD_DUEL_IDS.has(game.id) ? ({en:"Levels come from the matched players’ setup.",nl:"De niveaus komen uit de instellingen van de gekoppelde spelers.",da:"Niveauerne følger de valgte spilleres opsætning.",sv:"Nivåerna följer de matchade spelarnas inställningar."})[state.language || "en"] : defaultLevelNote(untimed))}</small></div>` : ""}
    <div class="clock-rule"><strong>◷ CLOCK INSTRUCTIONS</strong><p ${state.language === "da" || game.id === "simon-says" || WORD_DUEL_IDS.has(game.id) ? "data-no-translate" : ["word-length-staircase", "no-e-parade", "paper-plane-flight"].includes(game.id) && state.language === "nl" ? "data-no-translate" : ""}>${escapeHtml(clockInstruction(game, round))}</p></div>
    ${fullScreen ? timerPanel(game, true) : ""}
    <p class="challenge-description" ${["nl", "da", "sv"].includes(state.language) ? "data-no-translate" : ""}>${escapeHtml(content.description)}</p>
    <div class="win-box"><span class="win-icon">★</span><div><strong>HOW TO WIN THE POINT</strong><p ${["nl", "da", "sv"].includes(state.language) ? "data-no-translate" : ""}>${escapeHtml(content.win)}</p></div></div>
    ${game.id === "guess-with-yes-no" ? yesNoHintPanel(prompt, round) : ""}
    ${game.id === "last-letter-duel" ? `<p class="reveal-note" data-no-translate>${escapeHtml(wordDuelUi(state.language).categoryLevel(content.categoryLevel))}</p>` : ""}
    ${game.id === "no-e-parade" ? `<div class="prompt-text" data-no-translate>${promptText}</div>` : ""}
    ${game.noGameCard ? "" : `<div class="prompt-section"><div class="prompt-heading"><span>GAME CARD</span><small>${round.promptVisible ? "Card is showing" : expired ? "Viewing time is over" : "Open when ready"}</small></div>
      ${timerWarning}${previewWarning}${previewCountdown}
      ${guessingCard ? `<p class="guessing-secret-notice" data-no-translate>${state.language === "sv" ? "HEMLIGT KORT. Bara den som förklarar får se orden. Be de andra att titta bort innan du visar kortet." : state.language === "nl" ? "GEHEIME KAART: Alleen de omschrijver mag de woorden zien. Laat de raders wegkijken voordat je de kaart opent." : state.language === "da" ? "HEMMELIGT KORT: Kun den, der giver ledetråde, må se ordene. Gætterne skal se væk, før kortet vises." : "SECRET CARD: Only the clue-giver may see these words. Guessers must look away before revealing."}</p>` : ""}
      ${game.id === "guess-with-yes-no" ? `<p class="guessing-secret-notice" data-no-translate>${state.language === "sv" ? "HEMLIGT KORT. Bara den som svarar ja eller nej får se kortet. Alla som gissar tittar bort." : state.language === "nl" ? "GEHEIME KAART: Alleen de speler die ja of nee antwoordt, mag de kaart zien. De raders kijken weg." : state.language === "da" ? "HEMMELIGT KORT: Kun spilleren, der svarer ja eller nej, må se kortet. Gætterne kigger væk." : "SECRET CARD: Only the teammate answering yes or no may see the secret thing. Guessers must look away."}</p>` : ""}
      ${game.id === "blind-shape-builder" ? `<p class="guessing-secret-notice" data-no-translate>${state.language === "sv" ? "Den som ritar blundar. Bara den som ger instruktionerna får se kortet." : state.language === "nl" ? "DE TEKENAAR HOUDT DE OGEN DICHT: Alleen de voorlezer kijkt op de kaart." : state.language === "da" ? "TEGNEREN HOLDER ØJNENE LUKKEDE: Kun oplæseren ser kortet." : "DRAWER KEEPS THEIR EYES CLOSED: Only the reader looks at the card."}</p>` : ""}
      ${round.promptVisible ? `<div class="prompt-text" ${localizedPuzzle ? "data-no-translate" : ""}>${defenderDifferentQuestions ? `<div class="prompt-team-label" data-no-translate>${escapeHtml(nameForDisplay(activeTeam().name))} · ${escapeHtml(levelText(round.difficulty))}</div>` : ""}${guessingCardText}</div>${defenderDifferentQuestions ? `<div class="prompt-text defender-prompt" ${danishExclusiveCard || defenderQ?.localizedCard ? "data-no-translate" : ""}><div class="prompt-team-label" data-no-translate>${escapeHtml(nameForDisplay(defenderTeam().name))} · ${escapeHtml(levelText(defenderTeam().level))}</div>${escapeHtml(defenderQ?.text || "").replace(/\n/g,"<br/>")}</div>` : ""}` : `<div class="prompt-closed"><span>▧</span><p>${expired || staged && round.revealUsed ? "The secret card is hidden. Continue from memory until the clock finishes." : staged ? "Press Start memory challenge: the secret card will show automatically for the first timed stage." : "Some cards contain secret clues. Only the correct player should peek."}</p></div>`}
      <div class="prompt-buttons">${revealButton}${redoButton}${restartMemoryButton}${finishAndCheckButton}${answerButton}${shapeReviewButton}</div>
      ${prompt?.answer && round.answerVisible && answerAllowed ? `<div class="answer-box"><strong data-no-translate>${game.id === "rhyme-rally" ? escapeHtml(wordDuelUi(state.language).bank) : (state.language === "nl" ? "ANTWOORDEN" : state.language === "da" ? "SVAR" : state.language === "sv" ? "SVAR" : "ANSWER KEY")}</strong><div ${localizedPuzzle ? "data-no-translate" : ""}>${answerText}</div>${game.id === "rhyme-rally" ? `<p data-no-translate>${escapeHtml(wordDuelUi(state.language).note)}</p>` : ""}${game.id === "animal-sounds" ? animalAudioCredits(state.language) : ""}</div>` : ""}
      ${defenderQ?.answer && round.answerVisible ? `<div class="answer-box"><strong>${escapeHtml(defenderTeam().name)} ANSWER KEY</strong><div ${danishExclusiveCard ? "data-no-translate" : ""}>${escapeHtml(defenderQ.answer).replace(/\n/g,"<br/>")}</div></div>` : ""}
      ${game.id === "shape-copy" && round.timerExpired && round.answerVisible ? `<div class="answer-box"><strong>ORIGINAL SHAPE REFERENCE</strong><div>${promptText}</div></div>` : ""}
    </div>`}
  </article>`;
}

function recentHistory() {
  if (!state.history.length) return `<p class="empty-history">No rounds completed yet. The story starts now.</p>`;
  return `<div class="history-list">${state.history.slice(0, 5).map((entry) => `<div class="history-row"><span class="history-status ${entry.point ? "won" : "blocked"}">${entry.point ? "✓" : "—"}</span><div><strong>${escapeHtml(entry.teamName)}</strong><small>R${entry.round} · ${escapeHtml(state.language === "sv" ? swedish(entry.gameName) : state.language === "nl" ? dutch(entry.gameName) : state.language === "da" ? danish(entry.gameName) : entry.gameName)}</small></div><b>${entry.point ? "+1" : "+0"}</b></div>`).join("")}</div>`;
}

function simonSaysVerdict() {
  const copy = simonSaysCopy(state.language);
  return `<div class="verdict-card">
    <h3 data-no-translate>${escapeHtml(copy.verdict)}</h3>
    <div class="verdict-buttons">
      <span data-no-translate>${button(copy.earned, "point-earned", "win", "full")}</span>
      ${button("× No point", "no-point", "deny", "full")}
    </div>
  </div>`;
}

function rhymeReviewControls() {
  const ui = wordDuelUi(state.language);
  return `<div class="verdict-card" data-no-translate><p>${escapeHtml(ui.review)}</p>${button(ui.next, "rhyme-next", "primary", "full")}</div>`;
}

function renderPlay() {
  const game = currentGame();
  const active = activeTeam();
  return `<div class="game-dashboard">${session?.role ? sessionControls() : ""}<div class="play-topline"><div><span class="step-label">LET THE GAMES BEGIN</span><h1>Game on<span class="headline-dot">.</span></h1></div>${canControl() ? `<div class="play-top-actions">${button("↷ Skip question", "skip-challenge", "outline")}${button("⚙ Categories", "edit-categories", "outline")}${button("↺ New game", "new-game", "text")}</div>` : `<span class="read-only-badge">GUEST VIEW · HOST CONTROLS GAME</span>`}</div>
    ${scoreboard()}
    <div class="turn-banner"><div class="turn-number">ROUND <strong>${currentCycle(state)} / ${state.roundsPerTeam}</strong><small>TURN ${state.roundNumber} OF ${totalTurns(state)}</small></div><div class="turn-divider"></div><div><span>CURRENTLY PLAYING</span><strong>${escapeHtml(active.name)}</strong></div><span class="turn-banner-icon">✳</span></div>
    <div class="game-columns"><div>${challengeCard(game)}</div><aside class="game-aside">
      ${timerPanel(game)}
      ${matchupCard(state.currentRound.mode)}
      ${canControl() ? state.currentRound.rhymeFinished ? rhymeReviewControls() : game.id === "simon-says" ? simonSaysVerdict() : `<div class="verdict-card"><div class="card-overline">THE VERDICT</div><h3>${state.language === "nl" ? `Heeft ${escapeHtml(active.name)} gewonnen?` : `Did ${escapeHtml(active.name)} win?`}</h3><p ${state.language === "da" ? "data-no-translate" : ""}>${state.language === "da" ? (state.format === "single" ? "Kun den aktive spiller kan få point. Vælg resultatet for automatisk at gå videre til næste tur." : "Kun det aktive hold kan få point. Vælg resultatet for automatisk at gå videre til næste tur.") : "Only the active team can score. Choose the outcome to switch turns automatically."}</p><div class="verdict-buttons">${button("✓ Point earned", "point-earned", "win", "full", game.id === "text-memory" && (!state.currentRound.timerExpired || !state.currentRound.answerVisible))}${button(game.id === "guessing-the-word" ? "× Disqualified / No point" : "× No point", "no-point", "deny", "full")}</div></div>` : ""}
    </aside></div>
    <div class="history-card"><div class="history-title"><h3>Round recap</h3><span>LAST ${Math.min(5, state.history.length)} RESULTS</span></div>${recentHistory()}</div>
  </div>${state.categoryDialog && canControl() ? categoryDialog() : ""}${state.fullscreenCard ? `<div class="fullscreen-backdrop" role="dialog" aria-modal="true" aria-label="Fullscreen game card"><div class="fullscreen-card-wrap">${challengeCard(game, true)}</div></div>` : ""}${state.timeUpModal && canControl() ? timeUpDialog(game) : ""}`;
}

function timeUpDialog(game) {
  const recall = game.id === "word-recall-battle";
  const digit = game.id === "digit-duel";
  const memory = recall || digit;
  return `<div class="timeup-backdrop"><section class="timeup-modal" role="alertdialog" aria-modal="true" aria-labelledby="timeup-heading"><span class="timeup-icon">⏰</span><h2 id="timeup-heading">Time's up!</h2><p>${recall ? `The 90-second writing stage is over. Stop writing, reveal the original list and count both ${state.format === "single" ? "players'" : "teams'"} correct words.` : digit ? "The 30-second writing stage has ended. Stop writing and reveal the correct digit sequence." : "The challenge clock has ended! Stop playing and check whether the active team met its winning condition."}</p>${memory ? button(digit ? "Reveal the digit answer" : "Reveal the word list", "review-answers", "primary", "full") : button("Okay, see the result", "dismiss-time-up", "primary", "full")}</section></div>`;
}

function renderResults() {
  const sorted = [...state.teams].sort((a, b) => b.score - a.score);
  const winners = sorted.filter((team) => team.score === sorted[0].score);
  const winnerName = winners.length === 1 ? winners[0].name : winners.map((team) => team.name).join(" & ");
  return `<div class="results-screen"><div class="eyebrow"><span class="eyebrow-line"></span> GAME COMPLETE · VERSION 4.33</div>
    <h1>${winners.length === 1 ? "We have a winner!" : "It's a tie!"}</h1>
    <div class="winner-card"><span>✦ FINAL RESULT ✦</span><strong>${escapeHtml(winnerName)}</strong><p>${winners.length === 1 ? "Congratulations, champions of the living room!" : "The top teams share the win."}</p></div>
    <div class="results-meta">${state.roundsPerTeam} rounds per team · ${totalTurns(state)} turns played · ${state.teams.reduce((total, team) => total + team.score, 0)} points awarded</div>
    <h2>Final scoreboard</h2><div class="results-list">${sorted.map((team, i) => `<div class="results-entry"><span>#${i + 1}</span><strong>${escapeHtml(team.name)}</strong><b>${team.score} ${team.score === 1 ? "point" : "points"}</b></div>`).join("")}</div>
    ${canControl() ? button("↺ Play another game", "play-again", "primary", "results-restart") : `<p>Ask the host to start the next game.</p>${sessionControls()}`}</div>`;
}

function categoryDialog() {
  return `<div class="modal-backdrop" role="presentation"><section class="category-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><div><span class="step-label">GAME SETTINGS</span><h2 id="modal-title">Your categories</h2></div><button class="icon-button" data-action="close-categories" aria-label="Close categories">×</button></div><p>New selections take effect after this round. Your scores stay the same.</p>${categoryTiles(true)}${button("Done ✓", "close-categories", "primary", "full")}</section></div>`;
}

function languageSwitcher() {
  const lang = ["en", "nl", "da", "sv"].includes(state.language) ? state.language : "en";
  return `<div class="lang-menu" data-no-translate>
    <button type="button" class="lang-switch-toggle" data-action="language-menu" aria-label="Change language / Verander taal / Skift sprog / Byt språk" aria-expanded="${languageMenuOpen}">🌐 <strong>${lang.toUpperCase()}</strong> ▾</button>
    ${languageMenuOpen ? `<div class="lang-switch-options" role="group" aria-label="Choose language">
      ${[["en","English"],["nl","Nederlands"],["da","Dansk"],["sv","Svenska"]].map(([code,name])=>`<button type="button" class="lang-switch-option ${lang===code ? "active" : ""}" data-action="set-device-language" data-lang="${code}" aria-pressed="${lang===code}">${name} ${lang===code ? "✓" : ""}</button>`).join("")}
    </div>` : ""}
  </div>`;
}

function skipConfirmationDialog() {
  const lang = state.language;
  const title = lang === "nl" ? "Uitdaging overslaan?" : lang === "da" ? "Spring opgaven over?" : "Skip this challenge?";
  const detail = lang === "nl" ? "Je blijft aan de beurt en je niveau en punten blijven hetzelfde. Je krijgt een andere uitdaging. Alleen als er maar één spel is geselecteerd, krijg je een andere vraag uit dat spel."
    : lang === "da" ? "Du beholder din tur, dit niveau og dine point. Du får en anden udfordring. Hvis kun ét spil er valgt, får du et andet spørgsmål fra det spil."
    : "Your team keeps its turn, proficiency and score. You will get a different challenge. If only one game is enabled, a different question from that game is chosen.";
  return `<div class="skip-backdrop" role="presentation"><section class="skip-dialog" role="alertdialog" aria-modal="true" aria-labelledby="skip-dialog-title">
    <span class="skip-icon">↷</span><h2 id="skip-dialog-title">${title}</h2><p>${detail}</p>
    <div class="skip-actions"><button type="button" class="btn btn-outline" data-action="cancel-skip">${lang === "nl" ? "Annuleren" : lang === "da" ? "Annuller" : "Cancel"}</button>
      <button type="button" class="btn btn-primary" data-action="confirm-skip">${lang === "nl" ? "Ja, sla deze uitdaging over" : lang === "da" ? "Ja, spring opgaven over" : "Yes, skip this challenge"}</button></div>
  </section></div>`;
}

function exampleDialog() {
  if (!examplePopup || state.screen !== "play" ||
      currentGame()?.id !== examplePopup.gameId || state.roundNumber !== examplePopup.roundNumber) return "";
  const ui = exampleUi(state.language);
  const e = workedExample(examplePopup.gameId, state.language, {
    ...state.currentRound,
    difficulty: state.currentRound?.difficulty,
    mode: state.currentRound?.mode,
    format: state.format,
  });
  if (!e) return "";
  const lines = (value) => escapeHtml(value).replace(/\n/g, "<br>");
  const noGameCardExample = ["word-length-staircase", "no-e-parade"].includes(examplePopup.gameId);
  const exampleFooter = noGameCardExample
    ? (state.language === "nl" ? "Dit voorbeeld telt niet mee voor de huidige beurt. Dit spel heeft geen speelkaart."
      : state.language === "da" ? "Eksemplet tæller ikke med i den aktuelle tur. Dette spil har ikke noget spilkort."
      : state.language === "sv" ? "Exemplet räknas inte. Det här spelet har inget spelkort." : "This example does not count toward the current turn. This game has no game card.")
    : `${ui.footer} ${ui.running}`;
  // Written separately for en/nl/da/sv. Avoid the heuristic
  // document translator changing a correct answer or secret word.
  return `<div class="example-backdrop" role="presentation" data-no-translate>
    <section class="example-dialog" role="dialog" aria-modal="true" aria-labelledby="example-dialog-title" aria-describedby="example-dialog-intro" lang="${escapeHtml(state.language || "en")}">
      <div class="example-top"><span class="example-eyebrow">${escapeHtml(ui.practice)}</span><button type="button" class="example-close-icon" data-action="close-example" aria-label="${escapeHtml(ui.close)}">×</button></div>
      <h2 id="example-dialog-title">${escapeHtml(ui.heading)}</h2><p class="example-game-name">${escapeHtml(e.title)}</p>
      <p id="example-dialog-intro" class="example-intro">${escapeHtml(e.intro)}</p>
      <div class="example-practice"><h3>${escapeHtml(ui.task)}</h3><p>${lines(e.task)}</p></div>
      <div class="example-solution"><h3>✓ ${escapeHtml(ui.answer)}</h3><p>${lines(e.answer)}</p></div>
      <div class="example-explanation"><h3>${escapeHtml(ui.why)}</h3><p>${escapeHtml(e.why)}</p></div>
      <p class="example-disclaimer">${escapeHtml(exampleFooter)}</p>
      <button type="button" class="btn btn-primary example-close-bottom" data-action="close-example">${escapeHtml(ui.close)}</button>
    </section>
  </div>`;
}

// The outer shell survives renders. Restore its source copy when changing languages.
const shellLabels = Array.from(document.querySelectorAll('.topbar .live-dot + span, .site-footer span, .brand'))
  .map(el => [el, el.matches('.brand') ? el.getAttribute('aria-label') : el.textContent]);
function render() {
  // Replacing/closing a card, switching languages or leaving a round stops local audio.
  animalAudio.stop();
  for (const [el, text] of shellLabels) {
    if (el.matches('.brand')) el.setAttribute('aria-label', text);
    else el.textContent = text;
  }
  const switcher = document.querySelector("#device-language-switcher");
  if (switcher) switcher.innerHTML = languageSwitcher();
  root.innerHTML = session?.role === "guest" && !guestReady ? renderSetup() : isDrinkingScreen() ? renderDrinking(state, {
    guest: session?.role === "guest",
    mustAcknowledge: !!state.drinking && session?.role === "guest" && !drinkingGuestAcknowledged,
    expanded: drinkingExpanded,
    editGames: editDrinkingGames,
    cardOpen: drinkingCardOpen,
    session: drinkingSession(state, session, sessionStatus, joinCode),
  }) : state.screen === "home" ? renderHome() : state.screen === "language" ? renderLanguage() : state.screen === "language-list" ? renderLanguageList() : state.screen === "setup" ? renderSetup() : state.screen === "equipment" ? renderEquipment() : state.screen === "equipment-warning" ? renderEquipment(true) : state.screen === "results" ? renderResults() : renderPlay();
  if (skipConfirmOpen) root.insertAdjacentHTML("beforeend", skipConfirmationDialog());
  if (state.language === "sv") translateSwedishPage(document, state);
  else if (state.language === "da") translateDanishPage(document, state.language);
  else translatePage(document, state.language);
  if (examplePopup) { const dialog = exampleDialog(); if (dialog) root.insertAdjacentHTML("beforeend", dialog); }
  updateTimerVisual();
  updateDrinkingClock();
}

// A host sends clock updates once a second. Rebuilding the whole guest page
// on every tick used to reset scroll position inside the fullscreen overlay,
// making the game card appear to flicker back to its instructions. Update only
// the live clock nodes when the host's actual game/card state has not changed.
function visibleStateSignature(snapshot) {
  const { timerRemaining, fullscreenCard, ...stable } = snapshot;
  const round = stable.currentRound;
  if (!round) return JSON.stringify(stable);
  const { revealRemaining, ...stableRound } = round;
  return JSON.stringify({ ...stable, currentRound: stableRound });
}

function updateGuestCountdowns() {
  updateTimerVisual();
  const nodes = document.querySelectorAll?.(".reveal-seconds") || [];
  for (const node of nodes) node.textContent = String(state.currentRound?.revealRemaining ?? "");
}

function renderGuestPreservingCard() {
  const previousOverlay = document.querySelector?.(".fullscreen-backdrop");
  const scrollOffset = previousOverlay?.scrollTop;
  render();
  const newOverlay = document.querySelector?.(".fullscreen-backdrop");
  if (newOverlay && Number.isFinite(scrollOffset)) newOverlay.scrollTop = scrollOffset;
}

function updateTimerVisual() {
  if (!state.currentRound || !currentGame()) return;
  const length = stageLength(currentGame(), state.currentRound);
  const values = document.querySelectorAll?.(".timer-value") || [document.querySelector(".timer-value")].filter(Boolean);
  for (const value of values) value.textContent = formatTime(state.timerRemaining);
  const discs = document.querySelectorAll?.(".timer-disc") || [document.querySelector(".timer-disc")].filter(Boolean);
  for (const disc of discs) if (length) disc.style.setProperty("--progress", `${((length - state.timerRemaining) / length * 100).toFixed(1)}%`);
}

function stopInterval() { if (timerId !== null) clearInterval(timerId); timerId = null; }
function stopRevealInterval() { if (revealId !== null) clearInterval(revealId); revealId = null; }
function tickReveal() {
  if (!state.currentRound?.promptVisible || !Number.isInteger(currentContent()?.previewSeconds)) return stopRevealInterval();
  const remaining = Math.max(0, Math.ceil((revealDeadline - Date.now()) / 1000));
  state.currentRound.revealRemaining = remaining;
  const elements = document.querySelectorAll?.(".reveal-seconds") || [document.querySelector(".reveal-seconds")].filter(Boolean);
  for (const element of elements) element.textContent = String(remaining);
  if (remaining === 0) {
    state.currentRound.promptVisible = false;
    stopRevealInterval();
    render();
  }
  save();
}
function togglePrompt() {
  const game = currentGame();
  const round = state.currentRound;
  if (!game || !round || !canControl()) return;
  if (clockMode(game) === "none" || clockMode(game) === "staged" || round.timerExpired) return;
  if (game.requiresTimerBeforeReveal && !state.timerRunning && !round.promptVisible) return;
  const seconds = currentContent().previewSeconds;
  if (Number.isInteger(seconds)) {
    if (round.revealUsed) return;
    round.revealUsed = true;
    round.promptVisible = true;
    round.revealRemaining = seconds;
    revealDeadline = Date.now() + seconds * 1000;
    stopRevealInterval();
    revealId = setInterval(tickReveal, 100);
  } else {
    round.promptVisible = !round.promptVisible;
    if (game.id === "guess-with-yes-no" && round.promptVisible) round.revealUsed = true;
  }
}
function pauseTimer() {
  if (state.timerRunning) tickTimer();
  state.timerRunning = false;
  stopInterval();
  save();
}
function expireTimer() {
  state.timerRunning = false;
  state.timerRemaining = 0;
  state.currentRound.timerExpired = true;
  if(currentGame().id === "text-memory") state.currentRound.promptVisible=false;
  state.timeUpModal = currentGame().id !== "text-memory";
  if (Number.isInteger(currentContent()?.previewSeconds)) {
    state.currentRound.promptVisible = false;
    state.currentRound.revealRemaining = 0;
    stopRevealInterval();
  }
  stopInterval();
  save();
  render();
}
function tickTimer() {
  if (!state.timerRunning || !state.currentRound) return;
  const game = currentGame();
  const elapsed = Math.floor((Date.now() - timerStartedAt) / 1000);
  const remaining = Math.max(0, timerStartedWith - elapsed);
  if (remaining === 0 && clockMode(game) === "staged" && state.currentRound.stageIndex === 0) {
    state.currentRound.stageIndex = 1;
    state.currentRound.promptVisible = false;
    timerStartedAt += timerStartedWith * 1000;
    timerStartedWith = game.stages[1].seconds;
    state.timerRemaining = Math.max(0, timerStartedWith - Math.floor((Date.now() - timerStartedAt) / 1000));
    if (state.timerRemaining === 0) return expireTimer();
    save();
    render();
    return;
  }
  if (remaining !== state.timerRemaining) {
    state.timerRemaining = remaining;
    save();
    updateTimerVisual();
  }
  if (remaining === 0) expireTimer();
}
function startTimer() {
  if (!canControl() || state.timerRunning || state.timerRemaining === 0 || state.screen !== "play" || clockMode(currentGame()) === "none") return;
  if (clockMode(currentGame()) === "staged" && state.currentRound.stageIndex === 0 && !state.currentRound.revealUsed) {
    state.currentRound.revealUsed = true;
    state.currentRound.promptVisible = true;
  }
  if(currentGame().id === "text-memory") {state.currentRound.promptVisible=true;state.currentRound.revealUsed=true;}
  state.timerRunning = true;
  timerStartedAt = Date.now();
  timerStartedWith = state.timerRemaining;
  stopInterval();
  timerId = setInterval(tickTimer, 250);
  save();
  render();
}

function askConfirm(message) {
  if (state.language === "sv") return window.confirm(swedish(message, state));
  if (state.language !== "nl" && state.language !== "da") return window.confirm(message);
  if (state.language === "da") {
    let translated;
    if (message.startsWith("Finish this attempt now and reveal the answer key?"))
      translated = "Afslutte forsøget og vise svarene nu? Timeren stopper, og svarene bliver synlige på alle tilsluttede enheder.";
    else if (message.startsWith("Re-view this shape card?"))
      translated = `Vise figurkortet igen? Så starter BÅDE timeren på 150 sekunder OG visningstiden på ${currentContent().previewSeconds} sekunder forfra. Alle skal tegne om. Fortsæt?`;
    else if (message.startsWith("Restart Word Recall Battle?"))
      translated = `Genstarte ordhukommelsen? Forsøget slettes, og både de 25 sekunders visning og 90 sekunders skrivetid begynder forfra. ${state.format === "single" ? "Begge spillere" : "Begge hold"} må starte forfra. Er du sikker?`;
    else if (message.startsWith("Restart Digit Memory?"))
      translated = "Genstarte talhukommelsen? Forsøget slettes, talrækken skjules, og både 20 sekunders visning og 30 sekunders skrivetid begynder forfra. Er du sikker?";
    else if (message.startsWith("Start a new game?"))
      translated = "Starte et nyt spil? Alle point nulstilles, men hold, antal runder og kategorier bevares.";
    return window.confirm(translated || danish(message));
  }
  let translated;
  if (message.startsWith("Finish this attempt now and reveal the answer key?"))
    translated = "Deze poging beëindigen en de antwoorden tonen? De timer stopt en de antwoorden worden zichtbaar op alle verbonden apparaten.";
  else if (message.startsWith("Re-view this shape card?"))
    translated = `Deze vormenkaart opnieuw bekijken? Daarmee beginnen ZOWEL de timer van 150 seconden ALS de voorbeeldtijd van ${currentContent().previewSeconds} seconden opnieuw. Iedereen moet zijn tekening opnieuw maken. Doorgaan?`;
  else if (message.startsWith("Restart Word Recall Battle?"))
    translated = `Woorden onthouden opnieuw beginnen? De huidige poging vervalt. Zowel de 25 seconden kijktijd als de 90 seconden schrijftijd starten opnieuw. ${state.format === "single" ? "Beide spelers" : "Beide teams"} moeten opnieuw beginnen. Weet je het zeker?`;
  else if (message.startsWith("Restart Digit Memory?"))
    translated = "Cijfers onthouden opnieuw beginnen? De huidige poging vervalt, het cijfer wordt verborgen en zowel de 20 seconden kijktijd als de 30 seconden schrijftijd starten opnieuw. Weet je het zeker?";
  else if (message.startsWith("Start a new game?"))
    translated = "Een nieuw spel beginnen? Alle punten worden gewist, maar teams, aantal rondes en categorieën blijven behouden.";
  return window.confirm(translated || dutch(message));
}
function showAlert(message) { return window.alert(state.language === "sv" ? swedish(message) : state.language === "nl" ? dutch(message) : state.language === "da" ? danish(message) : message); }
function alertError(message) { latestError = message; render(); window.scrollTo({ top: 0, behavior: "smooth" }); }

function openSession(role) {
  const link = new SessionLink({
    getState: () => state,
    getMaxDevices: () => state.drinking ? maxPlayers : MAX_DEVICES,
    onStatus: (message) => { if (session === link) { sessionStatus = message; render(); } },
    onState: (hostState) => {
      if (session !== link || link.role !== "guest" || hostState.version !== "4.33") return;
      const previousSignature = guestReady ? visibleStateSignature(state) : null;
      const fullscreen = state.fullscreenCard;
      state = { ...hostState, language: localLanguageOverride || hostState.language, fullscreenCard: fullscreen, categoryDialog: false };
      guestReady = true;
      if (previousSignature !== visibleStateSignature(state)) renderGuestPreservingCard();
      else updateGuestCountdowns();
    },
  });
  try {
    session = link;
    sessionStatus = "";
    guestReady = false;
    drinkingGuestAcknowledged = false;
    if (role === "host") link.host();
    else link.join(joinCode);
    render();
  } catch (error) {
    link.close();
    session = null;
    sessionStatus = error?.message || "Could not open this session.";
    guestReady = false;
    render();
  }
}

document.addEventListener("input", (event) => {
  const input = event.target;
  const role = input?.dataset?.role;
  const index = Number(input?.dataset?.index);
  if (role === "join-code") { joinCode = input.value.toUpperCase().replace(/[^A-Z2-9]/g, "").slice(0, 8); return; }
  if (!canControl()) return;
  if (state.screen === "drinking-setup" && role === "drinking-name" && state.drinking.players[index] !== undefined) {
    state.drinking.players[index] = input.value.slice(0, 50);
    return save();
  }
  if (state.screen === "drinking-setup" && role === "drinking-rounds") {
    const number = input.value === "" ? 0 : Number(input.value);
    state.drinking.rounds = Number.isFinite(number) ? number : 0;
    save();
    const valid = Number.isInteger(number) && number >= 1 && number <= maxRounds;
    const estimate = document.querySelector("#drinking-estimate");
    const start = document.querySelector('[data-action="drinking-start"]');
    const l = drinkingLocale(state.language);
    if (estimate) estimate.textContent = valid ? l.length(number * 3) : l.badRounds;
    if (start) start.disabled = !valid || !eligibleGames(state.drinking).length;
    return;
  }
  if (state.screen === "setup" && role === "team-name" && state.teams[index]) state.teams[index].name = input.value;
  else if (state.screen === "setup" && role === "solo-player-name" && state.format === "single" && state.teams[index]) {
    state.teams[index].name = input.value;
    state.teams[index].players[0] = input.value;
  }
  else if (state.screen === "setup" && role === "player-name" && state.teams[index]) state.teams[index].players[Number(input.dataset.playerIndex)] = input.value;
  else if (state.screen === "setup" && role === "round-count") {
    const value = Number(input.value);
    state.roundsPerTeam = value;
    const estimated = document.querySelector("#duration-estimate");
    const detail = document.querySelector("#duration-detail");
    if (estimated) { const estimate = Number.isInteger(value) && value >= 1 && value <= 20 ? `~${estimatedMinutes(state)} minutes` : "Choose 1–20 rounds"; estimated.textContent = state.language === "sv" ? swedish(estimate) : estimate; }
    if (detail) { const phrase = `${totalTurns(state)} turns overall · ~${state.teams.length * 3} minutes per full round`; detail.textContent = state.language === "sv" ? swedish(phrase) : state.language === "nl" ? dutch(phrase) : state.language === "da" ? danish(phrase) : phrase; }
  }
  else return;
  latestError = "";
  save();
});

document.addEventListener("change", (event) => {
  const input = event.target;
  if (!canControl()) return;
  if (state.screen === "drinking-setup" || state.screen === "drinking-play") {
    const role = input?.dataset?.role;
    const d = state.drinking;
    const playing = state.screen === "drinking-play";
    if (!playing && role === "drinking-sips" && sipLevels.includes(Number(input.value))) {
      d.sips = Number(input.value);
    } else if (role === "drinking-game" && (!playing || editDrinkingGames)
        && drinkingGames.some(game => game.id === input.value && d.players.length >= (game.minimum ?? minPlayers))) {
      const ids = new Set(d.selected);
      if (input.checked) ids.add(input.value);
      else ids.delete(input.value);
      const selected = [...ids];
      if (!playing || eligibleGames({ ...d, selected }).length) d.selected = selected;
    } else if (playing && role === "drinking-third" && d.turn.game === "truths") {
      const third = Number(input.value);
      if (input.value === "") d.turn.third = null;
      else if (thirdGuessers(d).includes(third)) d.turn.third = third;
      else return;
    } else return;
    save();
    return render();
  }

  if (state.screen === "equipment" && input?.dataset?.role === "equipment-item") {
    if (!requiredSupplies(state).includes(input.value)) return;
    const unchecked = new Set(state.uncheckedSupplies || []);
    if (input.checked) unchecked.delete(input.value); else unchecked.add(input.value);
    state.uncheckedSupplies = [...unchecked];
    latestError = "";
    save();
    render();
    return;
  }
  if (input?.dataset?.role === "category") {
    const selected = new Set(state.enabledCategories);
    if (input.checked) {
      selected.add(input.value);
      const picked = new Set(state.enabledGameIds || []);
      if (!GAMES.some((g) => g.category === input.value && picked.has(g.id)))
        GAMES.filter((g) => g.category === input.value).forEach((g) => picked.add(g.id));
      state.enabledGameIds = [...picked];
    } else selected.delete(input.value);
    state.enabledCategories = CATEGORIES.map((category) => category.id).filter((id) => selected.has(id));
  } else if (input?.dataset?.role === "category-game") {
    const picked = new Set(state.enabledGameIds || GAMES.map((g) => g.id));
    if (input.checked) picked.add(input.value); else picked.delete(input.value);
    state.enabledGameIds = GAMES.map((g) => g.id).filter((id) => picked.has(id));
    const categories = new Set(state.enabledCategories);
    if (GAMES.some((g) => g.category === input.dataset.category && picked.has(g.id))) categories.add(input.dataset.category);
    else categories.delete(input.dataset.category);
    state.enabledCategories = CATEGORIES.map((c) => c.id).filter((id) => categories.has(id));
  } else if (state.screen === "setup" && input?.dataset?.role === "round-count") {
    save();
    return;
  } else if (state.screen === "setup" && input?.dataset?.role === "team-level") {
    const team = state.teams[Number(input.dataset.index)];
    if (!team || !LEVELS.some((level) => level.id === input.value)) return;
    team.level = input.value;
  } else if (state.screen === "play" && ["difficulty", "style"].includes(input?.dataset?.role)) {
    const game = currentGame();
    const round = state.currentRound;
    if (WORD_DUEL_IDS.has(game.id)) return;
    if (clockMode(game) !== "none" && (state.timerRunning || round.revealUsed || round.promptVisible || round.timerExpired)) return;
    if (input.dataset.role === "difficulty") {
      if (!hasDifficulty(game) || !isLevelAllowedForGame(game, input.value)) return;
      round.difficulty = input.value;
      if(game.id === "text-memory") state.timerRemaining=round.duration=memorySeconds(round.difficulty);
    } else {
      if (!GAME_STYLES[game.id]?.[input.value]) return;
      round.style = input.value;
    }
    round.promptIndex = Math.floor(Math.random() * currentContent().prompts.length);
    round.hintsUsed = 0;
    if ((state.format === "single" && game.id === "word-recall-battle") || (game.id.startsWith("topic-trivia-") && round.difficulty === defenderTeam()?.level)) {
      round.defenderPromptIndex = round.promptIndex;
    } else if (game.id.startsWith("topic-trivia-") && defenderTeam()) {
      const pool = contentForRound(game, {...round, difficulty: defenderTeam().level}).prompts;
      round.defenderPromptIndex = Math.floor(Math.random() * pool.length);
    }
    round.answerVisible = false;
  } else if (state.screen === "play" && input?.dataset?.role === "solo-player" && state.currentRound?.mode === "solo") {
    if (currentGame().id !== "no-e-parade" && (state.timerRunning || state.currentRound.revealUsed || state.currentRound.promptVisible)) return;
    const next = Number(input.value);
    if (!Number.isInteger(next) || next < 0 || next >= activeTeam().players.length) return;
    state.currentRound.soloPlayerIndex = next;
  } else if (state.screen === "play" && state.currentRound?.matchup) {
    if (clockMode(currentGame()) !== "none" && (state.timerRunning || state.currentRound.revealUsed || state.currentRound.promptVisible)) return;
    if (state.currentRound.rhymeFinished) return;
    const m = state.currentRound.matchup;
    if (input?.dataset?.role === "defender-team") {
      const defender = allowedDefenders(state, currentGame()).find((team) => team.id === input.value);
      if (!defender) return;
      m.defenderTeamId = input.value;
      m.defenderPlayerIndex = 0;
      if (["no-e-parade", "word-length-staircase"].includes(currentGame().id) && state.currentRound.mode === "battle") m.defenderPairIndices = [0, 1];
      state.currentRound.defenderDifficulty = defender.level;
      state.currentRound.defenderPromptIndex = ((state.format === "single" && currentGame().id === "word-recall-battle") || (currentGame().id.startsWith("topic-trivia-") && state.currentRound.difficulty === defender.level))
        ? state.currentRound.promptIndex
        : Math.floor(Math.random() * contentForRound(currentGame(), { ...state.currentRound, difficulty: defender.level }).prompts.length);
    }
    else if (["no-e-parade", "word-length-staircase"].includes(currentGame().id) && state.currentRound.mode === "battle" && m.method === "chosen" && /^no-e-(active|defender)-[01]$/.test(input?.dataset?.role || "")) {
      const [, side, slotText] = input.dataset.role.match(/^no-e-(active|defender)-([01])$/);
      const sideTeam = side === "active" ? activeTeam() : defenderTeam();
      const key = side === "active" ? "activePairIndices" : "defenderPairIndices";
      const slot = Number(slotText), index = Number(input.value);
      const selected = [...(m[key] || [0, 1])];
      if (!Number.isInteger(index) || index < 0 || index >= sideTeam.players.length || index === selected[1-slot]) return;
      selected[slot] = index;
      m[key] = selected;
    }
    else if (state.format !== "single" && input?.dataset?.role === "active-player") m.activePlayerIndex = Number(input.value);
    else if (state.format !== "single" && input?.dataset?.role === "defender-player") m.defenderPlayerIndex = Number(input.value);
    else return;
  } else return;
  latestError = "";
  save();
  render();
});

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  const index = Number(target.dataset.index);
  if (action.startsWith("drinking-")) return handleDrinkingAction(action, target);
  if (action === "make-session") return openSession("host");
  if (action === "join-session") return openSession("guest");
  if (action === "end-session" || action === "leave-session") {
    const wasGuest = session?.role === "guest";
    session?.close();
    session = null;
    sessionStatus = "";
    guestReady = false;
    if (wasGuest) state = { ...makeInitialState(), language: localLanguageOverride };
    save();
    return render();
  }
  if (action === "language-menu") { languageMenuOpen = !languageMenuOpen; return render(); }
  if (action === "set-device-language") {
    const language = target.dataset.lang;
    if (!["en","nl","da","sv"].includes(language)) return;
    localLanguageOverride = language;
    try { localStorage.setItem(LANGUAGE_PREFERENCE_KEY, language); } catch { /* private browsing */ }
    state.language = language;
    languageMenuOpen = false;
    if (canControl()) save();
    return render();
  }
  if (action === "open-example" && state.screen === "play" && EXAMPLE_GAME_IDS.includes(currentGame()?.id)) {
    examplePopup = { gameId: currentGame().id, roundNumber: state.roundNumber };
    render();
    document.querySelector(".example-close-icon")?.focus?.();
    return;
  }
  if (action === "close-example" && examplePopup) {
    examplePopup = null;
    render();
    document.querySelector(state.fullscreenCard ? ".challenge-fullscreen .example-help-icon" : ".example-help-icon")?.focus?.();
    return;
  }
  if (state.currentRound?.rhymeFinished && ["skip-challenge", "confirm-skip"].includes(action)) return;
  if (action === "play-animal-sound") {
    if (state.screen === "play" && currentGame()?.id === "animal-sounds" && state.currentRound.promptVisible && state.timerRunning && !state.currentRound.timerExpired && !state.currentRound.answerVisible) {
      animalAudio.play(target, currentContent().prompts[state.currentRound.promptIndex], state.language);
    }
    return;
  }
  if (!canControl() && !["enter-fullscreen", "exit-fullscreen"].includes(action)) return;
  if (action === "choose-team" || action === "choose-single") {
    state = selectFormat(state, action === "choose-single" ? "single" : "team");
    if (localLanguageOverride === "sv") state.language = "sv";
    latestError = "";
  }
  else if (action === "language-english" && state.screen === "language") { state.language = "en"; state.contentLanguage = "en"; localLanguageOverride = "en"; try { localStorage.setItem(LANGUAGE_PREFERENCE_KEY,"en"); } catch {} state.screen = state.drinking ? "drinking-warning" : "setup"; }
  else if (action === "language-other" && state.screen === "language") { state.screen = "language-list"; }
  else if (action === "language-dutch" && state.screen === "language-list") { state.language = "nl"; state.contentLanguage = "nl"; localLanguageOverride = "nl"; try { localStorage.setItem(LANGUAGE_PREFERENCE_KEY,"nl"); } catch {} state.screen = state.drinking ? "drinking-warning" : "setup"; }
  else if (action === "language-danish" && state.screen === "language-list") { state.language = "da"; state.contentLanguage = "da"; localLanguageOverride = "da"; try { localStorage.setItem(LANGUAGE_PREFERENCE_KEY,"da"); } catch {} state.screen = state.drinking ? "drinking-warning" : "setup"; }
  else if (action === "language-swedish" && state.screen === "language-list") { state.language = "sv"; state.contentLanguage = "sv"; localLanguageOverride = "sv"; try { localStorage.setItem(LANGUAGE_PREFERENCE_KEY,"sv"); } catch {} state.screen = state.drinking ? "drinking-warning" : "setup"; }
  else if (action === "back-format" && state.screen === "language") { state.screen = state.drinking ? "drinking-other" : "home"; state.drinking = null; }
  else if (action === "back-language" && state.screen === "language-list") { state.screen = "language"; }
  else if (action === "back-home" && state.screen === "setup") { state.screen = "language"; latestError = ""; }
  else if (action === "add-team" && state.teams.length < (state.format === "single" ? 6 : 6)) state.teams.push(makeTeam(state.teams.length, state.format));
  else if (action === "remove-team" && state.teams.length > 2) state.teams.splice(index, 1);
  else if (action === "add-player" && state.format !== "single" && state.teams[index]?.players.length === 2) state.teams[index].players.push(`Player ${state.teams[index].players.length + 1}`);
  else if (action === "remove-player" && state.format !== "single" && state.teams[index]?.players.length === 3) state.teams[index].players.pop();
  else if (action === "expand-category") {
    const id = target.dataset.category;
    if (!CATEGORIES.some((c) => c.id === id)) return;
    if (expandedCategories.has(id)) expandedCategories.delete(id); else expandedCategories.add(id);
  }
  else if (action === "select-category-games" || action === "clear-category-games") {
    const id = target.closest(".category-group")?.querySelector("[data-category]")?.dataset.category;
    if (!CATEGORIES.some((c) => c.id === id)) return;
    const picked = new Set(state.enabledGameIds || GAMES.map((g) => g.id));
    const group = GAMES.filter((g) => g.category === id && (state.format !== "single" || !SINGLE_EXCLUDED_GAMES.has(g.id)));
    group.forEach((g) => action === "select-category-games" ? picked.add(g.id) : picked.delete(g.id));
    state.enabledGameIds = GAMES.map((g) => g.id).filter((id) => picked.has(id));
    const cats = new Set(state.enabledCategories);
    if (action === "select-category-games") cats.add(id); else cats.delete(id);
    state.enabledCategories = CATEGORIES.map((c) => c.id).filter((id) => cats.has(id));
  }
  else if (action === "select-all") { state.enabledCategories = CATEGORIES.map((category) => category.id); state.enabledGameIds = GAMES.map((g) => g.id); }
  else if (action === "clear-categories") state.enabledCategories = [];
  else if (action === "start-game" && state.screen === "setup") {
    examplePopup = null;
    const error = validateSetup(state);
    if (error) return alertError(error);
    state.screen = "equipment";
    state.uncheckedSupplies = [];
    latestError = "";
    window.scrollTo({ top: 0, behavior: "auto" });
  } else if (action === "back-equipment-setup" && state.screen === "equipment") {
    state.screen = "setup";
    latestError = "";
  } else if (action === "back-equipment" && state.screen === "equipment-warning") {
    state.screen = "equipment";
    latestError = "";
  } else if (action === "confirm-equipment" && state.screen === "equipment") {
    const filtered = stateWithAvailableSupplies(state);
    const error = validateSetup(filtered);
    if (error) { latestError = error; return render(); }
    latestError = "";
    if (excludedGames(state).length) state.screen = "equipment-warning";
    else state = startGame(filtered);
    window.scrollTo({ top: 0, behavior: "auto" });
  } else if (action === "begin-without-games" && state.screen === "equipment-warning") {
    const filtered = stateWithAvailableSupplies(state);
    const error = validateSetup(filtered);
    if (error) { latestError = error; return render(); }
    state = startGame(filtered);
    latestError = "";
    window.scrollTo({ top: 0, behavior: "auto" });
  } else if (action === "skip-challenge" && state.screen === "play") {
    examplePopup = null;
    pauseTimer(); // No time is lost while the confirmation dialog is open.
    skipConfirmOpen = true;
    return render();
  } else if (action === "cancel-skip") {
    skipConfirmOpen = false;
    return render();
  } else if (action === "confirm-skip" && state.screen === "play" && skipConfirmOpen) {
    examplePopup = null;
    try {
      const next = skipCurrentChallenge(state);
      pauseTimer(); stopRevealInterval();
      state = next;
      skipConfirmOpen = false;
      window.scrollTo({top:0,behavior:"auto"});
    } catch (error) {
      skipConfirmOpen = false;
      return showAlert(error?.message || "Cannot skip this challenge.");
    }
  } else if (action === "edit-categories") { pauseTimer(); state.categoryDialog = true; }
  else if (action === "close-categories") {
    const error = validateSetup(state);
    if (error) return showAlert(error);
    state.categoryDialog = false;
  } else if (action === "yes-no-hint") {
    if (currentGame()?.id !== "guess-with-yes-no") return;
    tickTimer();
    const next = applyYesNoHint(state);
    if (next === state) return;
    state = next;
    // Preserve the original start time, including elapsed fractional seconds.
    timerStartedWith = Math.max(0, timerStartedWith - 30);
    if (state.currentRound.timerExpired) return expireTimer();
  }
  else if (action === "toggle-prompt") togglePrompt();
  else if (action === "toggle-answer") {
    if (currentGame().id === "rhyme-rally" && !state.currentRound.rhymeFinished) return;
    if (currentGame().id === "text-memory" && !state.currentRound.timerExpired) return;
    if ((["word-recall-battle", "digit-duel", "shape-copy", "rebus", "riddle-round", "dictionary-definitions", "animal-sounds", "odd-clue-out"].includes(currentGame().id) || currentGame().id.startsWith("topic-trivia-")) && !state.currentRound.timerExpired) return;
    state.currentRound.answerVisible = !state.currentRound.answerVisible;
  }
  else if (action === "finish-and-reveal") {
    if (!(currentGame().id === "rebus" || currentGame().id === "riddle-round" || currentGame().id === "dictionary-definitions" || currentGame().id === "animal-sounds" || currentGame().id.startsWith("topic-trivia-")) || !state.currentRound.promptVisible || state.currentRound.timerExpired) return;
    if (!askConfirm("Finish this attempt now and reveal the answer key? The timer will stop and answers will become visible to all connected devices.")) return;
    pauseTimer();
    state.currentRound.timerExpired = true;
    state.currentRound.answerVisible = true;
    state.timeUpModal = false;
  }
  else if (action === "enter-fullscreen") state.fullscreenCard = true;
  else if (action === "exit-fullscreen") state.fullscreenCard = false;
  else if (action === "dismiss-time-up") state.timeUpModal = false;
  else if (action === "review-answers") {
    if (!["word-recall-battle", "digit-duel"].includes(currentGame().id) || !state.currentRound.timerExpired) return;
    state.timeUpModal = false;
    state.currentRound.answerVisible = true;
  }
  else if (action === "reset-reveal") {
    if (!currentGame().allowRevealReset || !state.currentRound.revealUsed) return;
    if (!askConfirm(`Re-view this shape card? This will RESET BOTH the 150-second challenge timer and the ${currentContent().previewSeconds}-second preview. Everyone must restart their drawings. Continue?`)) return;
    stopInterval();
    stopRevealInterval();
    state.timerRunning = false;
    state.timerRemaining = gameDuration(currentGame());
    state.currentRound.promptVisible = false;
    state.currentRound.revealUsed = false;
    state.currentRound.revealRemaining = null;
    state.currentRound.timerExpired = false;
    state.currentRound.answerVisible = false;
    state.timeUpModal = false;
  }
  else if (action === "reset-memory") {
    if (!["digit-duel", "word-recall-battle"].includes(currentGame().id) || !state.currentRound.revealUsed) return;
    const recall = currentGame().id === "word-recall-battle";
    if (!askConfirm(recall
      ? `Restart Word Recall Battle? This discards the current attempt and resets BOTH the 25-second viewing and 90-second writing timers. ${state.format === "single" ? "Both players" : "Both teams"} must start over. Are you sure?`
      : "Restart Digit Memory? This discards the previous attempt, hides the number and resets both the 20-second viewing and 30-second writing timers. Are you sure?")) return;
    stopInterval();
    state.timerRunning = false;
    state.timerRemaining = currentGame().stages[0].seconds;
    state.currentRound.stageIndex = 0;
    state.currentRound.revealUsed = false;
    state.currentRound.promptVisible = false;
    state.currentRound.answerVisible = false;
    state.currentRound.timerExpired = false;
    state.timeUpModal = false;
  }
  else if (action === "start-timer") return startTimer();
  else if (action === "pause-timer" && currentGame().id !== "text-memory") pauseTimer();
  else if (action === "point-earned" || action === "no-point") {
    if (currentGame().id === "rhyme-rally") {
      if (state.currentRound.rhymeFinished) return;
      state.currentRound.rhymeFinished = true;
      state.currentRound.rhymeOutcome = action === "point-earned";
      state.currentRound.answerVisible = true;
      state.fullscreenCard = false;
      save();
      render();
      return;
    }
    if(currentGame().id === "text-memory" && action === "point-earned" && (!state.currentRound.timerExpired || !state.currentRound.answerVisible)) return;
    examplePopup = null;
    pauseTimer();
    stopRevealInterval();
    state.fullscreenCard = false;
    state = finishRound(state, action === "point-earned");
    window.scrollTo({ top: 0, behavior: "auto" });
  } else if (action === "rhyme-next") {
    if (currentGame()?.id !== "rhyme-rally" || !state.currentRound.rhymeFinished) return;
    state = finishRound(state, Boolean(state.currentRound.rhymeOutcome));
    examplePopup = null;
    window.scrollTo({ top: 0, behavior: "auto" });
  } else if (action === "new-game" || action === "play-again") {
    examplePopup = null;
    if (action === "new-game" && !askConfirm("Start a new game? This resets all scores but keeps your teams, round count, and categories.")) return;
    pauseTimer();
    stopRevealInterval();
    state.fullscreenCard = false;
    state = restartToSetup(state);
    window.scrollTo({ top: 0, behavior: "auto" });
  } else return;
  save();
  render();
});

render();

// Opening/closing the worked example is informational only.
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && examplePopup) { examplePopup = null; render(); }
});

// Mobile devices may suspend network/timers in the background; refresh the
// guest's snapshot as soon as the app returns to the foreground.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && session) session.resync();
});
window.addEventListener?.("focus", () => { if (session) session.resync(); });
