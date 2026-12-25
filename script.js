'use strict';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const messageElement = document.getElementById('message');
const pauseButton = document.getElementById('pauseButton');
const restartButton = document.getElementById('restartButton');

const grid = 20;
const cell = canvas.width / grid;
const startSpeed = 200;
const minSpeed = 90;

let snake;
let dx;
let dy;
let directionQueue;
let food;
let score;
let bestScore = 0;
let speed;
let paused;
let gameOver;
let timerId = null;

const logoImg = new Image();
// Relative path so the game also works from a GitHub Pages project subpath.
logoImg.src = 'ethos-logo.png';

function placeFood() {
  const occupied = new Set(snake.map((segment) => segment.x + ',' + segment.y));
  const freeCells = [];
  for (let x = 0; x < grid; x += 1) {
    for (let y = 0; y < grid; y += 1) {
      if (!occupied.has(x + ',' + y)) freeCells.push({ x, y });
    }
  }
  food = freeCells.length
    ? freeCells[Math.floor(Math.random() * freeCells.length)]
    : null;
}

function renderScore() {
  scoreElement.textContent = 'Score: ' + score + ' · Best: ' + bestScore;
}

function resetGame() {
  snake = [{ x: 8, y: 10 }];
  dx = 1;
  dy = 0;
  directionQueue = [];
  score = 0;
  speed = startSpeed;
  paused = false;
  gameOver = false;
  pauseButton.textContent = 'Pause';
  messageElement.textContent = '';
  placeFood();
  renderScore();
  draw();
  schedule();
}

function schedule() {
  if (timerId !== null) clearTimeout(timerId);
  if (!paused && !gameOver) {
    timerId = setTimeout(gameLoop, speed);
  }
}

function setDirection(newDx, newDy) {
  // Queue turns and validate each against the last queued direction, so two
  // quick inputs inside one tick cannot combine into a 180-degree reversal.
  const last = directionQueue.length
    ? directionQueue[directionQueue.length - 1]
    : { x: dx, y: dy };
  if (newDx === -last.x && newDy === -last.y) return;
  if (newDx === last.x && newDy === last.y) return;
  if (directionQueue.length < 3) directionQueue.push({ x: newDx, y: newDy });
}

document.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'ArrowUp') { setDirection(0, -1); event.preventDefault(); }
  if (key === 'ArrowDown') { setDirection(0, 1); event.preventDefault(); }
  if (key === 'ArrowLeft') { setDirection(-1, 0); event.preventDefault(); }
  if (key === 'ArrowRight') { setDirection(1, 0); event.preventDefault(); }
  if (key === ' ' && !event.repeat) { togglePause(); event.preventDefault(); }
});

let touchStartX = null;
let touchStartY = null;
canvas.addEventListener('touchstart', (event) => {
  const touch = event.changedTouches[0];
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
}, { passive: true });

canvas.addEventListener('touchend', (event) => {
  if (touchStartX === null || touchStartY === null) return;
  const touch = event.changedTouches[0];
  const deltaX = touch.clientX - touchStartX;
  const deltaY = touch.clientY - touchStartY;
  if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 24) return;
  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    setDirection(deltaX > 0 ? 1 : -1, 0);
  } else {
    setDirection(0, deltaY > 0 ? 1 : -1);
  }
  touchStartX = null;
  touchStartY = null;
}, { passive: true });

function togglePause() {
  if (gameOver) return;
  paused = !paused;
  pauseButton.textContent = paused ? 'Resume' : 'Pause';
  messageElement.textContent = paused ? 'Paused' : '';
  schedule();
}

pauseButton.addEventListener('click', togglePause);
restartButton.addEventListener('click', resetGame);

function draw() {
  ctx.fillStyle = '#0b1020';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  for (let i = 1; i < grid; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * cell, 0);
    ctx.lineTo(i * cell, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * cell);
    ctx.lineTo(canvas.width, i * cell);
    ctx.stroke();
  }

  if (food) {
    if (logoImg.complete && logoImg.naturalWidth > 0) {
      ctx.drawImage(logoImg, food.x * cell, food.y * cell, cell, cell);
    } else {
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(food.x * cell + cell / 2, food.y * cell + cell / 2, cell / 2 - 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? '#34d399' : '#059669';
    ctx.fillRect(segment.x * cell + 1, segment.y * cell + 1, cell - 2, cell - 2);
  });
}

function endGame(text) {
  gameOver = true;
  bestScore = Math.max(bestScore, score);
  renderScore();
  messageElement.textContent = text + ' Final score: ' + score + '. Press Restart to play again.';
  if (timerId !== null) clearTimeout(timerId);
  timerId = null;
}

function update() {
  if (directionQueue.length) {
    const next = directionQueue.shift();
    dx = next.x;
    dy = next.y;
  }
  const head = { x: snake[0].x + dx, y: snake[0].y + dy };

  const hitsWall = head.x < 0 || head.x >= grid || head.y < 0 || head.y >= grid;
  // The tail cell vacates this tick unless the snake is about to eat, so
  // moving into the current tail position is legal and must not end the game.
  const willEat = food && head.x === food.x && head.y === food.y;
  const bodyToCheck = willEat ? snake : snake.slice(0, -1);
  const hitsSelf = bodyToCheck.some((segment) => segment.x === head.x && segment.y === head.y);
  if (hitsWall || hitsSelf) {
    endGame('Game over.');
    return;
  }

  snake.unshift(head);
  if (food && head.x === food.x && head.y === food.y) {
    score += 1;
    bestScore = Math.max(bestScore, score);
    if (score % 5 === 0) speed = Math.max(minSpeed, speed - 15);
    renderScore();
    placeFood();
    if (!food) endGame('You filled the board. You win!');
  } else {
    snake.pop();
  }
}

function gameLoop() {
  if (paused || gameOver) return;
  update();
  draw();
  schedule();
}

resetGame();
