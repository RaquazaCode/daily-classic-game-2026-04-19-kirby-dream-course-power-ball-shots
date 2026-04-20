# daily-classic-game-2026-04-19-kirby-dream-course-power-ball-shots

<div align="center">
  <h3>Deterministic Kirby's Dream Course-inspired ricochet puzzle with scheduled power-ball shots.</h3>
  <p>Plan angle and strength, clear every Gordo, and optimize score through combo chains and par pacing.</p>
</div>

<div align="center">
  <h3>Media</h3>
  <img src="./artifacts/playwright/screen-start.png" alt="Start screen" width="72%" />
</div>

## Quick Start
```bash
/opt/homebrew/bin/pnpm install
/opt/homebrew/bin/pnpm dev
```

## How To Play
- Aim using `Arrow Left/Right` (`A/D`).
- Change power with `Arrow Up/Down` (`W/S`).
- Press `Space` to shoot.
- Press `P` to pause/resume.
- Press `R` to reset current run.
- Press `Enter` after clear to restart.

## Rules
- Fixed-step deterministic simulation at `100ms` per tick.
- The shot bounces on walls and bumpers.
- Clearing all Gordos ends the round immediately.
- Every third shot is automatically a power-ball shot.

## Scoring
- `+125` per enemy hit.
- Combo bonus: `+60 * (comboIndex - 1)` inside a single shot.
- `-20` per shot taken.
- `+250` par bonus if cleared in `<= 6` shots.
- Accuracy bonus: `round((totalHits / shots) * 50)`.

## Twist
- **Power-ball shots**: each third shot gains extra momentum retention to sustain multi-hit chains.

## Verification
```bash
/opt/homebrew/bin/pnpm test
/opt/homebrew/bin/pnpm build
/opt/homebrew/bin/pnpm capture
```

## Project Layout
- `src/` deterministic simulation, input handling, rendering, browser hooks
- `tests/` deterministic behavior checks for game rules
- `scripts/` build, self-check, and Playwright capture scripts
- `docs/plans/` implementation notes and action payload definition
- `artifacts/playwright/` screenshot/GIF/text evidence
- `assets/` local static assets placeholder

## GIF Captures
- Opening Shot: `artifacts/playwright/clip-01-opening-shot.gif`
- Power-ball Activation: `artifacts/playwright/clip-02-power-ball-activation.gif`
- Clear State: `artifacts/playwright/clip-03-clear-state.gif`
