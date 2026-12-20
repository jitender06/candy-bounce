# Candy Bounce · Phase 2

First Bite uses the prototype art and one straight rope. The approved Nomi and First Bite sheets are concept references. Production artwork and curved physics belong to later phases.

## Extending a level

- Define a stable level id in src/game/level.ts. It doubles as the local best-score key. The current rules assume three stars, one rope and a stationary mouth.
- Use the 800 × 450 world for physics and artwork. The viewport centers it without stretching. Convert touch positions with toWorld.
- Register local artwork modules with static require calls in the level assets array. It is empty while the art is procedural. App.tsx preloads the array before mounting the screen. Remount the asset loader keyed by level id when adding level selection.
- Keep physics independent of screen pixels, storage and React. flight.ts advances one 1/120 second tick. engine.ts copies the flight before advancing it, limits elapsed time after a stall and handles edits, undo, retries and pause.
- useGame.ts owns the frame clock and haptics. GameScreen.tsx owns touch input, app lifecycle and controls. Scene.tsx and Sky.tsx draw the world.
- progress.ts preserves the existing first-bite key. Only successful runs count. Failed writes are logged.

## Verification

Run npm test with Node 22.19 or newer, npm run typecheck and npm run lint. In a development build long-press the level name to toggle the JS frame-rate sample, tick and viewport dimensions. The sample updates every half second during flight and is not a GPU benchmark.

On the phone check endpoint and whole-rope dragging, pause during contact, background and resume, retry, and the previous best after a reload.

## Phase 3 — Nomi

Nomi replaces the prototype bird. Keep docs/mascots/nomi.png bundled and at its original dimensions. The paths in src/ui/nomiParts.ts reference that sheet directly. The preloaded sheet supplies the seated, catching and puffed-cheek poses. src/ui/Nomi.tsx draws the parts and eyes, and src/game/nomi.ts selects reactions independently of collision decisions.

Device review: wait six seconds for hunger and eighteen for sleep. Drag to wake Nomi and change her gaze. Watch her brace, spring and open her mouth. Compare a miss, an ordinary catch and a perfect catch. Check wing and neck seams as poses change. Pause should stop movement and Retry should interrupt the celebration.

## Phase 4 — Sugarcloud Valley

Keep docs/first-bite-nomi.png at 1672 × 941. Sky.tsx and valley.ts use this bundled painting as a texture atlas. The shader reconstructs the background from unobstructed regions, and the foreground island, peppermint and stars use independent silhouettes. The ambient clock stops during pause and with the operating system reduced-motion setting. Nomi and the candy simulation have independent clocks.

Phone review: check the cloud banks during a full drift cycle, waterfall glints, and the ground beneath Nomi. Check the collectible edges, spin and star pickup in flight, then pause and resume. Compare frame-rate readings during flight against Phase 3.

## Phase 5 — Elastic ropes

Each rope stores two anchors and an optional signed midpoint bend relative to the chord length. src/game/rope.ts fits one smooth quadratic arc per stroke. Straight strokes stay straight. Loops and complex strokes simplify to a single bend. Length is measured along the arc. The dot edits curvature, rings edit endpoints, and dragging elsewhere on the strand translates both anchors.

The fixed-step flight solver uses the nearest point on the resting arc. A half-cycle spring compresses along the impact normal, then releases with slightly reduced speed. Stronger hits stretch farther. Endpoints are stiffer than the middle. The post-release ripple in Strand.tsx is decorative. First Bite has one rope. Future levels can raise ropeCount and use the same per-rope maxLength.

Device review: compare flat, sloped and bowed strokes, edit each grip, undo/redo and retry, then pause during impact. Confirm the meter and haptics at the length limit and the striped feedback over Nomi.

## Phase 6 — First Bite controls and feedback

Controls.tsx draws painted controls from the same atlas as the valley. Retain the original pixel dimensions. The cloud panel awards the current run’s stars and shows the prior record. Play again stays available throughout the celebration. First Bite is currently the only playable level.

The tutorial responds to the setup state, edits and the last trail. Dismissal and winning persist locally. Pause → How to play restores guidance without resetting physics. Pause → Sound stores an independent local preference.

Run node scripts/sounds.mjs to rebuild the eight original mono PCM cues. npm test checks the audio headers, peaks and cue sequence. Verify actual loudness, latency, touch targets and animation transitions on a device.

## Phase 7 — Navigation and preferences

index.ts loads Expo Router. The root layout keeps the status bar hidden and owns the optional background music. The native splash uses a violet launch color. A short, skippable-by-reduced-motion Nomi introduction leads to the painted home menu. Menu hit regions use the original 1672 × 941 artwork coordinates.

- Play opens First Bite. Choose World opens the five destinations and the Sugarcloud Valley map. Only First Bite has physics data. Other destinations are previews and must stay locked until playable.
- The map, world totals and three achievements use the existing best score. A zero-star catch still completes First Bite.
- Settings and the in-game sound toggle share local preferences. Music starts off. The reduced-motion preference limits ambient animation and transitions. The operating system can also request reduced motion.
- Pause links to Home and Levels. Android Back toggles pause during a puzzle. The result screen can replay or return to Levels.

When updating an existing Metro session after installing the router, restart with npx expo start --go --lan --clear from candy-bounce if a reload still shows the old entry point. Check the settings gear, return paths, locked locations and saved stars on device.

## Phase 9 · Sugarcloud Valley

The ordered layouts in src/game/valleyLevels.ts use stable save IDs. Each catch unlocks the next island. A missing record differs from a zero-star win. Replays preserve the best score. Play resumes at the first unfinished island or the finale after completion. The map allows replaying earlier islands.

The first three islands teach launch angle and distance. Islands 4–6 introduce second landings and rocks. Islands 7–9 add wind and branching paths. The final three combine three landings with tighter clearances.

Run npm run levels:check after tuning a layout or changing physics. The solutions in tests/solutions.mjs stay outside the app. Run npm test to check rope placement, impacts, all 36 stars at four frame rates, the alternate catch on Two Routes and unlock rules. Test touch accuracy and difficulty separately on a phone.

## Phase 10 · Achievement progress

Settings → Achievements shows seven badges calculated from saved island bests. A zero-star win counts toward island milestones. Replaying an island can raise its star contribution up to three. The Sugar crown requires all 36 stars. Existing saves qualify immediately without an additional storage key.

On victory, compare the previous best with the new score to identify newly earned badges. The result card names the last milestone reached and counts any additional badges. The editor preview bypasses campaign rewards.

## Phase 11 · Honeydew Forest

Sunset Feast unlocks Berry Boing, even with zero stars. The map uses world=2 and shows local island numbers 1–12. Gameplay routes use stages 13–24. Existing save IDs stay intact. Each world has 36 stars, with 72 across both. Forest friend and Honey crown track clears and perfect catches in the second world.

The Forest component draws the layered canopy behind the scene and map. Spring berries have pink chevrons. Their outgoing speed normal to the surface is 125% of the incoming normal speed. Amber honey drops return 22%. Both preserve tangential speed. Place either from the editor using + Berry or + Honey.

The campaign data lives in src/game/forestLevels.ts. Reference ropes live in tests/forestSolutions.mjs. The test suite verifies each solution at four frame rates, checks migration of Valley saves and replays each route with individual berries and honey drops removed to check their contribution.

## Phase 12 · Bubblegum Bay

Forest Feast opens Pop Up. Map world 3 covers campaign stages 25–36. Bay explorer requires twelve Bay clears. Pearl crown requires all 36 Bay stars. Earlier world badges use separate score ranges. The full campaign now has 108 stars.

The editor offers + Bubble and + Shell. A bubble pops on contact, keeps horizontal speed and gives at least 340 units per second of upward speed. Each flight tracks its own popped bubbles by obstacle index. Retry restores them. A descending candy hitting the top of a shell launches to the right at 370 units per second and upward at 240. The sides behave like rock. Both pieces block rope placement.

Bay.tsx uses the scenery clock for wave movement. The game and the map share the coastal background. The reference layouts are in src/game/bayLevels.ts and their replay fixtures are in tests/baySolutions.mjs. Run npm test and npm run levels:check after changing the obstacles.

## Phase 13 · Frosting Peaks

Bay Banquet opens Ice Slide. Map world 4 covers stages 37–48. Summit club tracks twelve Peaks clears. Frost crown tracks twelve perfect catches. Older saves retain their scores and the full campaign has 144 stars.

Use + Ice and + Flake in the editor. Ice converts a top landing into a glide along the surface in the incoming horizontal direction. Snowflakes cancel downward speed and reduce gravity to 18% for 72 free-flight ticks. A second snowflake refreshes the timer. The frost halo and trail fade at the end of the effect. Retry resets all flakes and the timer.

Peaks.tsx draws the winter scene on the map and during gameplay. Snowfall follows the shared scenery clock and its reduced motion preference. The layouts and tips live in src/game/peaksLevels.ts. The reference ropes live in tests/peaksSolutions.mjs. Run npm test and npm run levels:check to verify the campaign after editing.

## Phase 14 · Moonberry Kingdom

Summit Treat unlocks Moon Pull. Map world 5 covers campaign stages 49–60. Royal Feast finishes the campaign. Royal guest tracks twelve Kingdom wins. Moon crown tracks twelve perfect catches. A perfect campaign awards 180 stars across 60 islands.

The editor adds + Moon and + Gates. A crescent reverses gravity for 48 free-flight ticks. Another crescent refreshes the duration. Snowflakes and crescents replace each other. The golden halo fades near the end of reverse gravity. A pink entry transports the candy center to the blue exit without changing velocity. Gates and crescents are consumed once per flight. Retry restores them. Gates occupy two obstacle slots and can be moved individually. Deleting either removes the pair.

Kingdom.tsx draws the night sky and castle. moonLevels.ts holds the layouts and hints. The reference ropes in tests/moonSolutions.mjs stay outside the app. Run npm test and npm run levels:check after tuning.

## Phase 15 · Presentation and balance

Flight stores the collection tick for each star and the most recent obstacle contact. The Skia effects use simulation time so pause freezes each burst. Contact cues share these events. The audio bank loads common cues and the current level's obstacle sounds when sound is enabled. Regenerate the original PCM files with node scripts/sounds.mjs.

Candy compression follows the contact normal and strand depth. Reduced motion keeps the gravity halo and skips bursts, trails during flight, squash, spin and the map and result entrances. Static gems, obstacles and counters are memoized. Trail arrays are copied only on sample ticks. The rope collision check bounds the full quadratic bend before computing the nearest point.

### Placement tolerance

Run npm run levels:balance to replay each reference 100 times with independent seeded offsets from −4 to +4 world units per endpoint coordinate. Invalid placements count as misses. The report flags levels below 55 catches or above 10 invalid placements for review. This measures tolerance around a known solution. It does not predict how quickly a player will discover the route.

| World | Before | After | Attempts |
| --- | ---: | ---: | ---: |
| Sugarcloud Valley | 929 | 1014 | 1200 |
| Honeydew Forest | 946 | 1022 | 1200 |
| Bubblegum Bay | 1022 | 1051 | 1200 |
| Frosting Peaks | 1096 | 1151 | 1200 |
| Moonberry Kingdom | 1097 | 1121 | 1200 |

The star pickup radius changed from 33 to 36 world units and the catch radius from 35 to 40. The pass also adjusted obstacle clearances, selected landing targets, Twin Berries spacing and the Two Routes rope budget. Existing best scores and IDs remain valid.

For a phone playtest, check the First Bite tutorial, the two impacts in Twin Berries, bubble and shell cues in Pearl Dive, the ice clearance in Summit Treat and the two portal bursts in Royal Feast. Compare sound off and reduced motion. Check frame pacing during a three-rope flight with the development FPS display (long press the level title).

## Full-screen landscape layout

The home menu uses menuLayout and menuShader. The title and Nomi keep a uniform scale. Extra width goes into the painted sky and clouds. The press targets use the same left and right origins as the rendered artwork.

screenLayout keeps an 800 × 450 physics space inside the device safe area. The background covers the window independently. Map icons and hit targets share distributed centers. HUD buttons and pause controls respect the safe area. The Android navigation bar is requested hidden through expo-navigation-bar.

Run npm run qa:release for the layout matrix, campaign replays and bundle checks. On devices, check both landscape orientations, system gestures, returning from the background, each painted home button, and a rope drag beside the left and right edges. Verify on gesture and three-button Android devices as well as a tablet.
