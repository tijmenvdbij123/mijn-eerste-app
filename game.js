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
    card: cardCount ? Math.floor(random() * cardCount) : null,
    deadline: null,
  };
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
