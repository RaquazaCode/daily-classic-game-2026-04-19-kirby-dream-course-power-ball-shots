# Design - Kirby's Dream Course: Power-Ball Shots

## Core Loop
- Player lines up angle + power, then launches Kirby ball.
- Ball ricochets on walls and bumpers.
- Defeat every enemy (`Gordo`) in as few shots as possible.
- Clear all enemies to finish the round and earn a clear bonus.

## Twist
- **Power-ball shots**: every third shot becomes a power-ball that can chain through multiple enemies before slowing.

## Determinism
- Fixed-step simulation (`100ms` ticks).
- Seeded level layout and bumper placement.
- No `Math.random()` in runtime simulation; deterministic utility functions only.

## Controls
- `ArrowLeft/ArrowRight`: aim.
- `ArrowUp/ArrowDown`: adjust shot power.
- `Space`: shoot.
- `P`: pause.
- `R`: reset current run.
- `Enter`: restart after clear/fail.

## Win/Lose
- Win: defeat all enemies.
- Lose: no hard fail state; score penalty for excessive shot count beyond par.

## Scoring
- Base enemy clear points.
- Combo bonus for same-shot multi-hit.
- Par bonus for clearing at or under target shot count.
- Accuracy bonus based on enemy hits per shot.
