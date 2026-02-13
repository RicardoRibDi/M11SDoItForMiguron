const arena = document.getElementById("arena");
const bar = document.getElementById("bar");
const startBtn = document.getElementById("startBtn");
const livesDisplay = document.getElementById("lives");
const playerElement = document.getElementById("player");

let sequence = [];
let cells = [];

let player = {
  x: 5,
  y: 5,
  size: 5,
  speed: 2,
  lives: 3
};

let keys = {};

document.addEventListener("keydown", e => {
  keys[e.key] = true;
});

document.addEventListener("keyup", e => {
  keys[e.key] = false;
});

for (let r = 1; r <= 4; r++) {
  for (let c = 1; c <= 4; c++) {
    const div = document.createElement("div");
    div.classList.add("cell");
    div.dataset.row = r;
    div.dataset.col = c;
    arena.appendChild(div);
    cells.push(div);
  }
}

function update() {

  if (keys["w"]) player.y -= player.speed;
  if (keys["s"]) player.y += player.speed;
  if (keys["a"]) player.x -= player.speed;
  if (keys["d"]) player.x += player.speed;

  const arenaRect = arena.getBoundingClientRect();

  if (player.x < 0) player.x = 0;
  if (player.y < 0) player.y = 0;
  if (player.x > arenaRect.width - player.size) player.x = arenaRect.width - player.size;
  if (player.y > arenaRect.height - player.size) player.y = arenaRect.height - player.size;

  playerElement.style.left = player.x + "px";
  playerElement.style.top = player.y + "px";

  requestAnimationFrame(update);
}

update();

function centerPlayer() {
  const arenaRect = arena.getBoundingClientRect();

  const cellWidth = arenaRect.width / 4;
  const cellHeight = arenaRect.height / 4;

  player.x = cellWidth * 1.5 - player.size / 2;
  player.y = cellHeight * 1.5 - player.size / 2;

  playerElement.style.left = player.x + "px";
  playerElement.style.top = player.y + "px";
}


function randomSequence() {
  sequence = [];

  const centers = [
    { row: 2, col: 2 },
    { row: 2, col: 3 },
    { row: 3, col: 2 },
    { row: 3, col: 3 }
  ];

  const chosenCenter = centers[Math.floor(Math.random() * centers.length)];

  let rows = [1, 2, 3, 4];
  let cols = [1, 2, 3, 4];

  rows = rows.filter(r => r !== chosenCenter.row);
  cols = cols.filter(c => c !== chosenCenter.col);

  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  shuffle(rows);
  shuffle(cols);

  sequence.push({ row: rows[0], col: cols[0] });

  sequence.push(chosenCenter);

  sequence.push({ row: rows[1], col: cols[1] });
  sequence.push({ row: rows[2], col: cols[2] });
}


function highlight(row, col, type) {
  cells.forEach(cell => {
    if (cell.dataset.row == row) {
      cell.classList.add(type, "horizontal");
    }
    if (cell.dataset.col == col) {
      cell.classList.add(type, "vertical");
    }
  });
}

function clearHighlights(type) {
  cells.forEach(cell => {
    cell.classList.remove(type, "horizontal", "vertical");
  });
}

function startGame() {   
  centerPlayer();
  randomSequence();
  bar.style.width = "0%";

  let progress = 0;
  let step = 0;

  let interval = setInterval(() => {
    progress += 25;
    bar.style.width = progress + "%";

    let attack = sequence[step];
    
    highlight(attack.row, attack.col, "warning");
    step++;

    if (step >= sequence.length) {
      clearInterval(interval);
      setTimeout(startAttackPhase, 1000);
    }
  }, 1000);
}

function startAttackPhase() {
  let step = 0;

  function nextAttack() {
    if (step >= sequence.length) return;

    let attack = sequence[step];

    // 45,135,225,315
    if (step === 0) {
      diagonalHalfAttack(1, 1, "225deg");
      diagonalHalfAttack(1, 2);
      diagonalHalfAttack(1, 3);
      diagonalHalfAttack(1, 4, "135deg");
      diagonalHalfAttack(2, 2, "225deg");
      diagonalHalfAttack(3, 2, "315deg");
      diagonalHalfAttack(2, 3, "135deg");
      diagonalHalfAttack(3, 3, "45deg");
      diagonalHalfAttack(4, 1, "315deg");
      diagonalHalfAttack(4, 2);
      diagonalHalfAttack(4, 3);
      diagonalHalfAttack(4, 4, "45deg");      
    }
    removeWarning(attack.row, attack.col);

    highlight(attack.row, attack.col, "attack");

    setTimeout(() => {
      clearHighlights("attack");
      step++;
      nextAttack();
    }, 1000);
  }

  nextAttack();
}

function removeWarning(row, col) {
  cells.forEach(cell => {
    if (cell.dataset.row == row) {
      cell.classList.remove("warning", "horizontal");
    }
    if (cell.dataset.col == col) {
      cell.classList.remove("warning", "vertical");
    }
  });
}

startBtn.addEventListener("click", startGame);

function diagonalHalfAttack(row, col, angle, corner) {
  const cell = cells.find(c =>
    c.dataset.row == row &&
    c.dataset.col == col
  );

  if (!cell) return;

  if (angle == null) {
    cell.classList.add("full-attack");

    setTimeout(() => {
    cell.classList.remove("full-attack");
  }, 1000);
  }
  else {
    cell.style.setProperty("--angle", angle);
    cell.classList.add("diag-attack");

    setTimeout(() => {
      cell.classList.remove("diag-attack");
      cell.style.removeProperty("--angle");
    }, 1000);
  }
}
