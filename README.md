# Own Goal

**Play: https://golf9949.github.io/own-goal/** (one thumb, portrait, phone or mouse)

Your boomerang always comes back, faster each time you strike it. Walk through a bamboo grove, a river and a bell temple, fell the giant in each, and carve your next weapon from it. Then walk home.

- Press while it flies, slide to aim a loop, let go as it lands to strike.
- Keep still to catch it: that banks your pot as coins and shoves the crowd back.
- Miss, and the pot spills across the paper. Only what crosses your line costs a life.

`index.html` is the whole game and is generated. Edit `src/`, then run `sh src/build.sh`.

- `src/sim.js` rules, no DOM
- `src/world.js` places, giants, weapons, bench
- `src/game.js` input, effects, screens
- `src/music.js` score and synth
- `src/bots.js` balance: `node src/bots.js [runs] [shard 0-3] [first,casual,good,strong] [run|arms|stages]`

Design: `DESIGN.md`.
