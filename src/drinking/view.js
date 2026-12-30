import { games, personalCards, wordDeck } from "./content.js";
import { drinkingLocale, sipAmount } from "./locale.js";
import { clockRemaining, eligibleGames, minPlayers, maxPlayers, maxRounds, sipLevels, thirdGuessers } from "./game.js";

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
  return Math.ceil(clockRemaining({ deadline }, seconds, now) / 1000);
}
export function timeLabel(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function gamePicker(d, l, expanded, editing) {
  const eligible = eligibleGames(d);
  return `<div class="category-grid">${Object.entries(l.groups).map(([id, label]) => {
    const entries = games.filter(game => game.category === id);
    return `<div class="category-group">
      <button type="button" class="category-expand" data-action="drinking-expand" data-category="${id}" aria-expanded="${expanded.has(id)}">${label} · ${entries.filter(game => d.selected.includes(game.id)).length}/${entries.length} ▾</button>
      ${expanded.has(id) ? `<div class="drinking-game-options">${entries.map(game => {
        const index = games.indexOf(game);
        const name = l.names[index];
        const unavailable = d.players.length < (game.minimum ?? minPlayers);
        const last = editing && eligible.length === 1 && eligible[0].id === game.id;
        return `<div class="drinking-option"><label class="equipment-check"><input type="checkbox" data-role="drinking-game" value="${game.id}"
          ${d.selected.includes(game.id) ? "checked" : ""} ${unavailable || last ? "disabled" : ""}> ${name}${unavailable ? " · " + l.three : ""}</label>
          <details class="drinking-info"><summary aria-label="${encode(l.info(name))}"><span aria-hidden="true">ⓘ</span></summary><p>${l.descriptions[index]}</p></details></div>`;
      }).join("")}</div>` : ""}</div>`;
  }).join("")}</div>`;
}

function timerView(turn, seconds, l, guest) {
  const ms = clockRemaining(turn, seconds);
  const running = turn.deadline != null && ms > 0;
  const stopped = turn.pausedMs != null;
  return `<div class="timer-card"><div class="timer-disc" id="drinking-clock-disc" style="--progress:${(1 - ms / (seconds * 1000)) * 100}%">
    <span class="timer-value" id="drinking-clock" role="timer">${timeLabel(Math.ceil(ms / 1000))}</span><small>MIN : SEC</small></div>
    <p id="drinking-clock-status" role="status">${!ms ? l.timeUp : running ? l.timerRunning : stopped ? l.paused : ""}</p>
    ${guest ? "" : `<div class="timer-controls">
      ${running ? action(l.pause, "drinking-pause", "outline", 'id="drinking-pause"') : ms > 0 ? action(stopped ? l.resume : l.timer, "drinking-timer", "primary") : ""}
      ${action(l.reset, "drinking-reset-timer")}
    </div>`}</div>`;
}

export function renderDrinking(state, ui) {
  const language = state.language || "en";
  const l = drinkingLocale(language);
  const wrap = (heading, body) => `<section class="setup-content drinking-view" lang="${language}" data-no-translate><h1>${heading}</h1>${body}</section>`;
  const menu = action(l.menu, "drinking-home");
  if (state.screen === "drinking-other") {
    return wrap(l.other, `${gameNavigation(language, true)}<div class="format-grid"><article class="format-card">
      <h2>${l.edition}</h2><p>${l.intro}</p>${action(l.enter, "drinking-choose", "primary")}
      </article></div>`);
  }
  if ((state.screen === "drinking-warning" && !ui.guest) || ui.mustAcknowledge) {
    return wrap(l.warning, `<div class="challenge-card"><h2>${l.edition}</h2><p>${l.age}</p>
      ${action(l.accept, "drinking-accept", "primary")}
      ${menu}</div>`);
  }

  const d = state.drinking;
  const name = i => d.players[i]?.trim() || l.player + " " + (i + 1);
  if (state.screen === "drinking-setup" || state.screen === "drinking-warning") {
    if (ui.guest) return wrap(l.edition, menu + ui.session + `<p>${l.waiting}</p>`);
    const playerInputs = d.players.map((player, index) => {
      const label = l.player + " " + (index + 1);
      return `<div class="team-editor"><label class="input-label">${label}
        <input type="text" data-role="drinking-name" data-index="${index}" maxlength="50" value="${encode(player)}" placeholder="${label}"></label>
        ${d.players.length > minPlayers ? action(l.remove, "drinking-remove", "text", `data-index="${index}" aria-label="${l.remove} ${label}"`) : ""}</div>`;
    }).join("");
    const rounds = Number.isInteger(d.rounds) && d.rounds >= 1 && d.rounds <= maxRounds;
    const valid = rounds && eligibleGames(d).length > 0;
    return wrap(l.edition, `${menu}${ui.session}<h2>${l.setup}</h2><p>${l.intro}</p>
      <h3>${l.players}</h3><div class="team-grid">${playerInputs}</div>
      ${d.players.length < maxPlayers ? action(l.add, "drinking-add") : ""}
      <div class="rounds-config"><label class="input-label">${l.rounds}<input type="number" data-role="drinking-rounds" min="1" max="${maxRounds}" value="${d.rounds || ""}"></label>
        <p id="drinking-estimate">${rounds ? l.length(d.rounds * 3) : l.badRounds}</p>
        <label class="variant-label">${l.level}<select data-role="drinking-sips">${sipLevels.map((n, i) => `<option value="${n}" ${d.sips === n ? "selected" : ""}>${l.sipChoices[i]}</option>`).join("")}</select></label></div>
      <h3>${l.games}</h3>${gamePicker(d, l, ui.expanded, false)}
      <div class="drinking-controls">${action(l.start, "drinking-start", "primary", valid ? "" : "disabled")}</div>
      ${eligibleGames(d).length ? "" : `<p role="status">${l.choose}</p>`}`);
  }
  if (state.screen === "drinking-results") {
    return wrap(l.finish, menu + ui.session + (ui.guest ? `<p>${l.onHost}</p>` : `<div class="drinking-controls">${action(l.again, "drinking-again", "primary")}${action(l.restart, "drinking-restart")}</div>`));
  }
  const turn = d.turn;
  const game = games.find(item => item.id === turn.game);
  const index = games.indexOf(game);
  const active = name(turn.player);
  const partner = turn.partner == null ? null : name(turn.partner);
  const third = turn.third == null ? null : name(turn.third);
  const skipped = i => turn.skipped?.includes(i);
  const skipButton = i => action(skipped(i) ? l.undoSkip : l.skipWord,
    "drinking-skip-item", "text", `data-index="${i}"`);
  const cardItem = (i, body) => `<li class="drinking-card-item"><div>${skipped(i) ? `<span class="fine-print">${l.skipped}</span>` : body}</div>${skipButton(i)}</li>`;
  let card = "";
  if (game.card) {
    card = `<p>${ui.guest ? l.guestPrivate : encode(l.private(name(turn.player)))}</p>`;
    if (!ui.guest) {
      card += action(ui.cardOpen ? l.close : l.reveal, "drinking-card");
      if (ui.cardOpen) {
        const items = game.id === "guess"
          ? wordDeck[turn.card][language].map(({word, forbidden}, i) => cardItem(i,
            `<div class="guessing-pair"><span class="guessing-number" aria-hidden="true">${i + 1}</span><div><small>${l.word}</small><strong>${encode(word)}</strong></div><div class="guessing-forbidden"><small>${l.forbidden}</small><strong>${encode(forbidden)}</strong></div></div>`))
          : personalCards[language][turn.card].map(q => `<li>${encode(q)}</li>`);
        card += `<ol class="${game.id === "guess" ? "guessing-pairs drinking-word-list" : "prompt-text"}">${items.join("")}</ol>`;
      }
    }
  }
  const base = sipAmount(d.sips, language);
  const doubled = sipAmount(d.sips * 2, language);
  const examples = game.example ? l.examples[game.id](active, partner, third) : [];
  return wrap(l.edition, `<div class="drinking-toolbar">${menu}${ui.guest ? "" :
    action(l.restart, "drinking-restart") + action(ui.editGames ? l.done : l.editGames, "drinking-edit-games", "outline", `aria-expanded="${!!ui.editGames}" aria-controls="drinking-game-picker"`)}</div>
    ${ui.guest ? "" : `<section id="drinking-game-picker"${ui.editGames ? "" : " hidden"}><h2>${l.games}</h2><p>${l.choose}</p>${ui.editGames ? gamePicker(d, l, ui.expanded, true) : ""}</section>`}
    ${ui.session}<div class="turn-banner"><div>${l.round} ${d.completed + 1} / ${d.rounds}</div>
    ${turn.player == null ? "" : `<div><strong>${encode(`${l.active} ${active}`)}</strong></div>`}
    ${partner == null ? "" : `<div><span>${l.partner}</span><strong>${encode(partner)}</strong></div>`}
    ${third == null ? "" : `<div><span>${l.third}</span><strong>${encode(third)}</strong></div>`}</div>
    <div class="game-columns"><article class="challenge-card">
      <h2>${l.names[index]}</h2><p class="challenge-description">${encode(l.rules[index](base, doubled, active, partner, third))}</p>
      ${game.id === "truths" && !ui.guest ? `<label class="input-label drinking-third">${encode(l.chooseThird(partner))}
        <select data-role="drinking-third"><option value="">${l.choosePlayer}</option>${thirdGuessers(d).map(i =>
          `<option value="${i}" ${turn.third === i ? "selected" : ""}>${encode(name(i))}</option>`).join("")}</select></label>` : ""}
      ${examples.length ? `<details class="drinking-example"><summary>${l.preview}</summary>${examples.map(([heading, body]) =>
        `${heading ? `<h3>${encode(heading)}</h3>` : ""}<p>${encode(body)}</p>`).join("")}</details>` : ""}
      ${card}</article><aside class="game-aside">
      ${game.seconds ? timerView(turn, game.seconds, l, ui.guest) : ""}
      <div class="verdict-card">${ui.guest ? l.onHost : action(l.next, "drinking-next", "primary") + action(l.skipRound, "drinking-skip-round") +
        (game.id === "knows-me" ? action(l.skipCard, "drinking-skip-card") : "")}</div></aside></div>`);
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
