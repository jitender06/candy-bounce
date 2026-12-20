# Candy Bounce level editor

Open **Editor** in the bottom-right corner of the development home screen. The starting draft is a disposable copy of First Bite with a verified solution. Press **Replay** to see a three-star catch, then **Edit** to return. Editor runs leave campaign records and tutorial completion alone.

## Build a puzzle

1. Use **Library → New** for an empty rope setup or **Duplicate** to keep a variation. Give it a title.
2. Drag the candy, Nomi, or stars on the board. **Snap 10** enables a ten-unit snap and a grid with 50-unit spacing. The thin white box marks the 800 × 450 playable world. The highlighted circle on Nomi marks her mouth.
3. Pick an object on the right to adjust X and Y one unit at a time. Scroll the panel to change rope count, maximum length per rope, gravity or elasticity. Use Undo and Redo in the horizontally scrollable toolbar.
4. **+ Rock** adds a solid circular bumper. **+ Fan** adds a solid housing and a wind zone. Set radius, direction, wind acceleration and range. A rope can cross moving air but must clear the housing.
5. **Test** opens the regular gameplay controls. Draw ropes and tap Play, retry or edit the ropes. **Edit** brings the current rope setup back to the board. If a layout change invalidates a rope, **Test empty** starts without ropes. Undo restores the previous setup after returning.
6. **Verify** toggles the flight trace. **Replay** runs the saved setup immediately. A three-star result requires one successful catch with all three stars. A miss applies only to this setup. The tool does not search every possible rope.
7. **Save** writes the layout and current ropes to the local library, even when the puzzle is not solved yet. Resolve any geometry warnings before saving. Save before leaving. Drafts do not unlock campaign levels.

## Move a puzzle between devices

Open **JSON**, select all and copy the text to a UTF-8 JSON file. Import by pasting into the same field and choosing **Import as copy**. Keep backups outside Expo Go if you clear app data. No server or account is required.

A draft contains a level object and a solution array. Each rope contains its two endpoints and an optional signed bend. The field level.mouth is the catch target. Fan and rock positions refer to their centers.

## Batch verification

Run from the project root with Node 22.19 or newer.

```sh
npm run levels:check
npm run levels:check -- puzzles/02.json puzzles/03.json
npm run levels:check -- puzzles/
```

The first command checks all 60 reference solutions across Sugarcloud Valley, Honeydew Forest, Bubblegum Bay, Frosting Peaks and Moonberry Kingdom. The others accept exported files or a folder of JSON drafts. Any invalid draft, miss, or catch below three stars produces exit code 1. Use npm test for the full regression suite.

