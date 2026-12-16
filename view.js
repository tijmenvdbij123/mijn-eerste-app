import { games, personalCards, wordDeck } from "./content.js";
import { drinkingLocale, sipAmount } from "./locale.js";
import { eligibleGames, minPlayers, maxPlayers, maxRounds, sipLevels } from "./game.js";

const encode = value => String(value ?? "").replace(/[&<>"']/g, char =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const action = (label, name, style = "outline", attrs = "") =>
  `<button type="button" class="btn btn-${style}" data-action="${name}" ${attrs}>${encode(label)}</button>`;

export function gameNavigation(language, otherSelected = false) {
  const l = drinkingLocale(language);
  return `<nav class="game-format-tabs" data-no-translate>
    ${action(l.main, "drinking-home", otherSelected ? "outline" : "primary", otherSelected ? "" : 'aria-current="page"')}
    ${action(l.other, "drinking-other", otherSelected ? "primary" : "outline", otherSelected ? 'aria-current="page"' : "")}
  </nav>`;
}

export function remainingTime(deadline, seconds, now = Date.now()) {
  return deadline === null ? seconds : Math.max(0, Math.ceil((deadline - now) / 1000));
}
export function timeLabel(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function renderDrinking(state, ui) {
  const language = state.language || "en";
  const l = drinkingLocale(language);
  const wrap = (heading, body) => `<section class="setup-content drinking-view" lang="${language}" data-no-translate><h1>${heading}</h1>${body}</section>`;
  if (state.screen === "drinking-other") {
    return wrap(l.other, `${gameNavigation(language, true)}<div class="format-grid"><article class="format-card">
      <h2>${l.edition}</h2><p>${l.intro}</p>${action(l.enter, "drinking-choose", "primary")}
      </article></div>`);
  }
  if ((state.screen === "drinking-warning" && !ui.guest) || ui.mustAcknowledge) {
    return wrap(l.warning, `<div class="challenge-card"><h2>${l.edition}</h2><p>${l.age}</p>
      ${action(l.accept, "drinking-accept", "primary")}
      ${ui.guest ? action(l.leave, "leave-session") : action(l.back, "drinking-home", "text")}</div>`);
  }

  const d = state.drinking;
  const name = i => d.players[i]?.trim() || l.player + " " + (i + 1);
  const title = game => l.names[games.indexOf(game)];
  if (state.screen === "drinking-setup" || state.screen === "drinking-warning") {
    if (ui.guest) return wrap(l.edition, ui.session + `<p>${l.waiting}</p>`);
    const playerInputs = d.players.map((player, index) => {
      const label = l.player + " " + (index + 1);
      return `<div class="team-editor"><label class="input-label">${label}
        <input type="text" data-role="drinking-name" data-index="${index}" maxlength="50" value="${encode(player)}" placeholder="${label}"></label>
        ${d.players.length > minPlayers ? action(l.remove, "drinking-remove", "text", `data-index="${index}" aria-label="${l.remove} ${label}"`) : ""}</div>`;
    }).join("");
    const categories = Object.entries(l.groups).map(([id, label]) => {
      const entries = games.filter(game => game.category === id);
      return `<div class="category-group">
        <button type="button" class="category-expand" data-action="drinking-expand" data-category="${id}" aria-expanded="${ui.expanded.has(id)}">${label} · ${entries.filter(game => d.selected.includes(game.id)).length}/${entries.length} ▾</button>
        ${ui.expanded.has(id) ? `<div class="drinking-game-options">${entries.map(game => {
          const unavailable = d.players.length < (game.minimum || minPlayers);
          return `<label class="equipment-check"><input type="checkbox" data-role="drinking-game" value="${game.id}"
            ${d.selected.includes(game.id) ? "checked" : ""} ${unavailable ? "disabled" : ""}> ${title(game)}${unavailable ? " · " + l.three : ""}</label>`;
        }).join("")}</div>` : ""}</div>`;
    }).join("");
    const rounds = Number.isInteger(d.rounds) && d.rounds >= 1 && d.rounds <= maxRounds;
    const valid = rounds && eligibleGames(d).length > 0;
    return wrap(l.edition, `${ui.session}<h2>${l.setup}</h2><p>${l.intro}</p>
      <h3>${l.players}</h3><div class="team-grid">${playerInputs}</div>
      ${d.players.length < maxPlayers ? action(l.add, "drinking-add") : ""}
      <div class="rounds-config"><label class="input-label">${l.rounds}<input type="number" data-role="drinking-rounds" min="1" max="${maxRounds}" value="${d.rounds || ""}"></label>
        <p id="drinking-estimate">${rounds ? l.length(d.rounds * 3) : l.badRounds}</p>
        <label class="variant-label">${l.level}<select data-role="drinking-sips">${sipLevels.map((n, i) => `<option value="${n}" ${d.sips === n ? "selected" : ""}>${l.sipChoices[i]}</option>`).join("")}</select></label></div>
      <h3>${l.games}</h3><div class="category-grid">${categories}</div>
      <div class="drinking-controls">${action(l.back, "drinking-home", "text")}${action(l.start, "drinking-start", "primary", valid ? "" : "disabled")}</div>
      ${eligibleGames(d).length ? "" : `<p role="status">${l.choose}</p>`}`);
  }
  if (state.screen === "drinking-results") {
    return wrap(l.finish, ui.session + (ui.guest ? `<p>${l.onHost}</p>` : `<div class="drinking-controls">${action(l.again, "drinking-again", "primary")}${action(l.back, "drinking-home", "text")}</div>`));
  }
  const turn = d.turn;
  const game = games.find(item => item.id === turn.game);
  const solo = turn.player !== null;
  let card = "";
  if (game.card) {
    card = `<p>${ui.guest ? l.guestPrivate : encode(l.private(name(turn.player)))}</p>`;
    if (!ui.guest) {
      card += action(ui.cardOpen ? l.close : l.reveal, "drinking-card");
      if (ui.cardOpen && game.id === "guess") {
        card += `<div class="guessing-pairs">${wordDeck[turn.card][language].map(({word, forbidden}, index) =>
          `<div class="guessing-pair"><span class="guessing-number">${index + 1}</span><div><small>${l.word}</small><strong>${encode(word)}</strong></div><div class="guessing-forbidden"><small>${l.forbidden}</small><strong>${encode(forbidden)}</strong></div></div>`).join("")}</div>`;
      } else if (ui.cardOpen) {
        card += `<ol class="prompt-text">${personalCards[language][turn.card].map(q => `<li>${encode(q)}</li>`).join("")}</ol>`;
      }
    }
  }
  const seconds = game.seconds ? remainingTime(turn.deadline, game.seconds) : null;
  const base = sipAmount(d.sips, language);
  const doubled = sipAmount(d.sips * 2, language);
  return wrap(l.edition, `${ui.session}<div class="turn-banner"><div>${l.round} ${d.completed + 1} / ${d.rounds}</div>
    ${solo ? `<div><span>${l.active} (A)</span><strong>${encode(name(turn.player))}</strong></div>` : ""}
    ${turn.partner === null ? "" : `<div><span>${l.partner} (B)</span><strong>${encode(name(turn.partner))}</strong></div>`}</div>
    <div class="game-columns"><article class="challenge-card">
      <h2>${title(game)}</h2><p class="challenge-description">${l.rules[games.indexOf(game)](base, doubled)}</p>
      ${game.example ? `<details class="drinking-example"><summary>${l.preview}</summary><p>${l.examples[game.id]}</p></details>` : ""}
      ${card}</article><aside class="game-aside">
      ${seconds === null ? "" : `<div class="timer-card"><div class="timer-disc"><span class="timer-value" id="drinking-clock" role="timer">${timeLabel(seconds)}</span></div>
        <p id="drinking-clock-status" role="status">${seconds === 0 ? l.timeUp : turn.deadline === null ? "" : l.timerRunning}</p>
        ${!ui.guest && turn.deadline === null ? action(l.timer, "drinking-timer", "primary") : ""}</div>`}
      <div class="verdict-card">${ui.guest ? l.onHost : action(l.next, "drinking-next", "primary")}</div></aside></div>`);
}

export function drinkingSession(state, link, status, code) {
  const l = drinkingLocale(state.language);
  const connected = link?.role === "host" || link?.role === "guest";
  const guest = link?.role === "guest";
  const title = !connected ? l.session : guest ? l.joined : l.share;
  const details = !connected ? l.sessionNote : guest ? l.onHost : l.devices(link.connected, link.maxDevices);
  const error = status && (/error|failed|unavailable|timed out|interrupted|lost|enter the|different/i.test(status) || /session is full/i.test(status));
  const message = error && /session is full/i.test(status) ? l.full : status;
  return `<section class="session-box ${connected ? "session-active" : ""}"><div>
    <h3>${title}${connected ? ` <code class="session-code">${encode(link.code)}</code>` : ""}</h3>
    <p>${details}</p></div>
    ${connected ? action(guest ? l.leave : l.end, guest ? "leave-session" : "end-session") :
      `<div class="session-actions">${action(l.make, "make-session", "primary")}
      <label class="session-code-field">${l.code}<input data-role="join-code" maxlength="8" value="${encode(code)}"></label>${action(l.join, "join-session")}</div>`}
    ${error ? `<p class="session-status" role="status">${encode(message)}</p>` : ""}</section>`;
}
