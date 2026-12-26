# Own Goal

One-thumb arcade game. A boomerang comes back faster each time you strike it.
Press while it flies, slide to aim a loop, let go as it lands to strike. Hold still to catch it and bank your pot. Miss, and the pot spills across the paper.

`index.html` is the whole game and is generated. Edit `src/`, then run `sh src/build.sh`.

- `src/sim.js` rules, no DOM
- `src/game.js` drawing, input, effects
- `src/music.js` score and synth
- `src/bots.js` balance bots: `node src/bots.js [runs] [shard 0-3]`
- `src/check-names.js`, `src/check-score.js` build checks

Design history: `DESIGN.md`.
