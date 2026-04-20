import { createGame, shoot, advanceTime, renderGameToText } from '../src/game-core.js';

const state = createGame();
shoot(state);
advanceTime(state, 1500);

const text = renderGameToText(state);
if (!text.includes('score=')) {
  throw new Error('self-check failed: missing score in text render');
}
if (!text.includes('shotsTaken=1')) {
  throw new Error('self-check failed: expected one shot in text render');
}

console.log('self-check complete');
