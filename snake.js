#!/usr/bin/env node
'use strict';

// Snake.exe — Clanker Edition
// Autopilot snake with adjustable difficulty and terminal controls.

const readline = require('node:readline');

const WIDTH = 24;
const HEIGHT = 12;
const MIN_LEVEL = 1;
const MAX_LEVEL = 10;

let snake;
let food;
let score = 0;
let tick = 0;
let level = 5;
let paused = false;
let timer = null;
let gameOver = false;
let quitting = false;

const random = (max) => Math.floor(Math.random() * max);
const delayForLevel = () => 500 - (level - 1) * 45;

function spawnFood() {
  const empty = [];
  for (let y = 0; y < HEIGHT; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      if (!snake.some((part) => part.x === x && part.y === y)) empty.push({ x, y });
    }
  }
  food = empty.length ? empty[random(empty.length)] : null;
}

function resetGame() {
  snake = [{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }];
  score = 0;
  tick = 0;
  paused = false;
  gameOver = false;
  spawnFood();
}

function chooseNextHead() {
  const head = snake[0];
  if (!food) return null;

  const directions = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ];

  // Prefer moves that get closer to food, but never walk into a wall or body.
  directions.sort((a, b) => {
    const da = Math.abs(head.x + a.x - food.x) + Math.abs(head.y + a.y - food.y);
    const db = Math.abs(head.x + b.x - food.x) + Math.abs(head.y + b.y - food.y);
    return da - db;
  });

  for (const direction of directions) {
    const next = { x: head.x + direction.x, y: head.y + direction.y };
    if (next.x < 0 || next.x >= WIDTH || next.y < 0 || next.y >= HEIGHT) continue;

    const eating = next.x === food.x && next.y === food.y;
    const bodyToCheck = eating ? snake : snake.slice(0, -1);
    if (!bodyToCheck.some((part) => part.x === next.x && part.y === next.y)) return next;
  }
  return null;
}

function step() {
  if (gameOver || paused) return;
  const next = chooseNextHead();

  if (!next) {
    gameOver = true;
    return;
  }

  snake.unshift(next);
  if (food && next.x === food.x && next.y === food.y) {
    score += 1;
    spawnFood();
    if (!food) gameOver = true;
  } else {
    snake.pop();
  }
  tick += 1;
}

function draw() {
  const cells = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(' '));
  if (food) cells[food.y][food.x] = '●';
  snake.forEach((part, index) => {
    cells[part.y][part.x] = index === 0 ? '@' : 'o';
  });

  const bar = '█'.repeat(level) + '░'.repeat(MAX_LEVEL - level);
  const status = gameOver ? 'GAME OVER' : paused ? 'PAUSED' : score >= 15 ? 'CLANKER IN SHAMBLES' : 'HUNTING';
  let output = '\x1b[2J\x1b[H';
  output += '  S N A K E . E X E   //   CLANKER EDITION\n';
  output += `  AUTOPILOT: ON   |   STATUS: ${status}\n`;
  output += `  SCORE: ${score}   LENGTH: ${snake.length}   TICK: ${tick}\n`;
  output += `  DIFFICULTY: [${bar}] ${level}/${MAX_LEVEL}  (${delayForLevel()}ms per move)\n`;
  output += `  +${'-'.repeat(WIDTH)}+\n`;
  for (const row of cells) output += `  |${row.join('')}|\n`;
  output += `  +${'-'.repeat(WIDTH)}+\n`;
  output += '  @ = snake   o = tail   ● = food\n';
  output += '  [↑/+]=faster  [↓/-]=slower  [P]=pause  [R]=reset  [Q]=quit\n';
  if (gameOver) output += '  The clanker crashed. Press R to run it back or Q to quit.\n';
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
  process.stdout.write(`\nCLANKER SESSION ENDED. FINAL SCORE: ${score}\n`);
  process.exit(0);
}

function onKeypress(_input, key = {}) {
  const name = key.name || _input;
  if (key.ctrl && name === 'c') return quit();
  if (name === 'q') return quit();

  let speedChanged = false;
  if (name === 'up' || name === '+' || name === '=') {
    level = Math.min(MAX_LEVEL, level + 1);
    speedChanged = true;
  } else if (name === 'down' || name === '-' || name === '_') {
    level = Math.max(MIN_LEVEL, level - 1);
    speedChanged = true;
  } else if (name === 'p') {
    paused = !paused;
  } else if (name === 'r') {
    resetGame();
  }

  if (speedChanged) restartTimer();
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
