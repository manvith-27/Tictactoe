const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const resetButton = document.getElementById("resetBtn");
const twoPlayerBtn = document.getElementById("twoPlayerBtn");
const vsComputerBtn = document.getElementById("vsComputerBtn");

const winSound = document.getElementById("winSound");
const drawSound = document.getElementById("drawSound");
const moveSound = document.getElementById("moveSound");

const scoreXElement = document.getElementById("scoreX");
const scoreOElement = document.getElementById("scoreO");
const scoreDrawsElement = document.getElementById("scoreDraws");

let currentPlayer = "X";
let board = ["", "", "", "", "", "", "", "", ""];
let isGameActive = true;
let isVsComputer = false; // New: determines game mode

// Score tracking variables
let scoreX = 0;
let scoreO = 0;
let scoreDraws = 0;

const winPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

// --- Utility Functions ---
function playSound(audioElement) {
    if (audioElement) {
        audioElement.currentTime = 0; // Rewind to start
        audioElement.play().catch(e => console.error("Error playing sound:", e));
    }
}

function updateScoreDisplay() {
    scoreXElement.textContent = scoreX;
    scoreOElement.textContent = scoreO;
    scoreDrawsElement.textContent = scoreDraws;
}

function highlightWinningCells(pattern) {
    pattern.forEach(index => {
        cells[index].classList.add('winning');
    });
}

function clearWinningHighlight() {
    cells.forEach(cell => {
        cell.classList.remove('winning');
    });
}

// --- Game Logic ---
function checkWinner() {
    let roundWon = false;
    for (let pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (board[a] && board[a] === board[b] && board[b] === board[c]) {
            statusText.textContent = `Player ${currentPlayer} wins!`;
            isGameActive = false;
            highlightWinningCells(pattern); // Add animation
            playSound(winSound); // Play win sound

            // Update scores
            if (currentPlayer === "X") {
                scoreX++;
            } else {
                scoreO++;
            }
            updateScoreDisplay();
            roundWon = true;
            break;
        }
    }

    if (!roundWon && !board.includes("")) {
        statusText.textContent = "It's a draw!";
        isGameActive = false;
        scoreDraws++; // Update draws score
        updateScoreDisplay();
        playSound(drawSound); // Play draw sound
    }
    return roundWon; // Return true if someone won
}

function handleClick(e) {
    const index = parseInt(e.target.dataset.index);

    // If cell is already taken, game not active, or AI's turn (in vs computer mode), do nothing
    if (board[index] !== "" || !isGameActive || (isVsComputer && currentPlayer === "O")) {
        return;
    }

    // Player makes a move
    makeMove(index);

    // After player's move, check if game ended
    if (!checkWinner()) { // If no winner or draw yet
        switchPlayer();
        // If vs computer and it's AI's turn, trigger AI move after a slight delay
        if (isVsComputer && currentPlayer === "O" && isGameActive) {
            setTimeout(computerMove, 700); // Small delay for AI move
        }
    }
}

function makeMove(index) {
    board[index] = currentPlayer;
    cells[index].textContent = currentPlayer;
    cells[index].classList.add(currentPlayer); // Add class for styling (X or O color)
    playSound(moveSound); // Play move sound
}

function switchPlayer() {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusText.textContent = `${currentPlayer}'s turn`;
}

// --- AI Logic ---
function computerMove() {
    let availableMoves = [];
    for (let i = 0; i < board.length; i++) {
        if (board[i] === "") {
            availableMoves.push(i);
        }
    }

    let bestMove = -1;

    // 1. Check if AI can win
    for (let i = 0; i < availableMoves.length; i++) {
        let testBoard = [...board];
        testBoard[availableMoves[i]] = "O";
        if (checkTestWin(testBoard, "O")) {
            bestMove = availableMoves[i];
            break;
        }
    }

    // 2. Block player's winning move
    if (bestMove === -1) {
        for (let i = 0; i < availableMoves.length; i++) {
            let testBoard = [...board];
            testBoard[availableMoves[i]] = "X";
            if (checkTestWin(testBoard, "X")) {
                bestMove = availableMoves[i];
                break;
            }
        }
    }

    // 3. Take the center if available
    if (bestMove === -1 && board[4] === "") {
        bestMove = 4;
    }

    // 4. Take any available corner
    if (bestMove === -1) {
        const corners = [0, 2, 6, 8];
        const availableCorners = corners.filter(index => board[index] === "");
        if (availableCorners.length > 0) {
            bestMove = availableCorners[Math.floor(Math.random() * availableCorners.length)];
        }
    }

    // 5. Take any available side
    if (bestMove === -1) {
        const sides = [1, 3, 5, 7];
        const availableSides = sides.filter(index => board[index] === "");
        if (availableSides.length > 0) {
            bestMove = availableSides[Math.floor(Math.random() * availableSides.length)];
        }
    }

    // If no strategic move, just pick a random available spot
    if (bestMove === -1 && availableMoves.length > 0) {
        bestMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    if (bestMove !== -1) {
        makeMove(bestMove);
        if (!checkWinner()) {
            switchPlayer();
        }
    }
}

// Helper function for AI to check wins on a hypothetical board without affecting actual game
function checkTestWin(testBoard, player) {
    for (let pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (testBoard[a] === player && testBoard[a] === testBoard[b] && testBoard[b] === testBoard[c]) {
            return true;
        }
    }
    return false;
}

// --- Game Setup / Reset ---
function resetGame() {
    board = ["", "", "", "", "", "", "", "", ""];
    currentPlayer = "X"; // Always start with X
    isGameActive = true;
    clearWinningHighlight(); // Remove any winning cell highlights
    statusText.textContent = `Player X's turn`;
    cells.forEach(cell => {
        cell.textContent = "";
        cell.classList.remove("X", "O"); // Clear X/O styling
    });

    // If starting a new Vs Computer game and AI is O, trigger first AI move
    if (isVsComputer && currentPlayer === "O") {
        setTimeout(computerMove, 700);
    }
}

function setTwoPlayerMode() {
    isVsComputer = false;
    twoPlayerBtn.classList.add('active-mode');
    vsComputerBtn.classList.remove('active-mode');
    resetGame(); // Reset board for new mode, but keep scores
}

function setVsComputerMode() {
    isVsComputer = true;
    vsComputerBtn.classList.add('active-mode');
    twoPlayerBtn.classList.remove('active-mode');
    resetGame(); // Reset board for new mode, but keep scores
}

function initializeGame() {
    cells.forEach(cell => cell.addEventListener("click", handleClick));
    resetButton.addEventListener("click", () => {
        scoreX = 0; // Reset total scores when "Restart Game" is clicked
        scoreO = 0;
        scoreDraws = 0;
        updateScoreDisplay();
        resetGame(); // Reset the board for a new game
    });
    twoPlayerBtn.addEventListener("click", setTwoPlayerMode);
    vsComputerBtn.addEventListener("click", setVsComputerMode);
    updateScoreDisplay(); // Initial display of scores (0,0,0)
    resetGame(); // Initial game setup
}

// Initialize the game when the DOM is fully loaded
document.addEventListener("DOMContentLoaded", initializeGame);