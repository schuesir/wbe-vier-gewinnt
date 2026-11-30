// Connect Four - practical 12: board as React components written in SJDON,
// immutable game state with undo, saved in the browser or on the server.

const ROWS = 6
const COLS = 7
const NAMES = { r: "Rot", b: "Blau" }

// REST service from server/index.js. Relative, so page and API share one
// origin (same-origin policy) - works only when the page is served by it.
const SERVICE = "api/data/c4state?api-key=c4game"

// Key of the saved game in the browser storage.
const STORAGE_KEY = "c4state"

// Model: six rows of seven cells ("" empty, "r" red, "b" blue) and the
// colour whose turn it is. Never changed in place - every move creates a new
// state object, so the old states can be kept for undo.
let state

// All earlier states, the latest at the end. Undo takes them back one by one.
let stateSeq = []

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

// Components in SJDON. sjdon() turns the returned array into React elements.

// One square with a red or blue piece, or empty.
const Field = sjdon(({ type }) => {
  if (type === "") return ["div", { className: "field" }]
  const colour = type === "r" ? "red" : "blue"
  return ["div", { className: "field" }, ["div", { className: `piece ${colour}` }]]
})

// The board: all rows flattened into one list of 42 fields, row by row.
const Board = sjdon(({ board, over }) => {
  const flatBoard = [].concat(...board)
  const fields = flatBoard.map(type => [Field, { type }])
  return ["div", { className: over ? "board over" : "board" }, ...fields]
})

const App = sjdon(() => [Board, { board: state.board, over: gameOver() }])

const appRoot = document.querySelector(".app")
const root = createRoot(appRoot)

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

// Redraws the board (React) and the controls from the model.
function update() {
  root.render(React.createElement(App))
  showStatus()
  document.querySelector(".undo").disabled = stateSeq.length === 0
}

// Every change of the state goes through here: the old state is kept for
// undo, then replaced by the new one.
function changeState(newState) {
  stateSeq.push(state)
  state = newState
  update()
}

// Places the current colour in the lowest free cell of the column and passes
// the turn on. A full column and a finished game ignore the click.
function dropPiece(col) {
  if (gameOver()) return
  for (let row = ROWS - 1; row >= 0; row--) {
    if (state.board[row][col] === "") {
      const newRow = setInList(state.board[row], col, state.current)
      const newBoard = setInList(state.board, row, newRow)
      const next = state.current === "r" ? "b" : "r"
      changeState(setInObj(setInObj(state, "board", newBoard), "current", next))
      return
    }
  }
}

// Goes back one step: the last saved state becomes the current one again.
function undo() {
  if (stateSeq.length === 0) return
  state = stateSeq.pop()
  showMessage("")
  update()
}

// A new game is a change of state as well, so undo can bring the old one back.
function newGame() {
  changeState({ board: emptyBoard(), current: "r" })
  showMessage("")
}

// A saved game must have a 6 x 7 board and a valid colour to move.
function isValidState(data) {
  return data !== null && typeof data === "object" &&
    Array.isArray(data.board) && data.board.length === ROWS &&
    data.board.every(row => Array.isArray(row) && row.length === COLS) &&
    (data.current === "r" || data.current === "b")
}

// Takes over a loaded state (undo returns to the game before loading).
function useLoadedState(data, text) {
  if (!isValidState(data)) throw new Error("kein gültiger Spielstand")
  changeState({ board: data.board, current: data.current })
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

// Event delegation: one handler on the container React renders into. The
// fields carry no column, so it follows from the position among the 42
// fields, which are laid out row by row. A click on a piece bubbles up as
// well, closest() finds the field around it.
appRoot.addEventListener("click", event => {
  const field = event.target.closest(".field")
  if (!field) return
  const index = [...field.parentNode.children].indexOf(field)
  dropPiece(index % COLS)
})

document.querySelector(".new-game").addEventListener("click", newGame)
document.querySelector(".undo").addEventListener("click", undo)
document.querySelector(".load").addEventListener("click", loadLocal)
document.querySelector(".save").addEventListener("click", saveLocal)
document.querySelector(".load-server").addEventListener("click", loadServer)
document.querySelector(".save-server").addEventListener("click", saveServer)

// The first game is the starting point - nothing to undo yet.
state = { board: emptyBoard(), current: "r" }
update()
checkServer()
