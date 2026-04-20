export const TICK_MS = 100;

const COURSE_WIDTH = 960;
const COURSE_HEIGHT = 640;
const BALL_RADIUS = 12;
const ENEMY_RADIUS = 16;
const BUMPER_RADIUS = 26;
const FRICTION = 0.985;
const STOP_SPEED = 8;

const INITIAL_ENEMIES = [
  { id: 'g1', x: 260, y: 210 },
  { id: 'g2', x: 710, y: 190 },
  { id: 'g3', x: 340, y: 470 },
  { id: 'g4', x: 660, y: 430 }
];

const BUMPERS = [
  { x: 480, y: 220 },
  { x: 240, y: 380 },
  { x: 720, y: 360 }
];

const START_BALL = { x: 120, y: 520 };
const PAR_SHOTS = 6;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function reflect(velocity, normal) {
  const dot = velocity.vx * normal.x + velocity.vy * normal.y;
  return {
    vx: velocity.vx - 2 * dot * normal.x,
    vy: velocity.vy - 2 * dot * normal.y
  };
}

function createState() {
  return {
    tick: 0,
    phase: 'ready',
    paused: false,
    width: COURSE_WIDTH,
    height: COURSE_HEIGHT,
    parShots: PAR_SHOTS,
    score: 0,
    shotsTaken: 0,
    totalEnemyHits: 0,
    aimDeg: -35,
    shotPower: 11,
    powerShotArmed: false,
    currentShotIsPower: false,
    ball: {
      x: START_BALL.x,
      y: START_BALL.y,
      vx: 0,
      vy: 0,
      moving: false
    },
    enemies: INITIAL_ENEMIES.map((enemy) => ({ ...enemy })),
    bumpers: BUMPERS.map((bumper) => ({ ...bumper })),
    shotComboHits: 0,
    message: 'Line up your shot. Clear all Gordos.'
  };
}

export function createGame() {
  return createState();
}

export function resetGame(state) {
  const next = createState();
  Object.assign(state, next);
  return state;
}

export function togglePause(state) {
  if (state.phase === 'won') {
    return state;
  }
  state.paused = !state.paused;
  state.phase = state.paused ? 'paused' : state.ball.moving ? 'running' : 'ready';
  state.message = state.paused ? 'Paused.' : state.message;
  return state;
}

export function adjustAim(state, deltaDeg) {
  if (state.ball.moving || state.paused || state.phase === 'won') return state;
  state.aimDeg = clamp(state.aimDeg + deltaDeg, -175, -5);
  return state;
}

export function adjustPower(state, delta) {
  if (state.ball.moving || state.paused || state.phase === 'won') return state;
  state.shotPower = clamp(state.shotPower + delta, 4, 20);
  return state;
}

export function shoot(state) {
  if (state.paused || state.ball.moving || state.phase === 'won') return false;

  state.shotsTaken += 1;
  state.currentShotIsPower = state.shotsTaken % 3 === 0;
  state.powerShotArmed = state.currentShotIsPower;

  const radians = (state.aimDeg * Math.PI) / 180;
  const speed = state.shotPower * 24;
  state.ball.vx = Math.cos(radians) * speed;
  state.ball.vy = Math.sin(radians) * speed;
  state.ball.moving = true;
  state.phase = 'running';
  state.shotComboHits = 0;
  state.message = state.currentShotIsPower ? 'Power-ball shot!' : 'Shot in motion';

  state.score -= 20;
  return true;
}

function resolveWallBounce(ball, width, height) {
  if (ball.x - BALL_RADIUS < 0) {
    ball.x = BALL_RADIUS;
    ball.vx = Math.abs(ball.vx);
  } else if (ball.x + BALL_RADIUS > width) {
    ball.x = width - BALL_RADIUS;
    ball.vx = -Math.abs(ball.vx);
  }

  if (ball.y - BALL_RADIUS < 0) {
    ball.y = BALL_RADIUS;
    ball.vy = Math.abs(ball.vy);
  } else if (ball.y + BALL_RADIUS > height) {
    ball.y = height - BALL_RADIUS;
    ball.vy = -Math.abs(ball.vy);
  }
}

function resolveBumperBounce(state) {
  for (const bumper of state.bumpers) {
    const d = distance(state.ball.x, state.ball.y, bumper.x, bumper.y);
    if (d <= BALL_RADIUS + BUMPER_RADIUS && d > 0) {
      const normal = { x: (state.ball.x - bumper.x) / d, y: (state.ball.y - bumper.y) / d };
      const reflected = reflect({ vx: state.ball.vx, vy: state.ball.vy }, normal);
      state.ball.vx = reflected.vx * 1.02;
      state.ball.vy = reflected.vy * 1.02;
      state.ball.x = bumper.x + normal.x * (BALL_RADIUS + BUMPER_RADIUS + 0.5);
      state.ball.y = bumper.y + normal.y * (BALL_RADIUS + BUMPER_RADIUS + 0.5);
    }
  }
}

function resolveEnemyHits(state) {
  const remaining = [];
  for (const enemy of state.enemies) {
    const d = distance(state.ball.x, state.ball.y, enemy.x, enemy.y);
    if (d <= BALL_RADIUS + ENEMY_RADIUS) {
      state.totalEnemyHits += 1;
      state.shotComboHits += 1;
      state.score += 125;

      if (state.shotComboHits > 1) {
        state.score += 60 * (state.shotComboHits - 1);
      }

      if (state.currentShotIsPower) {
        state.ball.vx *= 1.05;
        state.ball.vy *= 1.05;
      } else {
        state.ball.vx *= 0.8;
        state.ball.vy *= 0.8;
      }
    } else {
      remaining.push(enemy);
    }
  }
  state.enemies = remaining;
}

function finishRoundIfCleared(state) {
  if (state.enemies.length > 0) return;
  state.phase = 'won';
  state.ball.moving = false;
  state.ball.vx = 0;
  state.ball.vy = 0;

  if (state.shotsTaken <= state.parShots) {
    state.score += 250;
  }

  const accuracy = state.totalEnemyHits / Math.max(1, state.shotsTaken);
  state.score += Math.round(accuracy * 50);
  state.message = 'Course clear! Press Enter to restart.';
}

export function stepGame(state) {
  if (state.paused || state.phase === 'won') {
    return state;
  }

  state.tick += 1;

  if (!state.ball.moving) {
    return state;
  }

  state.ball.x += state.ball.vx * (TICK_MS / 1000);
  state.ball.y += state.ball.vy * (TICK_MS / 1000);

  resolveWallBounce(state.ball, state.width, state.height);
  resolveBumperBounce(state);
  resolveEnemyHits(state);

  state.ball.vx *= FRICTION;
  state.ball.vy *= FRICTION;

  const speed = Math.hypot(state.ball.vx, state.ball.vy);
  if (speed < STOP_SPEED) {
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.ball.moving = false;
    if (state.phase !== 'won') {
      state.phase = 'ready';
      state.message = 'Shot resolved. Line up your next shot.';
    }
  }

  finishRoundIfCleared(state);
  return state;
}

export function advanceTime(state, ms) {
  const steps = Math.max(0, Math.floor(ms / TICK_MS));
  for (let i = 0; i < steps; i += 1) {
    stepGame(state);
  }
  return state;
}

export function renderGameToText(state) {
  const lines = [
    `phase=${state.phase}`,
    `paused=${state.paused}`,
    `tick=${state.tick}`,
    `score=${state.score}`,
    `shotsTaken=${state.shotsTaken}`,
    `enemiesLeft=${state.enemies.length}`,
    `powerShotArmed=${state.currentShotIsPower}`,
    `ball=${state.ball.x.toFixed(1)},${state.ball.y.toFixed(1)} v=${state.ball.vx.toFixed(1)},${state.ball.vy.toFixed(1)}`,
    `message=${state.message}`
  ];
  return lines.join('\n');
}

export const constants = {
  COURSE_WIDTH,
  COURSE_HEIGHT,
  BALL_RADIUS,
  ENEMY_RADIUS,
  BUMPER_RADIUS
};
