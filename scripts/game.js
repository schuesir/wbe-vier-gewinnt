// Connect Four - practical 9: pieces are placed by clicking a column.

const ROWS = 6
const COLS = 7
const NAMES = { r: "Rot", b: "Blau" }

// Model: six rows of seven cells ("" empty, "r" red, "b" blue) and the
// colour whose turn it is. Set by newGame().
let state

function emptyBoard() {
  return Array(ROWS).fill("").map(() => Array(COLS).fill(""))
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
  for (const row of state.board) {
    row.forEach((cell, col) => {
      const field = elt("div", { class: "field", "data-col": col })
      if (cell === "r") field.appendChild(elt("div", { class: "red piece" }))
      if (cell === "b") field.appendChild(elt("div", { class: "blue piece" }))
      board.appendChild(field)
    })
  }
}

// View: tells whose turn it is.
function showStatus() {
  document.querySelector(".status").replaceChildren(
    "Am Zug: ",
    elt("strong", { class: state.current }, NAMES[state.current])
  )
}

function render() {
  showBoard()
  showStatus()
}

// Places the current colour in the lowest free cell of the column and passes
// the turn on. A full column ignores the click.
function dropPiece(col) {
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
  render()
}

// Event delegation: one handler on the board instead of one per field. The
// fields are recreated on every render, the board itself stays. A click on a
// piece bubbles up as well, closest() finds the field around it.
document.querySelector(".board").addEventListener("click", event => {
  const field = event.target.closest(".field")
  if (field) dropPiece(Number(field.dataset.col))
})

document.querySelector(".new-game").addEventListener("click", newGame)

newGame()
