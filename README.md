# Living Room Battles V4.32

Based on the exact delivered V4.31 website ZIP. Guess the Animal Sound in Team Battles and Solo Showdown now uses 200 new, locally bundled recordings. The old animal and everyday sound files have been removed. The 200 new recordings are labelled internally by eight difficulty levels, with 25 sounds per level, from recognisable Beginner calls to the most obscure Grandmaster calls. Each also has one of seven animal categories: pets and farm animals, wild mammals, birds, marine animals, insects, reptiles or amphibians. A five-sound card never repeats the same animal.

The play controls remain manual and the timer remains 150 seconds. The answer key is available in English, Dutch, Danish and Swedish; category labels remain hidden during play. The recording credits list each original source, creator, license and audio edit. Upload the complete `assets/animal-sounds/` folder along with the site. Versioned audio filenames avoid mixing these answers with older cached recordings.

Saved V4.31 setups and scores migrate. An animal sound card already in progress restarts hidden with a fresh timer because its old audio IDs no longer match. Shared devices must all use V4.32. Run `node --test tests/*.test.mjs` to verify the site after extraction. See V4.32-FILE-CHANGES.md for the changed, added and removed files.

## Previous release documentation

# Living Room Battles V4.31

Based on the exact delivered V4.30 website ZIP.

- Silent Charades and Mime Relay now use complete English-to-Dutch, Danish and Swedish card translations, protected from the page's word-by-word translator. All 171 distinct actions were reviewed. Five cards per level, their English clues, order, difficulty, timers and scoring are retained.
- Reaction Rules shows only the number to call on each line, with no item number or dot prefix, at all eight levels and in all four languages. The number sequences, caller pacing and rule-change markers are retained.
- Existing V4.30 selections, scores and current cards migrate to V4.31. On reload, timers pause for deliberate resumption as before. All linked devices must use the same release.

## Run and deploy

Extract the complete ZIP and upload all contents together, including index.html, src/ and assets/. Do not upload only index.html or the ZIP itself as a web page. Use an HTTP(S) server such as GitHub Pages; no build step is required. This delivery does not update the live website.

## Checks and review

Run `node --test tests/*.test.mjs`. This release passes 306 automated tests, including the actual app event flow in a simulated DOM, full-screen card display, all supported game modes, language switching, and saved-state migration. Syntax and relative imports are checked for every source module. No physical-device or live multi-browser test is claimed.

See V4.31-FILE-CHANGES.md for every changed and new file, V4.31-FEEDBACK-AUDIT.md for the request audit, and V4.31-ACTION-TRANSLATIONS.csv for all 171 reviewed action phrases.

## Earlier release documentation

# Living Room Battles V4.30

Built from the available V4.29 source, as requested. Upload **all** files from this archive together: index.html, src/ and assets/. Do not upload only index.html. Serve over HTTP(S), such as GitHub Pages; no build step is required.

This release renames Guessing the Word to 1 minute (60 seconds, 3/5 at every eligible level), adds three paid hints per Yes/No target (180 seconds minus 30 per hint), supplies five Text Memory stories per level in four languages, and expands animal sounds to familiar general sounds.

Text Memory uses 3 questions at Beginner/Novice, 4 at Amateur/Intermediate, and 5 at Competent/Skilled/Advanced/Grandmaster, always allowing one wrong answer. Each level has three normal and two funny stories; original reading times and word limits are retained. The screenshot mentioned seven levels but the application has eight, so Competent is included in the higher four-level group.

Read V4.30-FILE-CHANGES.md for the complete file list and V4.30-FEEDBACK-AUDIT.md for checks and limitations. All connected devices must use V4.30. Existing V4.29 selections and scores are retained; an active changed game is reset to a fresh card/timer when upgraded.

## Previous documentation

# Living Room Battles 4.29

Choose Team Battles or Solo Showdown, then Other language → Svenska for Swedish. The globe menu changes the language on one device. Use the same language for wordplay where the letters or solutions differ.

For GitHub Pages, extract this ZIP and deploy its complete `index.html`, `assets/` and `src/` together in the same commit, preserving the paths and replacing the existing files. No build is needed. To try it locally, run `python3 -m http.server 8000` in the extracted directory and open http://localhost:8000. Reload version 4.29 on all linked devices. Previous setups retain their selections and names.

Run `node --test tests/*.test.mjs` with Node 24 to check the release.

## Version 4.29

Drinking Edition displays the turn label and name together, for example “On turn Player 1”. Two Truths and a Lie uses “he/she takes” for the third guesser's penalty. The host can replace the five-question Who Knows Me card from the round controls. The replacement keeps the same player and round. Repeated skips cycle through the available cards before reusing one.

## Version 4.28

Built from the 4.27 release. Four terms in each set fit one specific category. At higher levels all five terms can be close relatives in the same broad subject. The answer key names the exception and the category shared by the other four. There are 84 sets and five cards per level in English, Dutch, Danish, and Swedish.

Play and score as before. The revised deck has a separate session namespace so old and revised cards cannot be mixed. An Odd Clue Out attempt saved with an earlier deck restarts its timer and hides the card. Other saved setup and scores are preserved.

In Drinking Edition, the turn label is separated from the player's name. When the third guesser misses in Two Truths and a Lie, the English rules say “he or she takes” the doubled number of sips. In Who Knows Me, **Skip card** replaces all five questions with a different card while keeping the same player and round.

## Version 4.27

**Simon Says** is in Party Challenges in Team Battles and Solo Showdown at all eight levels. In Team Battles, the app selects one caller from the active team. In Solo Showdown, the active player is the caller. All other players respond. They are out if they fail to follow a command starting with “Simon says” immediately, or follow a command that omits that phrase. The host gives the caller's side one point if everyone else is out within 2:00. If any listener is still in after two minutes, there is no point. The round uses the built-in timer and needs no card or equipment.

The deployed site needs every file inside `src/`, including `src/packs/topic-labels.js` and the new `src/simon-says.js`. For a matched deployment, include the complete `assets/` directory and the release's `index.html`.

## Version 4.26

**Guess the Animal Sounds / Raad de dierengeluiden / Gæt dyrelydene / Gissa djurlätena** is available under Memory & Focus in Team Battles (cooperative) and Solo Showdown (individual), at every level. Start the 150-second timer and open the card. Play any of its five recordings manually, in any order, with unlimited replays within the time limit. Press the active sound again to stop; only one sound plays at a time. Finish early or wait for time to end to reveal the answers, and then record a point if at least 3/5 (Beginner–Intermediate) or 4/5 (Competent–Grandmaster) are correct. Agree on equivalent common animal names as a group when scoring. No autoplay, extra equipment or external streaming is required.

Each level has ten distinct animals and ten balanced five-sound cards. All 80 recordings are included as local MP3 assets. The sound files are shared across the four display languages; the card, rules and answer key are localized. Each device in a shared session plays audio only when its user taps a button. Recording authors, source links, licenses and modification information are listed in [the credits](assets/animal-sounds/credits.html), also linked when the answer key is visible. The animal sounds are separately licensed from the site code.

## Version 4.25

The eight Topic Trivia banks and the General Trivia bank each have ten additional questions per level, with English, Dutch, Danish, and Swedish question and answer text. Newly added questions are dealt in Topic Trivia and in mixed Classic & General Trivia cards. Topic Trivia keeps its existing Beginner eligibility rule.

Classic & General Trivia draws Arts & Literature and Music from one level below the displayed Classic level. Beginner Classic cards use the other categories. The English edition uses the international pools with British home-edition material excluded. Dutch, Danish, and Swedish Topic Trivia retain their mix of home-edition and international questions.

The Taylor Swift album question is at Competent in Classic & General Trivia. The Toussaint Louverture question is at Advanced and the year of Haitian independence is at Grandmaster in both trivia categories. Grandmaster is the highest available level.

## Version 4.24

Drinking Edition has a Main menu button, a restart from round 1 with the same setup, and a minigame picker that can be changed during play. Changes apply to the next draw. Use the information icon next to a minigame for its description.

The host can skip a round or hide individual card questions or words and undo those skips. A skipped round advances the player and round counter. Guess the Word still requires four correct guesses from the original five. Who Knows Me leaves skipped questions out of its count of incorrect answers.

Rules and examples use the names from setup. In Two Truths and a Lie, the second player can choose a third guesser from the remaining players after a wrong guess. Simon Says has a worked example. One Out of Ten shows separate example attempts under the two players’ names. Make the Others Laugh gives all players, including the active player, double sips if all the others laugh.

The two-minute countdown has a progress ring and start, pause, resume and reset controls. Guests see the same countdown. Restarting keeps the shared session open. Returning to the main menu ends the host’s current Drinking Edition session, or leaves it for a guest.

## Version 4.23

Topic Trivia has new five-question cards for all eight topics in English, Dutch, Danish and Swedish. Every card covers five distinct subtopics and includes two or three home-edition questions. The remaining questions draw on the international bank. Subtopic and audience labels are internal. A session uses the host’s source edition while each device can show the same questions in its display language.

The English edition uses UK questions for its home category. The Swedish edition uses Sweden questions. Dutch and Danish use their existing regional banks. A few cards use a companion question from a neighboring level where the original local tier covered just one subtopic.

## Version 4.22

Open **Other games → Drinking Edition**, select a language and read the legal-age notice. Everyone can choose their own drink, including an alcohol-free option. The globe changes the display language. Setup starts with four players and supports two to ten. Choose 1, 3 or 5 sips per challenge, set the number of rounds and use the category menus to choose the seven available minigames. Each round is one minigame and is estimated at about three minutes.

Turns follow the order shown in setup. Every eligible selected game has the same chance per draw. The draw supports future general challenges without advancing the solo-player order. Two Truths and a Lie, Mind Meld and Guess the Word need at least three players so there is a third guesser or someone outside the pair to receive the sips. Sips are handled by the group during play.

Sessions support up to ten devices in Drinking Edition. Pass the host device to the active player to open a card and have everyone else look away. Guest views display public rules and timing. Make the Others Laugh and Simon Says have two-minute timers. The sample turns for One Out of Ten, Mind Meld and Two Truths and a Lie are available with the rules.

The secret mission proposals are delivered separately for review.

## Version 4.21

Text Memory: cooperative Team Battles and individual Solo Showdown; no duel. Choose normal or funny, read for 60–130 seconds, then answer three questions without seeing the text. The host checks the answer key and records the result (2/3 for Beginner–Intermediate, 3/3 thereafter). Each language has two progressively expanded original story families, with 16 level/style cards and 64 localized variants. No extra equipment. The word counts stay below the specified maxima.

Trivia: 72 newly authored international questions (8 per topic/general category, one per level), each translated into EN/NL/DA/SV. The three classic trivia games now build cards with distinct internal category labels, using the existing classic bank and topic questions. Regional questions are retained as anchors with mixed-category companions. Five questions for Team Trivia and six for the existing Quickfire Facts and Trivia Board. Existing answer thresholds and durations are unchanged. Some previously multiple-choice questions are now open when the source has no appropriate choices; original classic choices are used where available. Three sports questions corrected in all four languages.

49 Team Battles games and 42 Solo Showdown games in v4.27. Use the complete release on all devices. The session namespace is versioned to avoid mismatched card indexes. Automated tests include the reading-to-question UI transition. Native-speaker review and real-device multiplayer are not verified.

## Release history

## Version 4.19 (expanded release)

Living Room Battles is a static HTML/CSS/JavaScript party-game website for **Team Battles** and **Solo Showdown**. It supports **English, Dutch and Danish**, eight difficulty levels and linked host/guest sessions (PeerJS). Deploy to a static host such as GitHub Pages: keep `index.html`, `assets/` and `src/` in their relative directories. No build or backend is required for single-device play.

## Updated V4.19: three additional games (the previous V4.19 features remain)

The updated V4.19 replaces the earlier V4.19 ZIP **without removing its supplies checklist or session synchronization fixes**. It also retains the earlier V4.18, V4.17, and older games and all three language editions.

1. **Guess with Yes and No** (`guess-with-yes-no`): Team Battles **cooperation only**. Start a **150-second timer before opening a secret card**; one player sees the object or familiar thing and may answer ONLY YES/NO to questions from other active teammates. One correct guess within 150 seconds earns the active team a point. There is **no duel and no Solo Showdown**. Every proficiency from Beginner through Grandmaster is eligible. The deck includes **12 familiar, translated objects/things per level (96 cards)**.
2. **Odd Clue Out** (`odd-clue-out`): Text-card challenge in Team Battles (**cooperation**) and Solo Showdown (**single-player challenge**). Each set has **four clearly related words plus one unrelated word**; find that odd word. Across the eight levels, the number of sets and number required correct are **Beginner 2/3, Novice 3/4, Amateur 4/5, Intermediate 5/6, Competent 6/7, Skilled 7/8, Advanced 8/9, Grandmaster 9/10**. Standard **150-second timer**. The deck has five complete cards per level (40 cards, 260 five-word sets total), with EN/NL/DA answer keys. Answers remain hidden during the timed round. **No duels.**
3. **Blind Shape Builder** (`blind-shape-builder`): Team Battles **cooperation only**, with **text card, paper, and pen/pencil**. One teammate reads and describes **seven named shapes** from the card, and another draws with **eyes closed**. **At least five of the seven** must be recognizable within **150 seconds**. The reader may not draw; a third teammate does not take over the reader/drawer role. Every level is eligible, with five translated seven-shape cards per level (40 cards). No Solo Showdown or duels.
4. **Languages, equipment, and sessions:** New titles, rule descriptions, text cards, and score conditions are written in English, Dutch and Danish. The existing V4.19 equipment checklist now identifies paper plus pen/pencil for Blind Shape Builder. Existing V4.19 user setups keep their previous selected/disabled games and gain the three previously unavailable games once. The PeerJS room namespace is separate from the earlier V4.19 build to keep an old phone from receiving unfamiliar game IDs. **Every connected phone must reload the updated version.**

The current catalogue has **46 Team Battles minigames** and **39 Solo Showdown minigames**. For the exact changes from the earlier V4.19 ZIP see `V4.19-ADDITIONAL-GAMES-FILE-CHANGES.md` and `V4.19-ADDITIONAL-GAMES-AUDIT.md`.

## Earlier V4.19 improvements: supplies checklist and more reliable linked sessions

1. **Welcome / equipment check:** After players select their teams, rounds and games and press **Start the game**, a new welcome screen lists only the physical supplies needed for those selected minigames (e.g., paper, pen/pencil, table, clear space, music service). **Every relevant item starts checked.** On all three languages and both game formats, players can uncheck supplies they do not have. Built-in phone game cards are not extra supplies; optional paper is not required.
2. **Warning and choice:** If any unchecked supply removes previously selected games, the host sees a **warning naming each affected game**, with a back button to change the checklist or a continue button that starts without those games. Without exclusions the game starts directly. Games requiring removed supplies are genuinely excluded from future rounds; if there would be no playable game left, the host must adjust the selection. The original selection is not changed before confirmation.
3. **Host/guest recovery:** PeerJS sessions now assign sequence numbers to host updates, send the current state periodically (every ~2 seconds), and let guests request fresh state on each poll and on returning to the app. This recovers a lost A→B transition without the guest leaving and entering the code again. The guest also automatically reconnects if the data connection closes or stops delivering snapshots, ignores stale packets, and reports version mismatches. The host remains the **only device that can change the game, timers or scores**.
4. **Upgrading:** Existing V4.18 setups keep their individually selected categories and minigames rather than re-enabling all games. Every device must use V4.19 for joined sessions.

## Previous V4.18 additions: new paper-plane challenge and easier word games

1. **No-E Parade:** Removed the visible game card from the live challenge. A small `?` icon now opens a separate **three-language worked example** with legal words and errors (E, duplicates, late answers). **Novice and Beginner cannot receive this game or serve as opponents.** The no-app-timer, hand-counted turns, modes and scoring remain; Dutch and Danish rules have been reviewed.
2. **Guessing the Word (team cooperation only):** Added a much easier **Novice** pack with familiar nouns, places and names. Shifted the previous Novice–Advanced packs up one level (Novice→Amateur, …, Advanced→Grandmaster), retired the old exceptionally hard Grandmaster cards, and added **30 extra easier, varied EN/NL/DA pairs to each level**. The playable total is **78 cards (390 five-word pairs)**: Novice 6, Amateur through Grandmaster 12 each. The content now mixes ordinary things, names, history, geography, art and science. A small `?` icon opens a three-language sample card with five answers/forbidden clues and allowed vs forbidden descriptions. All **150-second clock, secrecy, spoken-rule disqualification and level-specific scoring thresholds** remain unchanged.
3. **Word Length Staircase (Dutch):** Corrected its 1v1 and 2v2 wording to refer to `namen van personen, plaatsen of merken` rather than the awkward `eigennamen/eigenaam`, and corrected the scoring text accordingly.
4. **Dictionary Definitions, Dutch Solo Showdown:** The explanation now ends exactly: *“Eerder klaar? Je kunt de antwoorden voordat de tijd op is al tonen.”*
5. **Fold a Paper Plane:** New **Party Challenges** game in Team Battles and Solo Showdown. In team play **every person on both competing teams** folds and flies their own paper plane; in solo play it is a **1v1**. Use **150 seconds** to fold and fly, launch from the same line, and decide which plane flew furthest. Only the active team/player can score, and only when its plane travels furthest; a defender win or tie means zero points. **All eight proficiency levels can play each other without restrictions.** There is **no game card or example card**. Complete descriptions and equipment are available in English, Dutch and Danish.

At the time of the original V4.18 release, the catalogue contained **43 Team Battles minigames** and **38 Solo Showdown minigames**. All of these remain present in the expanded V4.19.

## Previous V4.16 addition remains available

**Guessing the Word** remains a Team Battles-only cooperation game (Novice–Grandmaster) with five answer/forbidden-clue pairs per card, a 150-second timer, 78 level-adjusted game cards (390 pairs), and English, Dutch and Danish versions. The clue-giver must not say the answer, the forbidden clue, or part of either. The players judge spoken-rule violations themselves; the app does not listen to speech. Requirements remain: Novice, Amateur and Competent **3/5**; Intermediate, Skilled, Advanced and Grandmaster **4/5**.

## Earlier V4.15 addition remains available

**Word Length Staircase** is an Amateur–Grandmaster, adjacent-level duel in Team Battles (1v1 or 2v2) or Solo Showdown (1v1). Players speak words with 3 through 9 letters in order, then repeat the sequence. They get 5 seconds per turn; there is no app timer or game card, but there is a worked-example help icon in all three languages. A defender's failure can earn the active side one point.

## Upgrading to the revised V4.19

Replace the extracted website files, keeping their original folders intact. An existing V4.18 browser setup migrates to the V4.19 language/setup screen while keeping team format, player and team names, difficulty levels, selected categories and individually enabled games. Old in-progress rounds and clocks are reset deliberately. **All linked devices must use V4.19** to participate in the same session. Update the site on every phone and reload the page.

See `V4.19-FILE-CHANGES.md` and `V4.19-FEEDBACK-AUDIT.md` for this release; the earlier reports remain in the archive.

## Testing

From the extracted website directory run `node --test tests/*.test.mjs`.

**250 automated tests passed, 0 failed:** the updated earlier tests, 14 original V4.19 tests and 15 additional-game tests. The new tests cover accurate equipment classification, team/solo availability, default-checked supplies, warnings/back/continue, selected-category preservation, Dutch/Danish/English screens, lost A→B updates, automatic polls/heartbeats, reconnects, stale-packet rejection, version mismatch and guest write protection. All primary JavaScript modules also pass `node --check`.

**Testing limitation:** The automated tests exercise the actual game module and a mocked browser DOM/PeerJS network, but not physical multiple-device operation. A Chromium graphical attempt was blocked by administrator policy (`ERR_BLOCKED_BY_ADMINISTRATOR` on localhost); real-device/browser testing is still needed before publishing. PeerJS remains dependent on internet connectivity and the external PeerJS signaling service.

## Release notes for the additional games

This is a revised build of **V4.19**, not V4.20, as requested. If you previously installed V4.19, upload this entire archive in place of that build and hard-refresh each playing device. A refreshed guest and host must use the same revised build; previous V4.19 sessions do not mix with the updated catalogue.
