const arena = document.getElementById("arena");
const bar = document.getElementById("bar");
const startBtn = document.getElementById("startBtn");
const livesDisplay = document.getElementById("lives");

let sequence = [];
let cells = [];
let player = {
  row: 4,
  col: 2,
  lives: 3
};



// Criar grid 4x4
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

drawPlayer();

function randomSequence() {
  sequence = [];

  // Centros permitidos
  const centers = [
    { row: 2, col: 2 },
    { row: 2, col: 3 },
    { row: 3, col: 2 },
    { row: 3, col: 3 }
  ];

  // 🎯 Escolhe centro aleatório
  const chosenCenter = centers[Math.floor(Math.random() * centers.length)];

  // Linhas e colunas disponíveis
  let rows = [1, 2, 3, 4];
  let cols = [1, 2, 3, 4];

  // Remove linha e coluna do centro
  rows = rows.filter(r => r !== chosenCenter.row);
  cols = cols.filter(c => c !== chosenCenter.col);

  // Embaralhar restantes (Fisher-Yates)
  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  shuffle(rows);
  shuffle(cols);

  // Montar sequência

  // Primeira posição (antes do centro)
  sequence.push({ row: rows[0], col: cols[0] });

  // Segunda posição = centro obrigatório
  sequence.push(chosenCenter);

  // Terceira e quarta posições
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
    randomSequence();
    bar.style.width = "0%";

    let progress = 0;
    let step = 0;

    let interval = setInterval(() => {
    progress += 25;
    bar.style.width = progress + "%";

    let attack = sequence[step];
    highlight(attack.row, attack.col, "warning");
    /*
    setTimeout(() => {
      clearHighlights("warning");
    }, 700);
    */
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

function drawPlayer() {
  cells.forEach(cell => {
    cell.classList.remove("player");
  });

  const cell = cells.find(c =>
    c.dataset.row == player.row &&
    c.dataset.col == player.col
  );

  if (cell) {
    cell.classList.add("player");
  }
}

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" && player.row > 1) {
    player.row--;
  }
  if (e.key === "ArrowDown" && player.row < 4) {
    player.row++;
  }
  if (e.key === "ArrowLeft" && player.col > 1) {
    player.col--;
  }
  if (e.key === "ArrowRight" && player.col < 4) {
    player.col++;
  }

  drawPlayer();
});

startBtn.addEventListener("click", startGame);
