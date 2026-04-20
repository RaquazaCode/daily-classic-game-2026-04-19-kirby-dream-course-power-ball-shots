import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame,
  shoot,
  advanceTime,
  adjustAim,
  adjustPower,
  togglePause,
  resetGame,
  renderGameToText
} from '../src/game-core.js';

test('shoot enters running state and increments shots', () => {
  const state = createGame();
  const fired = shoot(state);

  assert.equal(fired, true);
  assert.equal(state.phase, 'running');
  assert.equal(state.shotsTaken, 1);
  assert.equal(state.ball.moving, true);
});

test('every third shot is a power-ball shot', () => {
  const state = createGame();

  shoot(state);
  advanceTime(state, 30000);
  shoot(state);
  advanceTime(state, 30000);
  shoot(state);

  assert.equal(state.shotsTaken, 3);
  assert.equal(state.currentShotIsPower, true);
});

test('pause prevents time progression', () => {
  const state = createGame();
  shoot(state);
  togglePause(state);
  const beforeTick = state.tick;

  advanceTime(state, 1000);

  assert.equal(state.tick, beforeTick);
});

test('aim and power adjust only before shot', () => {
  const state = createGame();
  adjustAim(state, 15);
  adjustPower(state, 2);

  assert.equal(state.aimDeg, -20);
  assert.equal(state.shotPower, 13);

  shoot(state);
  const lockedAim = state.aimDeg;
  adjustAim(state, 30);

  assert.equal(state.aimDeg, lockedAim);
});

test('reset restores initial score and shots', () => {
  const state = createGame();
  shoot(state);
  advanceTime(state, 5000);
  resetGame(state);

  assert.equal(state.score, 0);
  assert.equal(state.shotsTaken, 0);
  assert.equal(state.phase, 'ready');
});

test('render text includes deterministic keys', () => {
  const state = createGame();
  const text = renderGameToText(state);

  assert.match(text, /phase=ready/);
  assert.match(text, /shotsTaken=0/);
  assert.match(text, /enemiesLeft=4/);
});
