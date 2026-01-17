const startScreen = document.getElementById('startScreen');
const gameScreen = document.getElementById('gameScreen');
const winScreen = document.getElementById('winScreen');
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const playerNameInput = document.getElementById('playerName');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const nextLevelBtn = document.getElementById('nextLevelBtn');
const levelText = document.getElementById('levelText');
const winMessage = document.getElementById('winMessage');
const controlButtons = document.querySelectorAll('.control-btn');

let maze = [];
let playerName = '';
let player = { x: 1, y: 1 };
let bones = [];
let bonesCollected = 0;
let dog = { x: 0, y: 0 };
let level = 1;

let mazeSize = 21;
const baseBoneCount = 5;

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', restartGame);
nextLevelBtn.addEventListener('click', nextLevel);

controlButtons.forEach(btn => {
  btn.addEventListener('click', () => handleMovement({ key: btn.dataset.dir }));
});

function startGame() {
  playerName = playerNameInput.value || "Spiller";
  level = 1;
  mazeSize = 21;
  startScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');
  initGame();
  drawGame();
}

function restartGame() {
  winScreen.classList.add('hidden');
  startScreen.classList.remove('hidden');
}

function nextLevel() {
  winScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');
  level++;
  mazeSize += 4;
  initGame();
  drawGame();
}

function initGame() {
  maze = generateMaze(mazeSize, mazeSize);
  player = { x: 1, y: 1 };
  bonesCollected = 0;
  bones = [];

  const openSpaces = [];
  for (let y = 0; y < mazeSize; y++) {
    for (let x = 0; x < mazeSize; x++) {
      if (maze[y][x] === 0) openSpaces.push({ x, y });
    }
  }

  const boneCount = baseBoneCount + Math.floor(level / 2);
  for (let i = 0; i < boneCount; i++) {
    const pos = openSpaces.splice(Math.floor(Math.random() * openSpaces.length), 1)[0];
    bones.push({ x: pos.x, y: pos.y, collected: false });
  }

  dog = openSpaces[Math.floor(openSpaces.length / 2)];

  levelText.textContent = `Level ${level}: Klarer du å samle ${boneCount} bein til din bestevenn?`;
  document.addEventListener('keydown', handleMovement);
}

function generateMaze(width, height) {
  const maze = Array.from({ length: height }, () => Array(width).fill(1));

  function carve(x, y) {
    const dirs = [[0, -2], [0, 2], [-2, 0], [2, 0]].sort(() => Math.random() - 0.5);
    for (const [dx, dy] of dirs) {
      const nx = x + dx, ny = y + dy;
      if (ny > 0 && ny < height && nx > 0 && nx < width && maze[ny][nx] === 1) {
        maze[ny - dy / 2][nx - dx / 2] = 0;
        maze[ny][nx] = 0;
        carve(nx, ny);
      }
    }
  }

  maze[1][1] = 0;
  carve(1, 1);
  return maze;
}

function handleMovement(e) {
  const key = e.key;
  let nx = player.x, ny = player.y;

  if (key === 'ArrowUp') ny--;
  if (key === 'ArrowDown') ny++;
  if (key === 'ArrowLeft') nx--;
  if (key === 'ArrowRight') nx++;

  if (maze[ny] && maze[ny][nx] === 0) {
    player.x = nx;
    player.y = ny;
    collectBone();
    checkWin();
    drawGame();
  }
}

function collectBone() {
  for (let bone of bones) {
    if (!bone.collected && bone.x === player.x && bone.y === player.y) {
      bone.collected = true;
      bonesCollected++;
    }
  }
}

function checkWin() {
  const boneCount = baseBoneCount + Math.floor(level / 2);
  if (bonesCollected === boneCount && player.x === dog.x && player.y === dog.y) {
    gameScreen.classList.add('hidden');
    winScreen.classList.remove('hidden');
    winMessage.textContent = `Flott jobbet, ${playerName}! Du har fullført Level ${level}.`;
  }
}

function drawGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const tile = canvas.width / mazeSize;

  // Tegn labyrint
  for (let y = 0; y < mazeSize; y++) {
    for (let x = 0; x < mazeSize; x++) {
      if (maze[y][x] === 1) {
        ctx.fillStyle = '#003300';
        ctx.fillRect(x * tile, y * tile, tile, tile);
      }
    }
  }

  // Tegn bein
  for (let bone of bones) {
    if (!bone.collected) {
      ctx.font = `${tile * 0.8}px Arial`;
      ctx.fillText('🦴', bone.x * tile, (bone.y + 1) * tile - 5);
    }
  }

  // Tegn hund
  ctx.font = `${tile * 0.9}px Arial`;
  ctx.fillText('🐶', dog.x * tile, (dog.y + 1) * tile - 5);

  // Tegn spiller
  ctx.font = `${tile * 0.9}px Arial`;
  ctx.fillText('😎', player.x * tile, (player.y + 1) * tile - 5);

  // Navn
  ctx.fillStyle = '#00ff99';
  ctx.font = '14px Courier New';
  ctx.fillText(playerName, player.x * tile, player.y * tile - 5);

  // Status
  ctx.fillText(`Bein: ${bonesCollected}/${baseBoneCount + Math.floor(level / 2)}`, 10, 20);
}
