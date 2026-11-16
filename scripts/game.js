// Connect Four - practical 10: game state on the server, end of game detected.

const ROWS = 6
const COLS = 7
const NAMES = { r: "Rot", b: "Blau" }

// REST service from server/index.js. Relative, so page and API share one
// origin (same-origin policy) - works only when the page is served by it.
const SERVICE = "api/data/c4state?api-key=c4game"

// Model: six rows of seven cells ("" empty, "r" red, "b" blue) and the
// colour whose turn it is. Set by newGame() or loadState().
let state

function emptyBoard() {
  return Array(ROWS).fill("").map(() => Array(COLS).fill(""))
}

// Winner ("r" or "b") or undefined. Derived from the board instead of being
// stored, so a loaded game is judged the same way as a played one.
function winner() {
  return ["r", "b"].find(player => connect4Winner(player, state.board))
}

function boardFull() {
  return state.board.every(row => row.every(cell => cell !== ""))
}

function gameOver() {
  return winner() !== undefined || boardFull()
}

// Creates a DOM element with attributes and children (strings become text nodes).
function elt(type, attrs, ...children) {
  const node = document.createElement(type)
  Object.keys(attrs).forEach(key => {
    node.setAttribute(key, attrs[key])
  })
  for (const child of children) {
    if (typeof child != "string") node.appendChild(child)
    else node.appendChild(document.createTextNode(child))
  }
  return node
}

// View: renders the whole board from the model. Every field knows its column,
// so a click only has to read it back.
function showBoard() {
  const board = document.querySelector(".board")
  board.replaceChildren()
  board.classList.toggle("over", gameOver())
  for (const row of state.board) {
    row.forEach((cell, col) => {
      const field = elt("div", { class: "field", "data-col": col })
      if (cell === "r") field.appendChild(elt("div", { class: "red piece" }))
      if (cell === "b") field.appendChild(elt("div", { class: "blue piece" }))
      board.appendChild(field)
    })
  }
}

// View: whose turn it is, or how the game ended.
function showStatus() {
  const status = document.querySelector(".status")
  const won = winner()
  if (won) {
    status.replaceChildren(elt("strong", { class: won }, NAMES[won]), " hat gewonnen!")
  } else if (boardFull()) {
    status.replaceChildren("Unentschieden")
  } else {
    status.replaceChildren(
      "Am Zug: ",
      elt("strong", { class: state.current }, NAMES[state.current])
    )
  }
}

// View: feedback from loading and saving.
function showMessage(text) {
  document.querySelector(".message").textContent = text
}

function render() {
  showBoard()
  showStatus()
}

// Places the current colour in the lowest free cell of the column and passes
// the turn on. A full column and a finished game ignore the click.
function dropPiece(col) {
  if (gameOver()) return
  for (let row = ROWS - 1; row >= 0; row--) {
    if (state.board[row][col] === "") {
      state.board[row][col] = state.current
      state.current = state.current === "r" ? "b" : "r"
      render()
      return
    }
  }
}

function newGame() {
  state = { board: emptyBoard(), current: "r" }
  showMessage("")
  render()
}

// Saves the current state on the server (PUT replaces the stored game).
function saveState() {
  fetch(SERVICE, {
    method: "PUT",
    headers: { "Content-type": "application/json" },
    body: JSON.stringify(state)
  })
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      showMessage("Spiel gespeichert.")
    })
    .catch(err => showMessage(`Speichern fehlgeschlagen (${err.message}).`))
}

// Loads the stored state from the server and redraws the board.
function loadState() {
  fetch(SERVICE)
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      return response.json()
    })
    .then(data => {
      if (!Array.isArray(data.board)) throw new Error("kein Spielstand")
      state = data
      render()
      showMessage("Spiel geladen.")
    })
    .catch(err => showMessage(`Laden fehlgeschlagen (${err.message}).`))
}

// Event delegation: one handler on the board instead of one per field. The
// fields are recreated on every render, the board itself stays. A click on a
// piece bubbles up as well, closest() finds the field around it.
document.querySelector(".board").addEventListener("click", event => {
  const field = event.target.closest(".field")
  if (field) dropPiece(Number(field.dataset.col))
})

document.querySelector(".new-game").addEventListener("click", newGame)
document.querySelector(".load").addEventListener("click", loadState)
document.querySelector(".save").addEventListener("click", saveState)

newGame()
