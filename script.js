const totalPieces = 12;
const piecePool = [
  { numerator: 1, denominator: 2, label: "1/2" },
  { numerator: 1, denominator: 3, label: "1/3" },
  { numerator: 2, denominator: 3, label: "2/3" },
  { numerator: 3, denominator: 4, label: "3/4" },
  { numerator: 1, denominator: 4, label: "1/4" },
  { numerator: 5, denominator: 6, label: "5/6" },
  { numerator: 3, denominator: 6, label: "3/6" },
  { numerator: 7, denominator: 12, label: "7/12" },
  { numerator: 5, denominator: 12, label: "5/12" },
  { numerator: 11, denominator: 12, label: "11/12" }
];

let pieces = Array(totalPieces).fill(false);
let currentLevel = 1;
let targetFraction = piecePool[0];
let targetPieces = 6;
let solved = false;
let audioContext;

const circle = document.getElementById("circle");
const selectedCount = document.getElementById("selectedCount");
const levelNumber = document.getElementById("levelNumber");
const targetFractionEl = document.getElementById("targetFraction");
const targetPiecesEl = document.getElementById("targetPieces");
const feedbackEl = document.getElementById("feedback");
const addPieceBtn = document.getElementById("addPieceBtn");
const removePieceBtn = document.getElementById("removePieceBtn");
const resetBtn = document.getElementById("resetBtn");
const nextLevelBtn = document.getElementById("nextLevelBtn");

function initAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function playTone(type = "neutral") {
  initAudio();
  const now = audioContext.currentTime;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();

  osc.connect(gain);
  gain.connect(audioContext.destination);

  if (type === "correct") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
  } else if (type === "wrong") {
    osc.type = "square";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.2);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.1, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
  } else {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(440, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
  }

  osc.start(now);
  osc.stop(now + 0.28);
}

function renderPieces() {
  circle.innerHTML = "";
  pieces.forEach((pieceState, index) => {
    const piece = document.createElement("div");
    piece.className = `piece${pieceState ? " active" : ""}`;
    piece.style.setProperty("--angle", `${index * 30}deg`);
    circle.appendChild(piece);
  });

  const count = pieces.filter(Boolean).length;
  selectedCount.textContent = count;
  addPieceBtn.disabled = solved || count >= totalPieces;
  removePieceBtn.disabled = solved || count <= 0;
}

function updateFeedback() {
  const count = pieces.filter(Boolean).length;

  if (solved) {
    feedbackEl.textContent = `Correct! You built ${targetFraction.label}. Great work.`;
    feedbackEl.className = "feedback success";
    nextLevelBtn.classList.remove("hidden");
    return;
  }

  if (count === targetPieces) {
    solved = true;
    playTone("correct");
    feedbackEl.textContent = `Correct! You built ${targetFraction.label}.`;
    feedbackEl.className = "feedback success";
    nextLevelBtn.classList.remove("hidden");
  } else if (count < targetPieces) {
    const needed = targetPieces - count;
    feedbackEl.textContent = `Still need ${needed} more piece${needed === 1 ? "" : "s"} to make ${targetFraction.label}.`;
    feedbackEl.className = "feedback";
  } else {
    const extra = count - targetPieces;
    feedbackEl.textContent = `Too many pieces. Remove ${extra} piece${extra === 1 ? "" : "s"} to match ${targetFraction.label}.`;
    feedbackEl.className = "feedback error";
  }

  renderPieces();
}

function addPiece() {
  if (solved) return;
  const index = pieces.indexOf(false);
  if (index === -1) return;
  pieces[index] = true;
  playTone("neutral");
  updateFeedback();
}

function removePiece() {
  if (solved) return;
  const index = [...pieces].lastIndexOf(true);
  if (index === -1) return;
  pieces[index] = false;
  playTone("wrong");
  updateFeedback();
}

function resetGame() {
  pieces = Array(totalPieces).fill(false);
  solved = false;
  nextLevelBtn.classList.add("hidden");
  updateFeedback();
}

function loadLevel(levelIndex) {
  currentLevel = levelIndex;
  const level = piecePool[(levelIndex - 1) % piecePool.length];
  targetFraction = level;
  targetPieces = Math.round((level.numerator / level.denominator) * totalPieces);
  levelNumber.textContent = levelIndex;
  targetFractionEl.textContent = level.label;
  targetPiecesEl.textContent = `${targetPieces}`;
  resetGame();
}

function nextLevel() {
  loadLevel(currentLevel + 1);
}

addPieceBtn.addEventListener("click", addPiece);
removePieceBtn.addEventListener("click", removePiece);
resetBtn.addEventListener("click", resetGame);
nextLevelBtn.addEventListener("click", nextLevel);

loadLevel(1);
