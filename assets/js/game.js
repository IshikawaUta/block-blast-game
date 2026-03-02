const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');

// Referensi Elemen UI Modal
const gameOverModal = document.getElementById('gameOverModal');
const finalScoreEl = document.getElementById('finalScore');
const playerNameInput = document.getElementById('playerName');
const submitScoreBtn = document.getElementById('submitScoreBtn');
const restartAfterOverBtn = document.getElementById('restartAfterOverBtn');

// Konstanta Game
const GRID_SIZE = 8;
const CELL_SIZE = 50;
const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 550;

// Library Bentuk Berdasarkan Tingkat Kesulitan
const SHAPES_LIBRARY = {
    easy: [
        { name: 'Dot', color: '#ffffff', blocks: [[1]] },
        { name: 'Line2', color: '#ffde7d', blocks: [[1, 1]] },
        { name: 'Line3', color: '#ffde7d', blocks: [[1, 1, 1]] },
        { name: 'Square2x2', color: '#08d9d6', blocks: [[1, 1], [1, 1]] },
        { name: 'L-Small', color: '#ff9a3c', blocks: [[1, 0], [1, 1]] }
    ],
    medium: [
        { name: 'T-Shape', color: '#ff2e63', blocks: [[1, 1, 1], [0, 1, 0]] },
        { name: 'Line4', color: '#ffde7d', blocks: [[1, 1, 1, 1]] },
        { name: 'L-Big', color: '#ff9a3c', blocks: [[1, 0], [1, 0], [1, 1]] },
        { name: 'J-Big', color: '#ff9a3c', blocks: [[0, 1], [0, 1], [1, 1]] },
        { name: 'S-Shape', color: '#a29bfe', blocks: [[0, 1, 1], [1, 1, 0]] },
        { name: 'Z-Shape', color: '#a29bfe', blocks: [[1, 1, 0], [0, 1, 1]] }
    ],
    hard: [
        { name: 'BigSquare3x3', color: '#4834d4', blocks: [[1, 1, 1], [1, 1, 1], [1, 1, 1]] },
        { name: 'Line5', color: '#eb4d4b', blocks: [[1, 1, 1, 1, 1]] },
        { name: 'Cross', color: '#6ab04c', blocks: [[0, 1, 0], [1, 1, 1], [0, 1, 0]] },
        { name: 'U-Shape', color: '#f0932b', blocks: [[1, 0, 1], [1, 1, 1]] },
        { name: 'Big-L', color: '#ff9a3c', blocks: [[1, 0, 0], [1, 0, 0], [1, 1, 1]] }
    ]
};

// State Game
let board = Array(GRID_SIZE).fill().map(() => Array(GRID_SIZE).fill(0));
let score = 0;
let highScore = localStorage.getItem('jewelHighScore') || 0;
let particles = [];
let availablePieces = [];
let draggingPiece = null;
let mousePos = { x: 0, y: 0 };
let offset = { x: 0, y: 0 };
let isGameOver = false;

class Particle {
    constructor(x, y, color) {
        this.x = x; this.y = y; this.color = color;
        this.vx = (Math.random() - 0.5) * 15;
        this.vy = (Math.random() - 0.5) * 15;
        this.size = Math.random() * 5 + 2;
        this.life = 1.0;
    }
    update() { this.x += this.vx; this.y += this.vy; this.life -= 0.02; }
    draw() {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10; ctx.shadowColor = this.color;
        ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }
}

function init() {
    isGameOver = false;
    board = Array(GRID_SIZE).fill().map(() => Array(GRID_SIZE).fill(0));
    score = 0;
    scoreEl.innerText = "0";
    
    submitScoreBtn.disabled = false;
    submitScoreBtn.innerText = 'SUBMIT SCORE';
    submitScoreBtn.className = "w-full bg-neon text-dark font-orbitron font-bold py-4 rounded-lg text-sm hover:scale-[1.02] active:scale-95 transition-all shadow-[0_0_20px_rgba(8,217,214,0.3)]";

    generateNewPieces();
    requestAnimationFrame(gameLoop);
}

function generateNewPieces() {
    availablePieces = [];
    let currentPool = [];
    
    // Logika Kesulitan Berdasarkan Skor
    if (score < 5000) {
        currentPool = [...SHAPES_LIBRARY.easy, ...SHAPES_LIBRARY.easy, SHAPES_LIBRARY.medium[0]];
    } else if (score >= 5000 && score < 15000) {
        currentPool = [...SHAPES_LIBRARY.easy, ...SHAPES_LIBRARY.medium, SHAPES_LIBRARY.hard[0]];
    } else {
        currentPool = [...SHAPES_LIBRARY.medium, ...SHAPES_LIBRARY.hard];
    }

    for (let i = 0; i < 3; i++) {
        const rand = currentPool[Math.floor(Math.random() * currentPool.length)];
        availablePieces.push({
            ...JSON.parse(JSON.stringify(rand)),
            x: 45 + (i * 130),
            y: 450,
            originalX: 45 + (i * 130),
            originalY: 450,
            scale: 0.5
        });
    }
    checkGameOver();
}

function checkGameOver() {
    if (availablePieces.length === 0) return;
    const canMove = availablePieces.some(piece => {
        const rows = piece.blocks.length;
        const cols = piece.blocks[0].length;
        for (let r = 0; r <= GRID_SIZE - rows; r++) {
            for (let c = 0; c <= GRID_SIZE - cols; c++) {
                if (canPlace(c, r, piece.blocks)) return true;
            }
        }
        return false;
    });

    if (!canMove) {
        isGameOver = true;
        if (score > highScore) {
            highScore = score;
            localStorage.setItem('jewelHighScore', highScore);
        }
        showGameOverModal();
    }
}

function showGameOverModal() {
    finalScoreEl.innerText = score;
    gameOverModal.classList.remove('hidden');
    setTimeout(() => gameOverModal.classList.add('show'), 10);
}

function hideGameOverModal() {
    gameOverModal.classList.remove('show');
    setTimeout(() => gameOverModal.classList.add('hidden'), 300);
}

function drawGrid() {
    ctx.save();
    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            ctx.strokeStyle = 'rgba(8, 217, 214, 0.15)';
            ctx.lineWidth = 1;
            ctx.strokeRect(c * CELL_SIZE + 2, r * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);
            if (board[r][c]) drawBlock(c * CELL_SIZE, r * CELL_SIZE, board[r][c], 1);
        }
    }
    ctx.restore();
}

function drawBlock(x, y, color, scale) {
    const size = CELL_SIZE * scale;
    const p = 4;
    ctx.save();
    ctx.shadowBlur = 12; ctx.shadowColor = color;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x + p, y + p, size - p*2, size - p*2, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.roundRect(x + p + 3, y + p + 3, size - p*2 - 6, (size - p*2)/3, 4);
    ctx.fill();
    ctx.restore();
}

function drawPieces() {
    availablePieces.forEach(p => {
        if (p === draggingPiece) return;
        p.blocks.forEach((row, ri) => {
            row.forEach((col, ci) => {
                if (col) drawBlock(p.x + (ci * CELL_SIZE * p.scale), p.y + (ri * CELL_SIZE * p.scale), p.color, p.scale);
            });
        });
    });

    if (draggingPiece) {
        draggingPiece.blocks.forEach((row, ri) => {
            row.forEach((col, ci) => {
                if (col) drawBlock(mousePos.x - offset.x + (ci * CELL_SIZE), mousePos.y - offset.y + (ri * CELL_SIZE), draggingPiece.color, 1.1);
            });
        });
    }
}

function checkLines() {
    let rowsToClear = [];
    let colsToClear = [];

    for (let i = 0; i < GRID_SIZE; i++) {
        if (board[i].every(cell => cell !== 0)) rowsToClear.push(i);
        if (board.every(row => row[i] !== 0)) colsToClear.push(i);
    }

    const totalLines = rowsToClear.length + colsToClear.length;
    if (totalLines > 0) {
        rowsToClear.forEach(r => {
            for(let c=0; c<GRID_SIZE; c++) { spawnExplosion(c*CELL_SIZE, r*CELL_SIZE, board[r][c]); board[r][c] = 0; }
        });
        colsToClear.forEach(c => {
            for(let r=0; r<GRID_SIZE; r++) { 
                if(board[r][c]) spawnExplosion(c*CELL_SIZE, r*CELL_SIZE, board[r][c]); 
                board[r][c] = 0; 
            }
        });

        // Skor meningkat sesuai kesulitan (Combo Clear)
        score += (totalLines * 150) * totalLines;
        scoreEl.innerText = score;
        if (typeof SoundEffect !== 'undefined') {
            totalLines > 1 ? SoundEffect.playCombo(totalLines) : SoundEffect.playClear();
        }
    }
}

function spawnExplosion(x, y, color) {
    for(let i=0; i<10; i++) particles.push(new Particle(x + 25, y + 25, color));
}

function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
}

const handleStart = (e) => {
    if (isGameOver) return;
    const pos = getPointerPos(e);
    availablePieces.forEach(p => {
        const pw = p.blocks[0].length * CELL_SIZE * p.scale;
        const ph = p.blocks.length * CELL_SIZE * p.scale;
        if (pos.x > p.x && pos.x < p.x + pw + 20 && pos.y > p.y && pos.y < p.y + ph + 20) {
            draggingPiece = p;
            offset.x = pw / 2; offset.y = ph / 2;
            if (window.audioCtx?.state === 'suspended') window.audioCtx.resume();
        }
    });
};

const handleMove = (e) => {
    const pos = getPointerPos(e);
    mousePos.x = pos.x; mousePos.y = pos.y;
};

const handleEnd = () => {
    if (!draggingPiece) return;
    const gx = Math.round((mousePos.x - offset.x) / CELL_SIZE);
    const gy = Math.round((mousePos.y - offset.y) / CELL_SIZE);

    if (canPlace(gx, gy, draggingPiece.blocks)) {
        placePiece(gx, gy, draggingPiece);
        availablePieces = availablePieces.filter(p => p !== draggingPiece);
        if (typeof SoundEffect !== 'undefined') SoundEffect.playPlace();
        checkLines();
        if (availablePieces.length === 0) generateNewPieces();
        else checkGameOver();
    } else {
        draggingPiece.x = draggingPiece.originalX;
        draggingPiece.y = draggingPiece.originalY;
    }
    draggingPiece = null;
};

canvas.addEventListener('mousedown', handleStart);
window.addEventListener('mousemove', handleMove);
window.addEventListener('mouseup', handleEnd);
canvas.addEventListener('touchstart', (e) => { e.preventDefault(); handleStart(e); }, {passive: false});
window.addEventListener('touchmove', (e) => { handleMove(e); }, {passive: false});
window.addEventListener('touchend', handleEnd);

function canPlace(gx, gy, shape) {
    for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
            if (shape[r][c]) {
                const nr = gy + r, nc = gx + c;
                if (nr < 0 || nr >= GRID_SIZE || nc < 0 || nc >= GRID_SIZE || board[nr][nc] !== 0) return false;
            }
        }
    }
    return true;
}

function placePiece(gx, gy, p) {
    p.blocks.forEach((row, ri) => {
        row.forEach((col, ci) => { if (col) board[gy + ri][gx + ci] = p.color; });
    });
}

function gameLoop() {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawGrid();
    drawPieces();
    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => { p.update(); p.draw(); });
    if (isGameOver) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }
    requestAnimationFrame(gameLoop);
}

submitScoreBtn.onclick = async () => {
    const name = playerNameInput.value.trim() || 'GEMS_HUNTER';
    submitScoreBtn.disabled = true;
    submitScoreBtn.innerText = 'SAVING...';

    try {
        const response = await fetch('/api/save-score', {
            method: 'POST',
            body: JSON.stringify({ name, score })
        });

        if (response.ok) {
            submitScoreBtn.innerText = 'SUCCESS!';
            submitScoreBtn.classList.replace('bg-neon', 'bg-green-500');
            if (typeof fetchLeaderboard === 'function') fetchLeaderboard();
            setTimeout(() => { hideGameOverModal(); init(); }, 1000);
        }
    } catch (err) {
        submitScoreBtn.innerText = 'RETRY?';
        submitScoreBtn.disabled = false;
    }
};

restartAfterOverBtn.onclick = () => { hideGameOverModal(); init(); };

window.onload = () => {
    setTimeout(() => {
        document.getElementById('loader').style.display = 'none';
        document.querySelector('.game-container').classList.remove('hidden');
        document.querySelector('.game-container').classList.add('flex');
        init();
    }, 1500);
};

document.getElementById('newGameBtn').onclick = () => init();