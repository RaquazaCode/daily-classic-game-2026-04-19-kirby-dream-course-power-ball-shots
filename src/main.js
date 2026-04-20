import {
  createGame,
  adjustAim,
  adjustPower,
  shoot,
  stepGame,
  advanceTime,
  togglePause,
  resetGame,
  renderGameToText,
  constants
} from './game-core.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const hud = document.getElementById('hud');
const state = createGame();

function drawCourse() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#97d9a5';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#7ab58a';
  ctx.fillRect(0, 0, canvas.width, 70);
  ctx.fillRect(0, canvas.height - 70, canvas.width, 70);

  ctx.strokeStyle = '#33543c';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

  for (const bumper of state.bumpers) {
    ctx.fillStyle = '#4e86c5';
    ctx.beginPath();
    ctx.arc(bumper.x, bumper.y, constants.BUMPER_RADIUS, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const enemy of state.enemies) {
    ctx.fillStyle = '#50385a';
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, constants.ENEMY_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d9c8ff';
    ctx.beginPath();
    ctx.arc(enemy.x - 5, enemy.y - 3, 2.4, 0, Math.PI * 2);
    ctx.arc(enemy.x + 5, enemy.y - 3, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = state.currentShotIsPower ? '#ffd15f' : '#ff8fb3';
  ctx.beginPath();
  ctx.arc(state.ball.x, state.ball.y, constants.BALL_RADIUS, 0, Math.PI * 2);
  ctx.fill();

  if (!state.ball.moving && state.phase !== 'won') {
    const aimRads = (state.aimDeg * Math.PI) / 180;
    const previewLength = 62 + state.shotPower * 4;
    const px = state.ball.x + Math.cos(aimRads) * previewLength;
    const py = state.ball.y + Math.sin(aimRads) * previewLength;

    ctx.strokeStyle = '#1f2e24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(state.ball.x, state.ball.y);
    ctx.lineTo(px, py);
    ctx.stroke();
  }
}

function updateHud() {
  const parState = state.shotsTaken <= state.parShots ? 'on pace' : 'over par';
  hud.textContent = [
    `Score: ${state.score}`,
    `Shots: ${state.shotsTaken}/${state.parShots} (${parState})`,
    `Enemies: ${state.enemies.length}`,
    `Aim: ${state.aimDeg.toFixed(0)}°`,
    `Power: ${state.shotPower.toFixed(0)}`,
    `Power Shot: ${state.currentShotIsPower ? 'ACTIVE' : 'normal'}`,
    `State: ${state.phase}`,
    state.message
  ].join(' | ');
}

function tick() {
  stepGame(state);
  drawCourse();
  updateHud();
}

setInterval(tick, 100);

window.addEventListener('keydown', (event) => {
  switch (event.code) {
    case 'ArrowLeft':
    case 'KeyA':
      adjustAim(state, -5);
      break;
    case 'ArrowRight':
    case 'KeyD':
      adjustAim(state, 5);
      break;
    case 'ArrowUp':
    case 'KeyW':
      adjustPower(state, 1);
      break;
    case 'ArrowDown':
    case 'KeyS':
      adjustPower(state, -1);
      break;
    case 'Space':
      shoot(state);
      break;
    case 'KeyP':
      togglePause(state);
      break;
    case 'KeyR':
      resetGame(state);
      break;
    case 'Enter':
      if (state.phase === 'won') {
        resetGame(state);
      }
      break;
    default:
      break;
  }

  drawCourse();
  updateHud();
});

window.advanceTime = (ms) => {
  advanceTime(state, ms);
  drawCourse();
  updateHud();
  return state;
};

window.render_game_to_text = () => renderGameToText(state);

window.gameState = state;

drawCourse();
updateHud();
