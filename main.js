function Node(value) {
  this.value = Array.from(value);
  this.children = [];
  this.level = 0;
  this.parent = null;
}

let decisionThree = null;
let pcSolutions = [];

let board = createBoard();

let turn = 0; //0 user, 1 = pc
let gameOver = false;

const PLAYER = "O";
const PC = "X";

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
startGame();

function startGame() {
  gameOver = false;
  renderBoard();
  turn = Math.random() <= 0.5 ? 0 : 1;
  renderPlayer();

  if (turn === 1) {

      PCPlaysV2();

  }
}
document
    .querySelector("#restart")
    .addEventListener("click", restartGame);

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

    if (gameOver) return;
    document.querySelector("#player").textContent =
        turn === 0
            ? "👉 Turno del jugador"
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

    decisionThree = move;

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

    finishGame("draw");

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
  //check if winner cpu
  for (let i = 0; i < root.children.length; i++) {
    if (checkIfPCWinner(root.children[i].value)) {
      pcSolutions.push(root.children[i]);
    }
  }

  //process next level
  for (let i = 0; i < root.children.length; i++) {

    const child = root.children[i];

    if (!checkIfPCWinner(child.value) && !checkDrawBoard(child.value)) {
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
        message.textContent = "🏆 ¡Ganaste la partida!";
    } else if (result === "pcwon") {
        message.textContent = "🤖 La computadora ganó.";
    } else {

        message.textContent = "🤝 La partida terminó en empate.";
    }
}

function restartGame() {

    board = createBoard();

    turn = Math.random() <= 0.5 ? 0 : 1;
    gameOver = false;
    decisionThree = null;
    pcSolutions = [];
    renderBoard();
    renderPlayer();
    document.querySelector("#message").textContent = "";

    if (turn === 1) {
        PCPlaysV2();
    }

}