const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreVal = document.getElementById('final-score-val');
const restartBtn = document.getElementById('restart-btn');

// Game Constants
const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;
const GAME_SPEED = 100; // ms per frame

// Game State
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let snake = [];
let food = {};
let dx = 0;
let dy = 0;
let gameInterval;
let isGameRunning = false;
let isPaused = false;

highScoreEl.innerText = highScore;

// Initial Setup
function initGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    score = 0;
    dx = 1;
    dy = 0;
    scoreEl.innerText = score;
    spawnFood();
    isGameRunning = true;
    startScreen.classList.remove('active');
    gameOverScreen.classList.remove('active');

    if (gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, GAME_SPEED);
}

function spawnFood() {
    // Generate valid random position
    let valid = false;
    while (!valid) {
        food.x = Math.floor(Math.random() * TILE_COUNT);
        food.y = Math.floor(Math.random() * TILE_COUNT);

        valid = true;
        // Check if food spawns on snake body
        for (let part of snake) {
            if (part.x === food.x && part.y === food.y) {
                valid = false;
                break;
            }
        }
    }
}

function gameLoop() {
    if (isPaused) return;

    update();
    draw();
}

function update() {
    // Move Snake
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Wall Collision (End Game)
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        gameOver();
        return;
    }

    // Self Collision
    for (let i = 0; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    // Eat Food
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreEl.innerText = score;
        spawnFood();
        // Speed up slightly or no? Classic usually doesn't speed up drastically but keeps constant or milestones.
        // We'll keep constant speed for "smooth endless" feel.
    } else {
        snake.pop();
    }
}

function draw() {
    // Clear Canvas
    ctx.fillStyle = '#1e293b'; // Matches CSS var --game-bg
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Food
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#f472b6';
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(
        food.x * GRID_SIZE + GRID_SIZE / 2,
        food.y * GRID_SIZE + GRID_SIZE / 2,
        GRID_SIZE / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Draw Snake
    ctx.shadowBlur = 0; // Reset shadow for body to save perf or keep it for cool look

    snake.forEach((part, index) => {
        // Head Glow
        if (index === 0) {
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#34d399';
            ctx.fillStyle = '#34d399';
        } else {
            ctx.shadowBlur = 0;
            const greenVal = Math.max(100, 211 - (index * 5));
            ctx.fillStyle = `rgb(52, ${greenVal}, 153)`; // Gradient tail
        }

        // Rounded Rectangles for segments
        roundRect(
            ctx,
            part.x * GRID_SIZE + 1,
            part.y * GRID_SIZE + 1,
            GRID_SIZE - 2,
            GRID_SIZE - 2,
            4
        );
        ctx.fill();
    });

    ctx.shadowBlur = 0;
}

function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

function gameOver() {
    isGameRunning = false;
    clearInterval(gameInterval);

    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreEl.innerText = highScore;
    }

    finalScoreVal.innerText = score;
    gameOverScreen.classList.add('active');
}

// Input Handling
document.addEventListener('keydown', (e) => {
    if (!isGameRunning && startScreen.classList.contains('active')) {
        initGame();
        return;
    }

    switch (e.key) {
        case 'ArrowUp':
            if (dy === 0) { dx = 0; dy = -1; }
            break;
        case 'ArrowDown':
            if (dy === 0) { dx = 0; dy = 1; }
            break;
        case 'ArrowLeft':
            if (dx === 0) { dx = -1; dy = 0; }
            break;
        case 'ArrowRight':
            if (dx === 0) { dx = 1; dy = 0; }
            break;
    }
});

restartBtn.addEventListener('click', initGame);
