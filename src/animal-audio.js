import { animalSoundCopy } from "./packs/animal-sounds.js";

// Assets are resolved relative to this module, including under a GitHub Pages
// repository subpath. No external stream, autoplay or animal names in controls.
export const animalAudioUrl = filename => new URL("../assets/animal-sounds/" + filename, import.meta.url).href;
export const animalCreditsUrl = new URL("../assets/animal-sounds/credits-v432.html", import.meta.url).href;
const icon = playing => playing
  ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>'
  : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
const escape = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

export function animalAudioCard(prompt, language, disabled = false) {
  const copy = animalSoundCopy(language);
  return `<div class="animal-audio-card" data-no-translate><p>${escape(copy.card)}</p><ol class="animal-audio-list">${prompt.audioFiles.map((file, i) => {
    const label = `${copy.sound} ${i+1}`;
    return `<li><span>${escape(label)}</span><button type="button" class="animal-play" data-action="play-animal-sound" data-sound="${escape(file)}" data-index="${i}" aria-label="${escape(copy.play + ' — ' + label)}" aria-pressed="false" ${disabled ? "disabled" : ""}>${icon(false)}</button></li>`;
  }).join("")}</ol><p class="animal-audio-status" role="status" aria-live="polite"></p></div>`;
}

export function animalAudioCredits(language) {
  return `<a class="animal-audio-credits" data-no-translate href="${escape(animalCreditsUrl)}" target="_blank" rel="noopener">${escape(animalSoundCopy(language).credits)} ↗</a>`;
}

// Single-player controller per device. Audio never becomes synchronized state:
// linked phones share the five file IDs, but a human must press Play locally.
export function createAnimalAudioPlayer(makeAudio = src => new Audio(src)) {
  let active = null;
  function refreshButton(entry, playing) {
    if (!entry?.button) return;
    const label = `${entry.copy.sound} ${entry.index + 1}`;
    entry.button.innerHTML = icon(playing);
    entry.button.setAttribute("aria-label", `${playing ? entry.copy.stop : entry.copy.play} — ${label}`);
    entry.button.setAttribute("aria-pressed", String(playing));
  }
  function stop() {
    if (!active) return;
    const old = active;
    active = null;
    old.audio.pause();
    old.audio.removeAttribute?.("src");
    old.audio.load?.();
    refreshButton(old, false);
  }
  function play(button, prompt, language) {
    const index = Number(button?.dataset?.index);
    const file = button?.dataset?.sound;
    // Do not play injected paths or audio from a different card.
    if (!Number.isInteger(index) || index < 0 || index >= 5 ||
        !/^animal-432-\d{3}\.mp3$/.test(file || "") || prompt?.audioFiles?.[index] !== file || button.disabled) return;
    if (active?.button === button) { stop(); return; }
    stop();
    const status = button.closest?.(".animal-audio-card")?.querySelector?.(".animal-audio-status");
    if (status) status.textContent = "";
    const copy = animalSoundCopy(language);
    let audio;
    try { audio = makeAudio(animalAudioUrl(file)); }
    catch { if (status) status.textContent = copy.error; return; }
    const entry = { audio, button, copy, index };
    active = entry;
    function failed() {
      if (active !== entry) return;
      stop();
      if (status) status.textContent = copy.error;
    }
    audio.addEventListener("ended", () => { if (active === entry) stop(); }, { once: true });
    audio.addEventListener("error", failed, { once: true });
    refreshButton(entry, true);
    try { audio.play()?.catch(failed); } catch { failed(); }
  }
  return { play, stop };
}
