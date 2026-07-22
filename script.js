// Game Constants
const GAME_WIDTH = 800;
const GAME_HEIGHT = 500;
const PADDLE_WIDTH = 15;
const PADDLE_HEIGHT = 100;
const BALL_SIZE = 15;
const PADDLE_SPEED = 6;
const COMPUTER_SPEED = 5;
const INITIAL_BALL_SPEED = 4;

// Game Objects
const game = {
    isRunning: false,
    playerScore: 0,
    computerScore: 0
};

const player = {
    x: 20,
    y: GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    dy: 0,
    speed: PADDLE_SPEED
};

const computer = {
    x: GAME_WIDTH - 20 - PADDLE_WIDTH,
    y: GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    speed: COMPUTER_SPEED
};

const ball = {
    x: GAME_WIDTH / 2,
    y: GAME_HEIGHT / 2,
    size: BALL_SIZE,
    dx: INITIAL_BALL_SPEED,
    dy: INITIAL_BALL_SPEED,
    speed: INITIAL_BALL_SPEED
};

// DOM Elements
const gameBoard = document.getElementById('gameBoard');
const playerPaddle = document.getElementById('playerPaddle');
const computerPaddle = document.getElementById('computerPaddle');
const ballElement = document.getElementById('ball');
const playerScoreDisplay = document.getElementById('playerScore');
const computerScoreDisplay = document.getElementById('computerScore');
const gameStatusDisplay = document.getElementById('gameStatus');

// Input handling
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    
    if (e.key === ' ') {
        e.preventDefault();
        toggleGame();
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

let mouseY = GAME_HEIGHT / 2;
document.addEventListener('mousemove', (e) => {
    const rect = gameBoard.getBoundingClientRect();
    mouseY = e.clientY - rect.top;
});

// Toggle game start/pause
function toggleGame() {
    game.isRunning = !game.isRunning;
    gameStatusDisplay.textContent = game.isRunning ? 'Playing...' : 'Paused - Press SPACE to Resume';
}

// Update player paddle position
function updatePlayerPaddle() {
    // Mouse control
    let targetY = mouseY - PADDLE_HEIGHT / 2;
    
    // Arrow keys control (alternative)
    if (keys['ArrowUp']) {
        targetY = player.y - player.speed;
    } else if (keys['ArrowDown']) {
        targetY = player.y + player.speed;
    }
    
    // Keep paddle within bounds
    targetY = Math.max(0, Math.min(targetY, GAME_HEIGHT - PADDLE_HEIGHT));
    player.y = targetY;
    
    playerPaddle.style.top = player.y + 'px';
}

// Update computer paddle position (AI)
function updateComputerPaddle() {
    const computerCenter = computer.y + PADDLE_HEIGHT / 2;
    const ballCenter = ball.y;
    
    // Simple AI: move towards ball
    if (computerCenter < ballCenter - 35) {
        computer.y = Math.min(computer.y + computer.speed, GAME_HEIGHT - PADDLE_HEIGHT);
    } else if (computerCenter > ballCenter + 35) {
        computer.y = Math.max(computer.y - computer.speed, 0);
    }
    
    computerPaddle.style.top = computer.y + 'px';
}

// Update ball position
function updateBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;
    
    // Wall collision (top and bottom)
    if (ball.y - ball.size / 2 <= 0 || ball.y + ball.size / 2 >= GAME_HEIGHT) {
        ball.dy = -ball.dy;
        ball.y = Math.max(ball.size / 2, Math.min(ball.y, GAME_HEIGHT - ball.size / 2));
    }
    
    // Paddle collision - Player
    if (
        ball.x - ball.size / 2 <= player.x + player.width &&
        ball.y >= player.y &&
        ball.y <= player.y + player.height
    ) {
        ball.dx = -ball.dx;
        ball.x = player.x + player.width + ball.size / 2;
        
        // Add spin based on paddle hit location
        const hitPos = (ball.y - (player.y + player.height / 2)) / (player.height / 2);
        ball.dy += hitPos * 3;
    }
    
    // Paddle collision - Computer
    if (
        ball.x + ball.size / 2 >= computer.x &&
        ball.y >= computer.y &&
        ball.y <= computer.y + computer.height
    ) {
        ball.dx = -ball.dx;
        ball.x = computer.x - ball.size / 2;
        
        // Add spin based on paddle hit location
        const hitPos = (ball.y - (computer.y + computer.height / 2)) / (computer.height / 2);
        ball.dy += hitPos * 3;
    }
    
    // Ball out of bounds (scoring)
    if (ball.x < 0) {
        game.computerScore++;
        resetBall();
    } else if (ball.x > GAME_WIDTH) {
        game.playerScore++;
        resetBall();
    }
    
    // Update ball display
    ballElement.style.left = ball.x + 'px';
    ballElement.style.top = ball.y + 'px';
    
    // Update score display
    playerScoreDisplay.textContent = game.playerScore;
    computerScoreDisplay.textContent = game.computerScore;
}

// Reset ball to center
function resetBall() {
    ball.x = GAME_WIDTH / 2;
    ball.y = GAME_HEIGHT / 2;
    
    // Random direction
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * INITIAL_BALL_SPEED;
    ball.dy = (Math.random() * 2 - 1) * INITIAL_BALL_SPEED;
    
    gameStatusDisplay.textContent = 'Press SPACE to Continue';
    game.isRunning = false;
}

// Main game loop
function gameLoop() {
    if (game.isRunning) {
        updatePlayerPaddle();
        updateComputerPaddle();
        updateBall();
    }
    
    requestAnimationFrame(gameLoop);
}

// Initialize game
function init() {
    resetBall();
    gameLoop();
}

// Start the game
init();
