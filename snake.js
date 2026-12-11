#!/usr/bin/env node
'use strict';

// Snake.exe — Player vs Clanker
// You control the human snake. The clanker is an AI opponent.

import readline from 'node:readline';

const WIDTH = 30;
const HEIGHT = 16;
const MIN_LEVEL = 1;
const MAX_LEVEL = 10;
const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

let player;
let clanker;
let food;
let playerScore = 0;
let clankerScore = 0;
let playerDeaths = 0;
let clankerDeaths = 0;
let tick = 0;
let level = 5;
let paused = false;
let gameOver = false;
let timer = null;
let quitting = false;
let direction = 'right';
let queuedDirection = 'right';
let clankerMoveEvery = 2;

const random = (max) => Math.floor(Math.random() * max);
const delayForLevel = () => 500 - (level - 1) * 45;
const clankerMistakeChance = () => 0.38 - (level - 1) * 0.037;
const updateClankerDifficulty = () => {
  clankerMoveEvery = level <= 3 ? 3 : level <= 7 ? 2 : 1;
};
const same = (a, b) => a.x === b.x && a.y === b.y;
const inside = (p) => p.x >= 0 && p.x < WIDTH && p.y >= 0 && p.y < HEIGHT;
const occupied = (p, snakes) => snakes.some((snake) => snake.some((part) => same(part, p)));

function spawnFood() {
  const empty = [];
  for (let y = 0; y < HEIGHT; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      const p = { x, y };
      if (!occupied(p, [player, clanker])) empty.push(p);
    }
  }
  food = empty.length ? empty[random(empty.length)] : null;
}

function resetGame() {
  player = [{ x: 5, y: 12 }, { x: 4, y: 12 }, { x: 3, y: 12 }];
  clanker = [{ x: WIDTH - 6, y: 3 }, { x: WIDTH - 5, y: 3 }, { x: WIDTH - 4, y: 3 }];
  playerScore = 0;
  clankerScore = 0;
  playerDeaths = 0;
  clankerDeaths = 0;
  tick = 0;
  direction = 'right';
  queuedDirection = 'right';
  paused = false;
  gameOver = false;
  updateClankerDifficulty();
  spawnFood();
}

function canMove(snake, next, otherSnake, willGrow) {
  if (!inside(next)) return false;
  const ownBody = willGrow ? snake : snake.slice(0, -1);
  const otherBody = otherSnake;
  return !ownBody.some((part) => same(part, next)) &&
    !otherBody.some((part) => same(part, next));
}

function chooseClankerMove() {
  const head = clanker[0];
  const options = Object.entries(DIRECTIONS).map(([name, delta]) => ({
    name,
    next: { x: head.x + delta.x, y: head.y + delta.y },
  }));

  // Keep only legal moves, then rank them by distance to food.
  const safeOptions = options.filter((option) => {
    const grows = food && same(option.next, food);
    return canMove(clanker, option.next, player, grows);
  });
  if (!safeOptions.length) return null;

  safeOptions.sort((a, b) => {
    const da = food ? Math.abs(a.next.x - food.x) + Math.abs(a.next.y - food.y) : 0;
    const db = food ? Math.abs(b.next.x - food.x) + Math.abs(b.next.y - food.y) : 0;
    return da - db;
  });

  // Lower difficulties make the clanker occasionally choose a safe but silly move.
  if (safeOptions.length > 1 && Math.random() < clankerMistakeChance()) {
    return safeOptions[1 + random(safeOptions.length - 1)];
  }
  return safeOptions[0];
}

function moveSnake(snake, next, grows) {
  snake.unshift(next);
  if (!grows) snake.pop();
}

function step() {
  if (gameOver || paused) return;

  direction = queuedDirection;
  const playerDelta = DIRECTIONS[direction];
  const playerNext = { x: player[0].x + playerDelta.x, y: player[0].y + playerDelta.y };
  const playerGrows = food && same(playerNext, food);

  if (!canMove(player, playerNext, clanker, playerGrows)) {
    playerDeaths += 1;
    gameOver = true;
    return;
  }

  moveSnake(player, playerNext, playerGrows);
  if (playerGrows) {
    playerScore += 1;
    spawnFood();
  }

  tick += 1;

  // At easier levels the clanker gets fewer turns than the human.
  if (tick % clankerMoveEvery === 0) {
    const clankerMove = chooseClankerMove();
    if (clankerMove) {
      const clankerGrows = food && same(clankerMove.next, food);
      moveSnake(clanker, clankerMove.next, clankerGrows);
      if (clankerGrows) {
        clankerScore += 1;
        spawnFood();
      }
    } else {
      clankerDeaths += 1;
      // A failed clanker gets rebooted at its starting side.
      clanker = [
        { x: WIDTH - 6, y: 3 },
        { x: WIDTH - 5, y: 3 },
        { x: WIDTH - 4, y: 3 },
      ];
    }
  }
  if (!food) gameOver = true;
}

function draw() {
  const cells = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(' '));
  if (food) cells[food.y][food.x] = '●';

  clanker.forEach((part, index) => {
    cells[part.y][part.x] = index === 0 ? 'C' : 'c';
  });
  player.forEach((part, index) => {
    cells[part.y][part.x] = index === 0 ? '@' : 'o';
  });

  const bar = '█'.repeat(level) + '░'.repeat(MAX_LEVEL - level);
  const status = gameOver
    ? 'YOU CRASHED'
    : paused
      ? 'PAUSED'
      : playerScore > clankerScore
        ? 'HUMAN LEADING'
        : clankerScore > playerScore
          ? 'CLANKER LEADING'
          : 'TIED';

  let output = '\x1b[2J\x1b[H';
  output += '  S N A K E . E X E   //   HUMAN VS CLANKER\n';
  output += '  STATUS: ' + status + '\n';
  output += '  YOU: ' + playerScore + '   CLANKER: ' + clankerScore +
    '   TICK: ' + tick + '\n';
  output += '  YOU LENGTH: ' + player.length + '   CLANKER LENGTH: ' + clanker.length +
    '   CLANKER REBOOTS: ' + clankerDeaths + '\n';
  output += '  DIFFICULTY: [' + bar + '] ' + level + '/' + MAX_LEVEL +
    '  (' + delayForLevel() + 'ms per move)\n';
  output += '  +' + '-'.repeat(WIDTH) + '+\n';
  for (const row of cells) output += '  |' + row.join('') + '|\n';
  output += '  +' + '-'.repeat(WIDTH) + '+\n';
  output += '  @/o = YOU   C/c = CLANKER   ● = FOOD\n';
  output += '  MOVE: arrows or WASD   [P] pause   [R] reset   [Q] quit\n';
  output += '  [↑/+]=faster   [↓/-]=slower\n';
  if (gameOver) {
    output += '  YOU HIT SOMETHING. Press R to rematch or Q to quit.\n';
    output += '  FINAL: YOU ' + playerScore + ' - ' + clankerScore + ' CLANKER\n';
  }
  process.stdout.write(output);
}

function restartTimer() {
  if (timer) clearInterval(timer);
  timer = setInterval(() => {
    if (!paused && !gameOver) step();
    draw();
  }, delayForLevel());
}

function quit() {
  if (quitting) return;
  quitting = true;
  if (timer) clearInterval(timer);
  if (process.stdin.isTTY) process.stdin.setRawMode(false);
  process.stdin.pause();
  process.stdout.write('\nMATCH ENDED. YOU: ' + playerScore +
    ' | CLANKER: ' + clankerScore + '\n');
  process.exit(0);
}

function onKeypress(input, key = {}) {
  const name = key.name || input;
  if (key.ctrl && name === 'c') return quit();
  if (name === 'q') return quit();

  const requested = ({
    up: 'up', w: 'up',
    down: 'down', s: 'down',
    left: 'left', a: 'left',
    right: 'right', d: 'right',
  })[name];

  if (requested) {
    const current = DIRECTIONS[direction];
    const next = DIRECTIONS[requested];
    // No instant 180-degree turns into your own neck.
    if (!(current.x + next.x === 0 && current.y + next.y === 0)) {
      queuedDirection = requested;
    }
  } else if (name === '+' || name === '=' ) {
    level = Math.min(MAX_LEVEL, level + 1);
    updateClankerDifficulty();
    restartTimer();
  } else if (name === '-' || name === '_') {
    level = Math.max(MIN_LEVEL, level - 1);
    updateClankerDifficulty();
    restartTimer();
  } else if (name === 'p') {
    paused = !paused;
  } else if (name === 'r') {
    resetGame();
  }
  draw();
}

function main() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    console.error('Snake needs an interactive terminal. Open PowerShell or Windows Terminal and run: node snake.js');
    process.exitCode = 1;
    return;
  }

  resetGame();
  readline.emitKeypressEvents(process.stdin);
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.on('keypress', onKeypress);
  process.on('SIGINT', quit);
  process.on('exit', () => {
    if (process.stdin.isTTY) process.stdin.setRawMode(false);
  });

  draw();
  restartTimer();
}

main();
