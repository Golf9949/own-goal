# Design notes

## Rules that came out of playtests
- Only enemies cost lives. A missed return costs the pot: half is lost, half lands as ink that can be looped back up for about 6 s.
- Aim during the return, commit on the beat. Timing and aiming at the same instant made players tap to the beat and stop targeting.
- Aim a whole loop, not a drawn path (hard to control) or tagged targets (less fun).
- Early release still strikes but costs 3 speed steps. It is never a miss.
- No shielded enemies: having to bend round a shield was not fun.
- Pure skill, 1-3 minute runs, one device, iPhone and Android.

## Lessons
- Bots have no attention limit. They check balance and exploits, not feel.
- Record and measure the live audio on every build. A duplicate method name once silenced the whole score.

## Open
- Banking has no in-run value. Catching resets speed, so never banking survives longest (good bot, median of 12: 173 s never, 113 s banking at 120).
  Proposal, not agreed: banking pushes enemies back, harder for a bigger pot.
- Not verified: iPhone, including sound; players new to the game.
