// Connect Four - practical 11: board rendered with renderSJDON, game state
// saved in the browser (localStorage) or on the server.

const ROWS = 6
const COLS = 7
const NAMES = { r: "Rot", b: "Blau" }

// REST service from server/index.js. Relative, so page and API share one
// origin (same-origin policy) - works only when the page is served by it.
const SERVICE = "api/data/c4state?api-key=c4game"

// Key of the saved game in the browser storage.
const STORAGE_KEY = "c4state"

// Model: six rows of seven cells ("" empty, "r" red, "b" blue) and the
// colour whose turn it is. Set by newGame() or one of the load functions.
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

// SJDON for one field: the square, with a piece inside unless it is empty.
// Every field knows its column, so a click only has to read it back.
function fieldSJDON(cell, col) {
  const field = ["div", { class: "field", "data-col": col }]
  if (cell === "r") field.push(["div", { class: "piece red" }])
  if (cell === "b") field.push(["div", { class: "piece blue" }])
  return field
}

// View: renders the whole board from the model with renderSJDON.
function showBoard() {
  const board = document.querySelector(".board")
  board.replaceChildren()
  board.classList.toggle("over", gameOver())
  for (const row of state.board) {
    row.forEach((cell, col) => renderSJDON(fieldSJDON(cell, col), board))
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

// A saved game must have a 6 x 7 board and a valid colour to move.
function isValidState(data) {
  return data !== null && typeof data === "object" &&
    Array.isArray(data.board) && data.board.length === ROWS &&
    data.board.every(row => Array.isArray(row) && row.length === COLS) &&
    (data.current === "r" || data.current === "b")
}

// Takes over a loaded state and redraws the board.
function useLoadedState(data, text) {
  if (!isValidState(data)) throw new Error("kein gültiger Spielstand")
  state = data
  render()
  showMessage(text)
}

// Browser storage: works without a server, also on GitHub Pages.
function saveLocal() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  showMessage("Spiel im Browser gespeichert.")
}

function loadLocal() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === null) {
    showMessage("Im Browser ist kein Spiel gespeichert.")
    return
  }
  try {
    useLoadedState(JSON.parse(saved), "Spiel aus dem Browser geladen.")
  } catch (err) {
    showMessage(`Laden fehlgeschlagen (${err.message}).`)
  }
}

// Server: saves the current state (PUT replaces the stored game).
function saveServer() {
  fetch(SERVICE, {
    method: "PUT",
    headers: { "Content-type": "application/json" },
    body: JSON.stringify(state)
  })
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      showMessage("Spiel auf dem Server gespeichert.")
    })
    .catch(err => showMessage(`Speichern fehlgeschlagen (${err.message}).`))
}

function loadServer() {
  fetch(SERVICE)
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      return response.json()
    })
    .then(data => useLoadedState(data, "Spiel vom Server geladen."))
    .catch(err => showMessage(`Laden fehlgeschlagen (${err.message}).`))
}

// The server buttons stay disabled unless the service answers - opened from
// disk or on GitHub Pages there is none.
function checkServer() {
  fetch(SERVICE)
    .then(response => response.ok)
    .catch(() => false)
    .then(available => {
      for (const button of document.querySelectorAll(".server")) {
        button.disabled = !available
        button.title = available ? "" : "Kein Server erreichbar"
      }
    })
}

// Event delegation: one handler on the board instead of one per field. The
// fields are recreated on every render, the board itself stays. A click on a
// piece bubbles up as well, closest() finds the field around it.
document.querySelector(".board").addEventListener("click", event => {
  const field = event.target.closest(".field")
  if (field) dropPiece(Number(field.dataset.col))
})

document.querySelector(".new-game").addEventListener("click", newGame)
document.querySelector(".load").addEventListener("click", loadLocal)
document.querySelector(".save").addEventListener("click", saveLocal)
document.querySelector(".load-server").addEventListener("click", loadServer)
document.querySelector(".save-server").addEventListener("click", saveServer)

newGame()
checkServer()
