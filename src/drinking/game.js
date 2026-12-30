import { games, personalCards, wordDeck } from "./content.js";

export const sipLevels = [1, 3, 5];
export const minPlayers = 2;
export const maxPlayers = 10;
export const maxRounds = 20;

export function createDrinking() {
  return {
    players: Array(4).fill(""),
    rounds: 4,
    sips: 1,
    selected: games.map(game => game.id),
    completed: 0,
    nextPlayer: 0,
    turn: null,
  };
}

export function eligibleGames(drinking, catalogue = games) {
  return catalogue.filter(game =>
    drinking.selected.includes(game.id) && drinking.players.length >= (game.minimum ?? minPlayers));
}

function choose(items, random) {
  return items[Math.floor(random() * items.length)];
}

export function drawTurn(drinking, random = Math.random, catalogue = games) {
  const pool = eligibleGames(drinking, catalogue);
  if (!pool.length || drinking.completed >= drinking.rounds) return null;
  const game = choose(pool, random);
  const player = game.kind === "solo" ? drinking.nextPlayer : null;
  const candidates = drinking.players.map((_, index) => index).filter(index => index !== player);
  let cardCount = 0;
  if (game.id === "guess") cardCount = wordDeck.length;
  if (game.id === "knows-me") cardCount = personalCards.en.length;
  return {
    game: game.id,
    player,
    partner: game.partner ? choose(candidates, random) : null,
    third: null,
    card: cardCount ? Math.floor(random() * cardCount) : null,
    skipped: [],
    deadline: null,
    pausedMs: null,
  };
}

export function redrawPersonalCard(turn, random = Math.random) {
  if (turn?.game !== "knows-me") return false;
  const allCards = personalCards.en.map((_, index) => index);
  if (allCards.length < 2) return false;
  const seen = new Set([...(turn.seenPersonalCards ?? []), turn.card]);
  const fresh = allCards.filter(index => !seen.has(index));
  // Once this turn has seen every card, start a new cycle with the current
  // card excluded so the next deal still changes the questions.
  if (!fresh.length) {
    seen.clear();
    seen.add(turn.card);
  }
  turn.card = choose(fresh.length ? fresh : allCards.filter(index => index !== turn.card), random);
  turn.seenPersonalCards = [...seen, turn.card];
  turn.skipped = [];
  return true;
}

export function thirdGuessers(drinking) {
  const { turn, players } = drinking;
  if (turn?.game !== "truths") return [];
  return players.map((_, index) => index).filter(index => index !== turn.player && index !== turn.partner);
}

export function restartDrinking(drinking, random = Math.random) {
  const next = { ...drinking, completed: 0, nextPlayer: 0, turn: null };
  return { ...next, turn: drawTurn(next, random) };
}

export function clockRemaining(turn, seconds, now = Date.now()) {
  const remaining = turn.deadline == null ? turn.pausedMs ?? seconds * 1000 : turn.deadline - now;
  return Math.max(0, Math.min(remaining, seconds * 1000));
}

export function changeClock(turn, seconds, action, now = Date.now()) {
  const remaining = clockRemaining(turn, seconds, now);
  if (action === "drinking-timer" && turn.deadline == null && remaining > 0) {
    turn.deadline = now + remaining;
    turn.pausedMs = null;
  } else if (action === "drinking-pause" && turn.deadline != null && remaining > 0) {
    turn.deadline = null;
    turn.pausedMs = remaining;
  } else if (action === "drinking-reset-timer") {
    turn.deadline = null;
    turn.pausedMs = null;
  } else return false;
  return true;
}

export function advance(drinking, random = Math.random, catalogue = games) {
  const player = drinking.turn?.player;
  const next = {
    ...drinking,
    completed: drinking.completed + 1,
    nextPlayer: player == null ? drinking.nextPlayer : (player + 1) % drinking.players.length,
  };
  return { ...next, turn: drawTurn(next, random, catalogue) };
}
