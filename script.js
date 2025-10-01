class Cube {
  constructor() {
    this.faces = {
      U: 'yyyyyyyyy', D: 'wwwwwwwww', F: 'rrrrrrrrr',
      B: 'ooooooooo', L: 'ggggggggg', R: 'bbbbbbbbb'
    };
  }

  getColorsString() {
    return this.faces.U + this.faces.L + this.faces.F + this.faces.R + this.faces.B + this.faces.D;
  }

  rotateFaceCW(face) {
    const f = this.faces[face];
    this.faces[face] = f[6] + f[3] + f[0] + f[7] + f[4] + f[1] + f[8] + f[5] + f[2];
  }

  // ---- Rotations ----
  rotateFront() {
    this.rotateFaceCW('F');
    let U = this.faces.U.split(''), R = this.faces.R.split(''),
        D = this.faces.D.split(''), L = this.faces.L.split('');
    [U[6], U[7], U[8], R[0], R[3], R[6], D[2], D[1], D[0], L[8], L[5], L[2]] =
      [L[8], L[5], L[2], U[6], U[7], U[8], R[0], R[3], R[6], D[2], D[1], D[0]];
    this.faces.U = U.join(''); this.faces.R = R.join('');
    this.faces.D = D.join(''); this.faces.L = L.join('');
  }

  rotateBack() {
    this.rotateFaceCW('B');
    let U = this.faces.U.split(''), R = this.faces.R.split(''),
        D = this.faces.D.split(''), L = this.faces.L.split('');
    [U[0], U[1], U[2], R[2], R[5], R[8], D[8], D[7], D[6], L[6], L[3], L[0]] =
      [R[2], R[5], R[8], D[8], D[7], D[6], L[6], L[3], L[0], U[0], U[1], U[2]];
    this.faces.U = U.join(''); this.faces.R = R.join('');
    this.faces.D = D.join(''); this.faces.L = L.join('');
  }

  rotateLeft() {
    this.rotateFaceCW('L');
    let U = this.faces.U.split(''), F = this.faces.F.split(''),
        D = this.faces.D.split(''), B = this.faces.B.split('');
    [U[0], U[3], U[6], F[0], F[3], F[6], D[0], D[3], D[6], B[8], B[5], B[2]] =
      [B[8], B[5], B[2], U[0], U[3], U[6], F[0], F[3], F[6], D[0], D[3], D[6]];
    this.faces.U = U.join(''); this.faces.F = F.join('');
    this.faces.D = D.join(''); this.faces.B = B.join('');
  }

  rotateRight() {
    this.rotateFaceCW('R');
    let U = this.faces.U.split(''), F = this.faces.F.split(''),
        D = this.faces.D.split(''), B = this.faces.B.split('');
    [U[2], U[5], U[8], F[2], F[5], F[8], D[2], D[5], D[8], B[6], B[3], B[0]] =
      [F[2], F[5], F[8], D[2], D[5], D[8], B[6], B[3], B[0], U[2], U[5], U[8]];
    this.faces.U = U.join(''); this.faces.F = F.join('');
    this.faces.D = D.join(''); this.faces.B = B.join('');
  }

  rotateUp() {
    this.rotateFaceCW('U');
    let F = this.faces.F.split(''), R = this.faces.R.split(''),
        B = this.faces.B.split(''), L = this.faces.L.split('');
    [F[0], F[1], F[2], R[0], R[1], R[2], B[0], B[1], B[2], L[0], L[1], L[2]] =
      [R[0], R[1], R[2], B[0], B[1], B[2], L[0], L[1], L[2], F[0], F[1], F[2]];
    this.faces.F = F.join(''); this.faces.R = R.join('');
    this.faces.B = B.join(''); this.faces.L = L.join('');
  }

  rotateDown() {
    this.rotateFaceCW('D');
    let F = this.faces.F.split(''), R = this.faces.R.split(''),
        B = this.faces.B.split(''), L = this.faces.L.split('');
    [F[6], F[7], F[8], R[6], R[7], R[8], B[6], B[7], B[8], L[6], L[7], L[8]] =
      [L[6], L[7], L[8], F[6], F[7], F[8], R[6], R[7], R[8], B[6], B[7], B[8]];
    this.faces.F = F.join(''); this.faces.R = R.join('');
    this.faces.B = B.join(''); this.faces.L = L.join('');
  }

  // Scramble with record
  scramble(steps = 20) {
    const moves = ['rotateFront', 'rotateBack', 'rotateLeft', 'rotateRight', 'rotateUp', 'rotateDown'];
    let seq = [];
    for (let i = 0; i < steps; i++) {
      const move = moves[Math.floor(Math.random() * moves.length)];
      this[move]();
      seq.push(move);
    }
    return seq;
  }
}

// ---------------- GLOBALS ----------------
let cube = new Cube();
let moveHistory = [];
let undoneMoves = [];
let animationSpeed = 700;
let isReplaying = false;
let replayIndex = 0;
let replayTimer = null;
let scrambleSequence = []; // store scramble to solve

// ---------------- DISPLAY ----------------
function getCubeSvg(colors) {
  const colorMap = { r: '#f00', g: '#0f0', b: '#00f', y: '#ff0', o: '#f80', w: '#fff' };
  return '<div style="display:flex;flex-wrap:wrap;width:180px;">' +
    [...colors].map(c => `<div style="width:20px;height:20px;margin:1px;background-color:${colorMap[c] || '#000'};border:1px solid #000;"></div>`).join('') +
    '</div>';
}

function displayCube(cube) {
  document.getElementById('cubeDisplay').innerHTML = getCubeSvg(cube.getColorsString());
}

// ---------------- MOVE HANDLING ----------------
function addMove(move) {
  moveHistory.push(move);
  undoneMoves = [];
  updateMoveHistoryUI();
}

function performMove(move) {
  if (isReplaying) return;
  cube[move]();
  displayCube(cube);
  addMove(move);
}

function rotateAndDisplay(face) {
  const map = {
    Front: 'rotateFront',
    Back: 'rotateBack',
    Left: 'rotateLeft',
    Right: 'rotateRight',
    Up: 'rotateUp',
    Down: 'rotateDown'
  };
  performMove(map[face]);
}

function undoLastMove() {
  if (isReplaying || moveHistory.length === 0) return;
  undoneMoves.push(moveHistory.pop());
  cube = new Cube();
  moveHistory.forEach(m => cube[m]());
  displayCube(cube);
  updateMoveHistoryUI();
}

function redoLastMove() {
  if (isReplaying || undoneMoves.length === 0) return;
  const move = undoneMoves.pop();
  cube[move]();
  displayCube(cube);
  moveHistory.push(move);
  updateMoveHistoryUI();
}

function updateMoveHistoryUI() {
  const ul = document.getElementById('moveHistory');
  ul.innerHTML = '';
  moveHistory.forEach((m, i) => {
    const li = document.createElement('li');
    li.textContent = m;
    if (isReplaying && i === replayIndex) {
      li.style.fontWeight = 'bold';
      li.style.color = 'blue';
    }
    ul.appendChild(li);
  });
}

function resetCube() {
  if (isReplaying) stopReplay();
  cube = new Cube();
  scrambleSequence = cube.scramble(15); // record scramble
  displayCube(cube);
  moveHistory = [];
  undoneMoves = [];
  updateMoveHistoryUI();
  setPhaseText('Scrambled Cube');
}

// ---------------- SOLVER (reverse scramble) ----------------
function inverseMove(move) {
  // for now just apply same move 3 times (reverse of CW)
  return [move, move, move];
}

function startSolving() {
  if (!scrambleSequence.length) return;
  setPhaseText('Solving...');
  let solutionMoves = [];
  // reverse scramble
  for (let i = scrambleSequence.length - 1; i >= 0; i--) {
    solutionMoves.push(...inverseMove(scrambleSequence[i]));
  }

  let step = 0;
  function applyNext() {
    if (step >= solutionMoves.length) {
      setPhaseText('Cube Solved!');
      return;
    }
    cube[solutionMoves[step]]();
    displayCube(cube);
    addMove(solutionMoves[step]);
    step++;
    setTimeout(applyNext, animationSpeed);
  }
  applyNext();
}

// ---------------- REPLAY ----------------
function setAnimationSpeed(value) { animationSpeed = Number(value); }

function startReplay() {
  if (isReplaying || moveHistory.length === 0) return;
  isReplaying = true; replayIndex = 0; cube = new Cube();
  displayCube(cube); replayStep();
}
function replayStep() {
  if (replayIndex >= moveHistory.length) { stopReplay(); return; }
  cube[moveHistory[replayIndex]](); displayCube(cube);
  updateMoveHistoryUI(); replayIndex++;
  replayTimer = setTimeout(replayStep, animationSpeed);
}
function pauseReplay() { clearTimeout(replayTimer); isReplaying = false; updateMoveHistoryUI(); }
function stopReplay() { clearTimeout(replayTimer); isReplaying = false; replayIndex = 0; updateMoveHistoryUI(); }

// ---------------- SAVE/LOAD ----------------
function saveMoves() {
  const data = JSON.stringify(moveHistory);
  const a = document.createElement('a');
  a.href = 'data:text/json;charset=utf-8,' + encodeURIComponent(data);
  a.download = 'rubiks_solver_moves.json';
  a.click();
}
function loadMoves(json) {
  try {
    const moves = JSON.parse(json);
    if (!Array.isArray(moves)) throw new Error('Invalid moves format');
    resetCube(); moves.forEach(m => performMove(m));
  } catch (e) { alert('Failed to load moves: ' + e.message); }
}

// ---------------- UI ----------------
function setPhaseText(text) {
  let phaseElem = document.getElementById('phaseText');
  if (!phaseElem) {
    phaseElem = document.createElement('div');
    phaseElem.id = 'phaseText'; phaseElem.style.margin = '10px 0';
    phaseElem.style.fontWeight = 'bold';
    document.getElementById('controls').prepend(phaseElem);
  }
  phaseElem.textContent = 'Current Phase: ' + text;
}
