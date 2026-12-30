# Living Room Battles V4.32

Based on the exact delivered V4.31 website ZIP. Guess the Animal Sound in Team Battles and Solo Showdown now uses 200 new, locally bundled recordings. The old animal and everyday sound files have been removed. The 200 new recordings are labelled internally by eight difficulty levels, with 25 sounds per level, from recognisable Beginner calls to the most obscure Grandmaster calls. Each also has one of seven animal categories: pets and farm animals, wild mammals, birds, marine animals, insects, reptiles or amphibians. A five-sound card never repeats the same animal.

The play controls remain manual and the timer remains 150 seconds. The answer key is available in English, Dutch, Danish and Swedish; category labels remain hidden during play. The recording credits list each original source, creator, license and audio edit. Upload the complete `assets/animal-sounds/` folder along with the site. Versioned audio filenames avoid mixing these answers with older cached recordings.

Saved V4.31 setups and scores migrate. An animal sound card already in progress restarts hidden with a fresh timer because its old audio IDs no longer match. Shared devices must all use V4.32. Run `node --test tests/*.test.mjs` to verify the site after extraction. See V4.32-FILE-CHANGES.md for the changed, added and removed files.

## Run and deploy

Extract the ZIP into a fresh folder. Serve `index.html`, `src/` and `assets/` together over HTTP(S). Run `python3 -m http.server 8000` from the extracted folder for local play, then open http://localhost:8000. For an existing GitHub Pages deployment, replace the previous site files with these extracted files in the same commit, deleting obsolete files from the deployment directory. No build step is required.
