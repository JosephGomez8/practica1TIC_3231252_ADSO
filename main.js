function Node(value) {
  this.value = Array.from(value);
  this.children = [];
  this.level = 0;
  this.parent = null;
}

let pcSolutions = [];

let board = createBoard();

let turn = 0; //0 user, 1 = pc
let gameOver = false;

const PLAYER = "O";
const PC = "X";

let playerName = "";
let playerWins = 0;
let pcWins = 0;

function createBoard() {
  return [
    ["", "", ""],
    ["", "", ""],
    ["", "", ""]
  ];
}

function renderBoard() {
  const html = board.map((row, rowIndex) => {
    const cells = row.map((cell, columnIndex) => {
      return `
        <button
          class="cell
          ${cell !== "" ? "played" : ""}
          ${cell === PC ? "pc" : ""}
          ${cell === PLAYER ? "player" : ""}"
          data-row="${rowIndex}"
          data-column="${columnIndex}">
          ${cell}
        </button>
        `;
    });

    return `<div class="row">${cells.join("")}</div>`;
  });

  document.querySelector("#board").innerHTML = html.join("");

  addCellEvents();
}

function startGame() {

    gameOver = false;

    renderBoard();

    turn = Math.random() <= 0.5 ? 0 : 1;

    renderPlayer();

    updateScore();

    if (turn === 1) {
        PCPlaysV2();
    }

}

function savePlayerName() {

    const input = document.querySelector("#playerName");

    if (input.value.trim() === "") {
        return;
    }

    playerName = input.value.trim();

    document.querySelector("#nameSection").style.display = "none";
    document.querySelector("#buttons").style.display = "block";

    startGame();

}

document
    .querySelector("#startGame")
    .addEventListener("click", savePlayerName);

document
    .querySelector("#restart")
    .addEventListener("click", restartGame);

document
    .querySelector("#newGame")
    .addEventListener("click", newGame);

function updateScore() {

    document.querySelector("#score").textContent =
        `${playerName}: ${playerWins} | Computadora: ${pcWins}`;

}

function addCellEvents() {

  document.querySelectorAll(".cell").forEach((cell) => {

    cell.addEventListener("click", playerMove);

  });

}

function playerMove(event) {

  if (turn !== 0 || gameOver) return;

  const row = Number(event.target.dataset.row);
  const column = Number(event.target.dataset.column);

  if (board[row][column] !== "") return;
  board[row][column] = PLAYER;

  turn = 1;
  renderPlayer();

  renderBoard();

  const winner = checkIfWinner();

    if (winner !== "none") {
        finishGame(winner);
        return;
    }

    if (checkDraw()) {
        finishGame("draw");
        return;
    }
    setTimeout(() => {
      PCPlaysV2();
    }, 700);

  }

function renderPlayer() {

    if (playerName === "") return;

    if (gameOver) return;

    document.querySelector("#player").textContent =
        turn === 0
            ? `👉 Turno de ${playerName}`
            : "🤖 Turno de la computadora";

}

function PCPlaysV2() {
  pcSolutions = [];

  const copy = JSON.parse(JSON.stringify(board));
  const root = new Node(copy);

  processNode(root, true, 0);

  if (pcSolutions.length > 0) {

    let min = Infinity;

    for (let i = 0; i < pcSolutions.length; i++) {
      if (pcSolutions[i].level < min) {
        min = pcSolutions[i].level;
      }
    }

    pcSolutions = pcSolutions.filter((sol) => sol.level === min);

    const moveIndex = Math.floor(Math.random() * pcSolutions.length);

    const move = getRoot(pcSolutions[moveIndex]);

    board = JSON.parse(JSON.stringify(move.value));

    turn = 0;

    renderBoard();

    renderPlayer();

    const won = checkIfWinner();

    if (won !== "none") {
      finishGame(won);
      return;
    }

    if (checkDraw()) {
      finishGame("draw");
      return;
    }

    // Si no ganó nadie y no hay empate,
    // simplemente continúa el turno del jugador.

  } else {

    // No existe una jugada ganadora.
    // La computadora juega una casilla libre al azar.

    const emptyCells = [];

    for (let i = 0; i < board.length; i++) {
        for (let j = 0; j < board[i].length; j++) {

            if (board[i][j] === "") {
                emptyCells.push({ i, j });
            }

        }
    }

    if (emptyCells.length > 0) {

        const random =
            emptyCells[Math.floor(Math.random() * emptyCells.length)];

        board[random.i][random.j] = PC;

        turn = 0;

        renderBoard();
        renderPlayer();

        const winner = checkIfWinner();

        if (winner !== "none") {
            finishGame(winner);
            return;
        }

        if (checkDraw()) {
            finishGame("draw");
        }
      }

}
}

function checkDraw() {

  for (let fila of board) {
    for (let celda of fila) {
      if (celda === "") {
        return false;
      }

    }

  }
  return true;

}

function checkDrawBoard(arr) {

  for (let fila of arr) {
    for (let celda of fila) {
      if (celda === "") {
        return false;
      }
    }
  }
  return true;

}

function processNode(root, nturn, level) {
  for (let i = 0; i < board.length; i++) {
    for (let j = 0; j < board[i].length; j++) {
      if (root.value[i][j] === "") {
        root.children.push(createChild(root, i, j, nturn, level));
      }
    }
  }

  //process next level
  // Revisar los hijos creados
  for (let i = 0; i < root.children.length; i++) {

      const child = root.children[i];

      // Si la PC gana, guardar la solución
      if (checkIfPCWinner(child.value)) {
          pcSolutions.push(child);
      }

      // Si ya no quedan movimientos, también guardar el nodo
      else if (checkDrawBoard(child.value)) {
          pcSolutions.push(child);
      }

      // Si el juego continúa, seguir generando el árbol
      else {
          processNode(child, !nturn, level + 1);
      }
  }
}

function createChild(node, i, j, nturn, level) {
  const copy = JSON.parse(JSON.stringify(node.value));

  if (!nturn) {
    copy[i][j] = PLAYER;
  } else {
    copy[i][j] = PC;
  }
  const newNode = new Node(copy);
  newNode.turn = nturn;
  newNode.level = level + 1;
  newNode.parent = node;
  return newNode;
}


function checkIfWinner() {
  const PCWon = [
    board[0][0] === PC && board[1][1] === PC && board[2][2] === PC,
    board[2][0] === PC && board[1][1] === PC && board[0][2] === PC,
    board[0][0] === PC && board[1][0] === PC && board[2][0] === PC,
    board[0][1] === PC && board[1][1] === PC && board[2][1] === PC,
    board[0][2] === PC && board[1][2] === PC && board[2][2] === PC,
    board[0][0] === PC && board[0][1] === PC && board[0][2] === PC,
    board[1][0] === PC && board[1][1] === PC && board[1][2] === PC,
    board[2][0] === PC && board[2][1] === PC && board[2][2] === PC,
  ];
  const playerWon = [
    board[0][0] === PLAYER && board[1][1] === PLAYER && board[2][2] === PLAYER,
    board[2][0] === PLAYER && board[1][1] === PLAYER && board[0][2] === PLAYER,
    board[0][0] === PLAYER && board[1][0] === PLAYER && board[2][0] === PLAYER,
    board[0][1] === PLAYER && board[1][1] === PLAYER && board[2][1] === PLAYER,
    board[0][2] === PLAYER && board[1][2] === PLAYER && board[2][2] === PLAYER,
    board[0][0] === PLAYER && board[0][1] === PLAYER && board[0][2] === PLAYER,
    board[1][0] === PLAYER && board[1][1] === PLAYER && board[1][2] === PLAYER,
    board[2][0] === PLAYER && board[2][1] === PLAYER && board[2][2] === PLAYER,
  ];

  if (PCWon.includes(true)) {
    return "pcwon";
  }
  if (playerWon.includes(true)) {
    return "playerwon";
  }
  return "none";
}
function checkIfPCWinner(arr) {
  const PCWon = [
    arr[0][0] === PC && arr[1][1] === PC && arr[2][2] === PC,
    arr[2][0] === PC && arr[1][1] === PC && arr[0][2] === PC,
    arr[0][0] === PC && arr[1][0] === PC && arr[2][0] === PC,
    arr[0][1] === PC && arr[1][1] === PC && arr[2][1] === PC,
    arr[0][2] === PC && arr[1][2] === PC && arr[2][2] === PC,
    arr[0][0] === PC && arr[0][1] === PC && arr[0][2] === PC,
    arr[1][0] === PC && arr[1][1] === PC && arr[1][2] === PC,
    arr[2][0] === PC && arr[2][1] === PC && arr[2][2] === PC,
  ];
  return PCWon.includes(true);
}


function getRoot(node) {
  let currentNode = node;

  while (currentNode.parent.parent != null) {
    currentNode = currentNode.parent;
  }
  return currentNode;
}

function finishGame(result) {

    gameOver = true;

    const message = document.querySelector("#message");

    if (result === "playerwon") {

        playerWins++;

        message.textContent =
            `🏆 ${playerName} ganó la partida.`;

    }

    else if (result === "pcwon") {

        pcWins++;

        message.textContent =
            "🤖 La computadora ganó.";

    }

    else {

        message.textContent =
            "🤝 La partida terminó en empate.";

    }

    updateScore();

}

function restartGame() {
    if (playerName === "") return;

    board = createBoard();

    turn = Math.random() <= 0.5 ? 0 : 1;

    gameOver = false;

    pcSolutions = [];

    renderBoard();

    renderPlayer();

    updateScore();

    document.querySelector("#message").textContent = "";

    if (turn === 1) {
        PCPlaysV2();
    }

}

function newGame() {

    playerName = "";

    playerWins = 0;

    pcWins = 0;

    board = createBoard();

    gameOver = false;

    pcSolutions = [];

    document.querySelector("#playerName").value = "";

    document.querySelector("#score").textContent = "";

    document.querySelector("#player").textContent = "";

    document.querySelector("#message").textContent = "";

    renderBoard();

    document.querySelector("#buttons").style.display = "none";

    document.querySelector("#nameSection").style.display = "block";

}