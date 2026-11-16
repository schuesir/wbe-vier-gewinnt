// Win detection for Connect Four - the same function as in the graded
// practical (wbe-09-connect4-winner), here as a plain script without export,
// so index.html also works when opened directly from disk.

// Directions to check from every field: right, down, down-right, down-left.
// The opposite directions are covered because every field is a possible start.
const DIRECTIONS = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
]

// Number of equal fields in a line needed to win.
const LINE = 4

// Returns true if four fields equal to el are adjacent in a row, a column or a
// diagonal. Any other value on the board is ignored. Works for any board size.
function connect4Winner(el, board) {
  // True only for a field inside the board that holds el - so lines stop at
  // the edges and never continue in the next row or column.
  const holds = (row, col) =>
    row >= 0 && row < board.length &&
    col >= 0 && col < board[row].length &&
    board[row][col] === el

  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < board[row].length; col++) {
      for (const [dRow, dCol] of DIRECTIONS) {
        let count = 0
        while (count < LINE && holds(row + count * dRow, col + count * dCol)) {
          count++
        }
        if (count === LINE) return true
      }
    }
  }
  return false
}
