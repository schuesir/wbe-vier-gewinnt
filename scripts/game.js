// Connect Four - practical 8: the board is generated from a state model.

const ROWS = 6
const COLS = 7

// Model: six rows of seven cells; "" is empty, "r" red, "b" blue.
let state = {
  board: Array(ROWS).fill("").map(() => Array(COLS).fill(""))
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

// View: renders the whole board from the model.
function showBoard() {
  const board = document.querySelector(".board")
  board.replaceChildren()
  for (const row of state.board) {
    for (const cell of row) {
      const field = elt("div", { class: "field" })
      if (cell === "r") field.appendChild(elt("div", { class: "red piece" }))
      if (cell === "b") field.appendChild(elt("div", { class: "blue piece" }))
      board.appendChild(field)
    }
  }
}

// Demo for task 2: every second a random cell is cleared or filled.
function randomMove() {
  const row = Math.floor(Math.random() * ROWS)
  const col = Math.floor(Math.random() * COLS)
  const values = ["", "r", "b"]
  state.board[row][col] = values[Math.floor(Math.random() * values.length)]
  showBoard()
}

showBoard()
setInterval(randomMove, 1000)
