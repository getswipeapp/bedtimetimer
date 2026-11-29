# Rya Bedtime V3.1
Replace V2 files in the existing GitHub repository with this ZIP's contents (including api/). Vercel framework Other; remove any explicit static-only output directory override if it prevents functions from deploying. Set ELEVENLABS_API_KEY (already configured) and BEDTIME_PASSWORD (choose a unique random password at least 12 characters long) in Vercel environment variables, then redeploy. Do not commit secrets. Unlock once in Messages. The password is remembered in local browser storage on this device; use Settings & backup > Forget unlock on shared devices. The endpoint rejects unauthorized requests, but does not implement distributed rate limiting; keep the ElevenLabs key credit cap enabled. No paid services are added by the app itself.

The included tub MP3 is the supplied recording. Only messages with audio appear in the library. V3.1 removes text-only starter messages and timers referencing them during migration; existing audio and its timers are retained. Generate or import new messages, then save. Edit existing message rows to replace their audio. Add saved messages to Timers with +. Tap Edit on timers to change effects, sound, timing, ordering, or delete. Preview effects from timer settings. Each timer plays a jingle then saved audio; a routine starts the next timer after audio playback. Effects are procedural canvas graphics and synthesized sound variations, not licensed audio samples. Keep the phone awake; Safari can suspend background playback and may require retrying audio. Local IndexedDB data is device/browser-specific; export backups. V2 routine text/timing and recordings migrate when accessible on the same origin, but old robot voices are not reused. V3 does not yet include a custom jingle generator; the existing bundled jingle is optional per timer.

V3.2: iPhone-first timer layout, scroll wheels, dismissible editor, add timer, seconds precision. Existing IndexedDB and API configuration unchanged.

V3.3: Playtime tab adds six learning games and all six existing visual effects for unlimited standalone play. Games feature easy/medium/hard choices, listening, gentle feedback, shape dragging, memory pairs and apple counting. Memory uses shape pictures, not animal artwork. Learning game sounds are synthesized; no external sound assets. In Playtime > Grown-up settings, unlock in Messages, select a voice, then Prepare voice pack; explicit confirmation shows number of clips and text characters. Generation stores individual clips in a separate IndexedDB database and resumes missing clips. The existing timer backup does not include the game voice pack. Before generation, speech uses the browser/device voice where available. No API requests during games. Timer expiration interrupts play and runs the saved announcement and effect. Existing app data and API environment variables unchanged. Browser smoke tests used Chromium with inline source and mocked storage because navigation is blocked in this environment; real Safari, offline storage, and live voice generation require device verification.

## V3.4
Expanded learning pools and visible options, counting ranges 1–5 / 6–10 / 11–20, missing-number challenge, up to six memory pairs, lowercase letters, twelve shapes, sixteen colors, updated visual styling and top-right close buttons. Test one clip before generating a full pack; successful test is cached. Provider error details are redacted for API key/password and displayed in the app. Existing saved data and API configuration are retained. Letter phonics and illustrated characters are not implemented in this revision. Live provider and iPhone tests are required.

V3.5: Apple Pop Classic restores the V3.3 card mechanic with random ranges 1–10/15/20. Count With Me remains unchanged. Drawing Pad includes five tools, twelve colors, undo and new page. Drawings are temporary and are cleared when leaving the activity.

## V4.0
Playtime rebuilt. Every game has its own look; the Home button (top left) and Listen button (top right) are the same size and position in every game and in the Just-for-fun effects. Game options (mode and level) moved behind the lock button at the bottom left of each game: press and hold it. Options are remembered per game on the device.

New games: Apple Tree (pick apples into a basket, count up to 20, then feed the hedgehog to count back down) and Shopping (shopping-list or free-shop mode, three aisles, food piles up in the cart, checkout counts the items). Apple Pop Classic is unchanged. Count With Me adds Count down. Number Pop adds Count back. Memory Match now uses food pictures.

Voice pack: the original clip texts are unchanged, so clips already saved still work; new lines for the new games are appended and "Prepare voice pack" only generates what is missing. Generation retries busy/network errors, keeps the screen awake, and explains the ElevenLabs "payment_required" error. The voice list now shows default voices first and marks library voices "(paid plan)": free ElevenLabs accounts cannot use library voices through the API.

Timers and Messages: night-sky skin and a progress ring around the clock (skin.css, skin.js). Timer logic in app.js is unchanged apart from the voice list sorting. New files: skin.css, skin.js. Changed: index.html, games.js, games.css, app.js, api/eleven.js, sw.js.

## V4.1
Per-game voice packs. In Playtime > Grown-up settings, "Voice pack for" chooses All games (default voice) or one game. A game with its own pack uses it; missing lines fall back to the default pack, then the device voice. Prepare voice pack generates through the API for whichever is selected.

Free route (no API): with a game selected, the panel shows that game's lines in parts of 10. Copy a part's script, generate it on the ElevenLabs website with the Eleven Multilingual v2 model (the script uses break tags, which v3 ignores), download the MP3 and import it; the app cuts it at the pauses and saves one clip per line. Tap the lines to check them. Export game packs / Import game packs moves packs between devices (for example computer to iPhone).

## V5.0
Second pass on every game. Speech is never cut off: a new line waits for the current one and only the newest waiting line is kept. Instructions are spoken once per game (and on Listen); rounds speak only the target; a wrong tap is a soft sound, and the target repeats after the second miss.

Apple Tree: the fruit (apples, oranges, pears, lemons, plums, peaches), the animal to feed (eight) and the sky (night, dusk, day) change every round; a bird flies by. Shopping: seven aisles she can browse (Fruit, Veggies, Meat, Dairy, Bakery, Sweets, Pantry), 63 foods, a cart that fills, a bag button to check out; list mode can send her across aisles. Count With Me: a different treat each round flies to the bear. ABC Pop: adds "A is for apple" picture rounds. Number Pop: adds "How many?" counting rounds; modes for missing number and count back. Shape Adventure and Color Splash collect what she found along the bottom; colors are shown on different objects. Memory Match: flip cards, animals one round and food the next. Drawing Pad: picture stamps and a rainbow color. Apple Pop Classic is unchanged.

The spoken lines changed in this version, so do not generate voice packs until the voice script is final.

## V5.1
All game pictures are now drawn artwork in art.js (100 illustrations: 63 foods, animals, alphabet pictures, stamps). No emoji anywhere. New file: art.js.

## V5.2
Shopping defaults back to "Find the food": one food is asked at a time, with its picture. Swipe the shelf left or right to change aisle. Device-voice lines no longer stall. Page zoom is disabled (viewport + touch-action). Memory Match uses a simple flip, shows a mismatch longer, and highlights each matched pair before moving on. Number Pop starts at 1 to 5 with dots under each number, three choices, and says the number she tapped when it is wrong.

## V5.3
Counting never skips or cuts a number: in Apple Tree and Count With Me the next tap waits until the number has been spoken. ABC Pop, Number Pop, Shape Adventure and Color Splash show the target on a large card above the choices (tap it to hear it again). ABC Pop has 4, 6 or 8 letters; Shape Adventure 4 or 6 shapes that can be tapped or dragged into a large hole. Count With Me is now a scene (picnic, honey shelf, pond, berry bush) with treats scattered around; the bear gets rounder as he eats.

## V5.4
Shopping screen simplified: one large card shows the food being asked for (tap it to hear it again); the aisle buttons and the item list are gone. A slim sign names the current aisle with left/right arrows; swiping the shelf also changes aisle, and an arrow pulses when the food is in another aisle. Food labels no longer get cut off.

## V5.5
Two new games. Christmas Tree: drag or tap ornaments from the box onto the tree (seven ball colors, star, heart, bell, candy cane, snowflake, bow); each is named as it is hung; tap the star to light the tree, count the ornaments and get presents. Feed the Zoo: each animal (monkey, elephant, giraffe, lion, penguin, bear, bunny, pig) wants one food; feed it one at a time, counted, until its plates are full. Praise lines no longer try to say her name. Shopping asks for 5 foods per aisle and walks through 2 aisles (3 on Medium and Hard) before checkout, always asking for food in the current aisle.

## V5.6
Feed the Zoo: each animal now eats a mixed meal of foods it likes (never the same food twice in a row); the bubble shows the next food and the four choices change each time. Food pictures fill their cards.
