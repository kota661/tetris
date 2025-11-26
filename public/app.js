const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const linesEl = document.getElementById("lines");
const resetBtn = document.getElementById("reset");
const leaderboardEl = document.getElementById("leaderboard");
const form = document.getElementById("score-form");
const statusEl = document.getElementById("status");
const statusSnackbar = document.getElementById("status-snackbar");
const controlButtons = document.querySelectorAll("[data-action]");

const COLS = 10;
const ROWS = 20;
const MIN_CANVAS_WIDTH = 240;
let BLOCK = canvas.width / COLS;

const SHAPES = [
  [[1, 1, 1, 1]],
  [
    [1, 0, 0],
    [1, 1, 1],
  ],
  [
    [0, 0, 1],
    [1, 1, 1],
  ],
  [
    [1, 1],
    [1, 1],
  ],
  [
    [0, 1, 1],
    [1, 1, 0],
  ],
  [
    [1, 1, 0],
    [0, 1, 1],
  ],
  [
    [0, 1, 0],
    [1, 1, 1],
  ],
];

const COLORS = ["#00bcd4", "#f44336", "#ff9800", "#ffc107", "#4caf50", "#3f51b5", "#e91e63"];

let board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
let currentPiece = null;
let dropInterval = 900;
let lastDrop = 0;
let score = 0;
let lines = 0;
let level = 1;
let animationFrame = null;

function newPiece() {
  const id = Math.floor(Math.random() * SHAPES.length);
  currentPiece = {
    shape: SHAPES[id].map((row) => [...row]),
    color: COLORS[id],
    x: Math.floor(COLS / 2) - 1,
    y: 0,
  };
}

function rotate(shape) {
  return shape[0].map((_, colIndex) => shape.map((row) => row[colIndex]).reverse());
}

function collide(shape, offsetX, offsetY) {
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (
        shape[y][x] &&
        (board[y + offsetY]?.[x + offsetX] ?? 1)
      ) {
        return true;
      }
    }
  }
  return false;
}

function merge() {
  currentPiece.shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) {
        board[currentPiece.y + y][currentPiece.x + x] = currentPiece.color;
      }
    });
  });
}

function clearLines() {
  let cleared = 0;
  board = board.filter((row) => row.some((cell) => cell === 0) || (cleared++, false));
  while (board.length < ROWS) {
    board.unshift(Array(COLS).fill(0));
  }
  if (cleared) {
    lines += cleared;
    score += cleared * 100 * level;
    level = Math.floor(lines / 10) + 1;
    dropInterval = Math.max(200, 900 - level * 50);
    updateStats();
  }
}

function drop() {
  if (!currentPiece) newPiece();
  currentPiece.y += 1;
  if (collide(currentPiece.shape, currentPiece.x, currentPiece.y)) {
    currentPiece.y -= 1;
    merge();
    clearLines();
    newPiece();
    if (collide(currentPiece.shape, currentPiece.x, currentPiece.y)) {
      cancelAnimationFrame(animationFrame);
      form.score.value = score;
      form.score.dispatchEvent(new Event("input"));
      showSnackbar("ゲームオーバー！名前を入力して送信してください。");
      return;
    }
  }
  lastDrop = performance.now();
}

function moveHorizontal(direction) {
  if (
    currentPiece &&
    !collide(currentPiece.shape, currentPiece.x + direction, currentPiece.y)
  ) {
    currentPiece.x += direction;
  }
}

function rotatePiece() {
  if (!currentPiece) return;
  const rotated = rotate(currentPiece.shape);
  if (!collide(rotated, currentPiece.x, currentPiece.y)) {
    currentPiece.shape = rotated;
  }
}

function updateStats() {
  scoreEl.textContent = score;
  levelEl.textContent = level;
  linesEl.textContent = lines;
}

function drawBlock(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * BLOCK, y * BLOCK, BLOCK - 1, BLOCK - 1);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  board.forEach((row, y) =>
    row.forEach((cell, x) => {
      if (cell) drawBlock(x, y, cell);
    })
  );
  if (currentPiece) {
    currentPiece.shape.forEach((row, y) =>
      row.forEach((value, x) => {
        if (value) drawBlock(currentPiece.x + x, currentPiece.y + y, currentPiece.color);
      })
    );
  }
}

function loop(time = 0) {
  if (time - lastDrop > dropInterval) {
    drop();
  }
  draw();
  animationFrame = requestAnimationFrame(loop);
}

function reset() {
  board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  score = 0;
  lines = 0;
  level = 1;
  dropInterval = 900;
  showSnackbar("");
  newPiece();
  updateStats();
  cancelAnimationFrame(animationFrame);
  animationFrame = requestAnimationFrame(loop);
}

document.addEventListener("keydown", (e) => {
  if (!currentPiece) return;
  if (e.key === "ArrowLeft") {
    moveHorizontal(-1);
  }
  if (e.key === "ArrowRight") {
    moveHorizontal(1);
  }
  if (e.key === "ArrowDown") {
    drop();
  }
  if (e.key === "ArrowUp" || e.key === " ") {
    rotatePiece();
  }
});

resetBtn.addEventListener("click", reset);

function attachControls() {
  controlButtons.forEach((button) => {
    const action = button.dataset.action;
    const repeatable = action !== "rotate";

    const perform = () => {
      if (action === "left") moveHorizontal(-1);
      if (action === "right") moveHorizontal(1);
      if (action === "down") drop();
      if (action === "rotate") rotatePiece();
    };

    const handlePointerDown = (event) => {
      event.preventDefault();
      perform();
      if (repeatable) {
        button.dataset.interval = String(
          setInterval(perform, action === "down" ? 120 : 180)
        );
      }
    };

    const handlePointerUp = () => {
      if (button.dataset.interval) {
        clearInterval(Number(button.dataset.interval));
        delete button.dataset.interval;
      }
    };

    button.addEventListener("pointerdown", handlePointerDown);
    button.addEventListener("pointerup", handlePointerUp);
    button.addEventListener("pointerleave", handlePointerUp);
    button.addEventListener("pointercancel", handlePointerUp);
  });
}

let touchStart = null;

canvas.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "touch") {
    touchStart = { x: event.clientX, y: event.clientY };
  }
});

canvas.addEventListener("pointerup", (event) => {
  if (!touchStart || event.pointerType !== "touch") return;
  const dx = event.clientX - touchStart.x;
  const dy = event.clientY - touchStart.y;
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (Math.max(absX, absY) < 20) {
    rotatePiece();
  } else if (absX > absY) {
    moveHorizontal(dx > 0 ? 1 : -1);
  } else if (dy > 0) {
    drop();
  }
  touchStart = null;
});

function resizeCanvas() {
  const canvasWrapper = canvas.parentElement;
  const boardPanel = document.querySelector(".board-panel");
  
  if (!canvasWrapper || !boardPanel) return;
  
  // キャンバスラッパーの実際のサイズを取得
  const wrapperRect = canvasWrapper.getBoundingClientRect();
  const availableWidth = wrapperRect.width;
  const availableHeight = wrapperRect.height;
  
  // アスペクト比
  const aspectRatio = COLS / ROWS; // 0.5 (10/20)
  
  // 幅と高さの両方の制約を考慮してサイズを決定
  let width, height;
  
  // 高さ制約で計算した幅
  const widthFromHeight = availableHeight * aspectRatio;
  // 幅制約で計算した高さ
  const heightFromWidth = availableWidth / aspectRatio;
  
  if (widthFromHeight <= availableWidth && availableHeight > 0) {
    // 高さ制約が厳しい場合（高さに合わせる）
    height = Math.max(MIN_CANVAS_WIDTH / aspectRatio, availableHeight);
    width = height * aspectRatio;
  } else {
    // 幅制約が厳しい場合（幅に合わせる）
    width = Math.max(MIN_CANVAS_WIDTH, availableWidth);
    height = width / aspectRatio;
  }
  
  // キャンバスのサイズを設定
  canvas.width = width;
  canvas.height = height;
  BLOCK = canvas.width / COLS;
  draw();
}

function showSnackbar(message) {
  if (!message) {
    statusSnackbar.classList.remove("show");
    return;
  }
  statusEl.textContent = message;
  statusSnackbar.classList.add("show");
  setTimeout(() => {
    statusSnackbar.classList.remove("show");
  }, 3000);
}

async function fetchScores() {
  const res = await fetch("/api/scores");
  const data = await res.json();
  leaderboardEl.innerHTML = "";
  data.scores.forEach((entry) => {
    const li = document.createElement("li");
    li.textContent = `${entry.player} - ${entry.score}`;
    leaderboardEl.appendChild(li);
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const payload = {
    player: formData.get("player"),
    score: Number(formData.get("score")),
  };
  if (!payload.score) {
    showSnackbar("スコアが0なので登録できません。");
    return;
  }
  showSnackbar("送信中...");
  const res = await fetch("/api/scores", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    showSnackbar("送信に失敗しました。");
    return;
  }
  showSnackbar("登録しました！");
  form.reset();
  // テキストフィールドのラベルをリセット
  const playerInput = form.querySelector('input[name="player"]');
  if (playerInput) {
    playerInput.dispatchEvent(new Event("input", { bubbles: true }));
  }
  await fetchScores();
});

// Material Design Text Field ラベルアニメーション
function initTextFields() {
  const textFields = document.querySelectorAll(".mdc-text-field__input");
  textFields.forEach((input) => {
    // 初期状態で値がある場合はラベルを上に
    if (input.value) {
      input.classList.add("has-value");
    }
    input.addEventListener("input", () => {
      if (input.value) {
        input.classList.add("has-value");
      } else {
        input.classList.remove("has-value");
      }
    });
    input.addEventListener("focus", () => {
      input.classList.add("focused");
    });
    input.addEventListener("blur", () => {
      input.classList.remove("focused");
      if (!input.value) {
        input.classList.remove("has-value");
      }
    });
  });
}

// 初期化処理
async function init() {
  initTextFields();
  await fetchScores();
  attachControls();
  // レイアウト確定を待ってからリサイズ
  requestAnimationFrame(() => {
    resizeCanvas();
    reset();
  });
}

// リサイズイベント（デバウンス）
let resizeTimeout;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(resizeCanvas, 100);
});

// レイアウト変更を監視（ResizeObserver）
if (window.ResizeObserver) {
  const layoutObserver = new ResizeObserver(() => {
    requestAnimationFrame(resizeCanvas);
  });
  const layout = document.querySelector(".layout");
  if (layout) {
    layoutObserver.observe(layout);
  }
}

init();

