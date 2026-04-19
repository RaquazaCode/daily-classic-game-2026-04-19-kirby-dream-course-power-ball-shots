# Implementation Plan

1. Build deterministic game-core with state machine, shot physics, and collision rules.
2. Add renderer + input in browser entrypoint.
3. Expose required hooks: `window.advanceTime(ms)` and `window.render_game_to_text()`.
4. Add tests for deterministic ticks, scoring, pause/reset, and power-ball cadence.
5. Add build/self-check/capture scripts and Playwright artifacts pipeline.
6. Verify install/test/build/capture before git publish.
