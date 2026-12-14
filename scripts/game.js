// Connect Four - practical 13: the container component App keeps the game
// state and all event handlers in state hooks. The state is immutable, so
// undo simply goes back through the list of earlier states. Games can be
// saved in the browser or, when the page is served by server/, on the server.

const { useState, useEffect } = React

const ROWS = 6
const COLS = 7
const NAMES = { r: "Rot", b: "Blau" }

// REST service from server/index.js. Relative, so page and API share one
// origin (same-origin policy) - works only when the page is served by it.
const SERVICE = "api/data/c4state?api-key=c4game"

// Key of the saved game in the browser storage.
const STORAGE_KEY = "c4state"


// ---------------------------------------------------------------------------
// Game rules: pure functions on a state { board, current }. The board has six
// rows of seven cells ("" empty, "r" red, "b" blue). Nothing here changes a
// state - every move returns a new one.

function emptyBoard() {
  return Array(ROWS).fill("").map(() => Array(COLS).fill(""))
}

function newState() {
  return { board: emptyBoard(), current: "r" }
}

// Winner ("r" or "b") or undefined. Derived from the board instead of being
// stored, so a loaded game is judged the same way as a played one.
function winner(state) {
  return ["r", "b"].find(player => connect4Winner(player, state.board))
}

function boardFull(state) {
  return state.board.every(row => row.every(cell => cell !== ""))
}

function gameOver(state) {
  return winner(state) !== undefined || boardFull(state)
}

// The state after the current colour drops a piece into the column: it lands
// in the lowest free cell and the turn passes on. Undefined if the move is not
// possible (full column or finished game). Unchanged rows are shared.
function move(state, col) {
  if (gameOver(state)) return undefined
  for (let row = ROWS - 1; row >= 0; row--) {
    if (state.board[row][col] === "") {
      const newRow = setInList(state.board[row], col, state.current)
      const newBoard = setInList(state.board, row, newRow)
      const next = state.current === "r" ? "b" : "r"
      return setInObj(setInObj(state, "board", newBoard), "current", next)
    }
  }
  return undefined
}

// A saved game must have a 6 x 7 board and a valid colour to move.
function isValidState(data) {
  return data !== null && typeof data === "object" &&
    Array.isArray(data.board) && data.board.length === ROWS &&
    data.board.every(row => Array.isArray(row) && row.length === COLS) &&
    (data.current === "r" || data.current === "b")
}


// ---------------------------------------------------------------------------
// Components in SJDON. sjdon() turns the returned array into React elements.
// Only App has state; the others just render what they get.

// One square, with a red or blue piece or empty.
const Field = sjdon(({ type, onClick }) => {
  if (type === "") return ["div", { className: "field", onClick }]
  const colour = type === "r" ? "red" : "blue"
  return ["div", { className: "field", onClick }, ["div", { className: `piece ${colour}` }]]
})

// The board: all rows flattened into one list of 42 fields, row by row. The
// column of a field follows from its position in that list.
const Board = sjdon(({ board, over, onColumn }) => {
  const flatBoard = [].concat(...board)
  const fields = flatBoard.map((type, i) =>
    [Field, { type, onClick: () => onColumn(i % COLS) }])
  return ["div", { className: over ? "board over" : "board" }, ...fields]
})

// Whose turn it is, or how the game ended.
const Status = sjdon(({ state }) => {
  const won = winner(state)
  if (won) return ["p", { className: "status" }, ["strong", { className: won }, NAMES[won]], " hat gewonnen!"]
  if (boardFull(state)) return ["p", { className: "status" }, "Unentschieden"]
  return ["p", { className: "status" }, "Am Zug: ", ["strong", { className: state.current }, NAMES[state.current]]]
})

// Container component: owns the game, the undo history and the handlers.
const App = sjdon(() => {
  // The current state and all earlier ones (latest at the end) in one hook,
  // so a change always updates both together.
  const [game, setGame] = useState(() => ({ state: newState(), stateSeq: [] }))
  const [message, setMessage] = useState("")
  const [serverUp, setServerUp] = useState(false)
  const { state, stateSeq } = game

  // The server buttons stay disabled unless the service answers - opened
  // from disk or on GitHub Pages there is none. Checked once after start.
  useEffect(() => {
    fetch(SERVICE)
      .then(response => response.ok)
      .catch(() => false)
      .then(setServerUp)
  }, [])

  // Every change goes through here: the old state is kept for undo. The
  // update function always works on the latest game, also after a fetch.
  const changeState = makeState =>
    setGame(g => {
      const next = makeState(g.state)
      return next ? { state: next, stateSeq: [...g.stateSeq, g.state] } : g
    })

  const dropPiece = col => changeState(s => move(s, col))

  const undo = () => {
    setGame(g => g.stateSeq.length === 0 ? g
      : { state: g.stateSeq[g.stateSeq.length - 1], stateSeq: g.stateSeq.slice(0, -1) })
    setMessage("")
  }

  // A new game and loading are changes as well - undo brings back the old game.
  const newGame = () => {
    changeState(newState)
    setMessage("")
  }

  const takeLoaded = (data, text) => {
    if (!isValidState(data)) throw new Error("kein gültiger Spielstand")
    changeState(() => ({ board: data.board, current: data.current }))
    setMessage(text)
  }

  // Browser storage: works without a server, also on GitHub Pages.
  const saveLocal = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    setMessage("Spiel im Browser gespeichert.")
  }

  const loadLocal = () => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === null) return setMessage("Im Browser ist kein Spiel gespeichert.")
    try {
      takeLoaded(JSON.parse(saved), "Spiel aus dem Browser geladen.")
    } catch (err) {
      setMessage(`Laden fehlgeschlagen (${err.message}).`)
    }
  }

  // Server: PUT replaces the stored game, GET returns it.
  const saveServer = () => {
    fetch(SERVICE, {
      method: "PUT",
      headers: { "Content-type": "application/json" },
      body: JSON.stringify(state)
    })
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        setMessage("Spiel auf dem Server gespeichert.")
      })
      .catch(err => setMessage(`Speichern fehlgeschlagen (${err.message}).`))
  }

  const loadServer = () => {
    fetch(SERVICE)
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then(data => takeLoaded(data, "Spiel vom Server geladen."))
      .catch(err => setMessage(`Laden fehlgeschlagen (${err.message}).`))
  }

  const serverTitle = serverUp ? "" : "Kein Server erreichbar"

  return (
    ["div", { className: "game" },
      ["div", { className: "controls" },
        [Status, { state }],
        ["div", { className: "buttons" },
          ["button", { className: "new-game", onClick: newGame }, "Neues Spiel"],
          ["button", { className: "undo", onClick: undo, disabled: stateSeq.length === 0 }, "Undo"],
          ["button", { className: "load", onClick: loadLocal }, "Laden"],
          ["button", { className: "save", onClick: saveLocal }, "Speichern"],
          ["button", { className: "server load-server", onClick: loadServer, disabled: !serverUp, title: serverTitle },
            "Laden vom Server"],
          ["button", { className: "server save-server", onClick: saveServer, disabled: !serverUp, title: serverTitle },
            "Speichern auf Server"]]],
      [Board, { board: state.board, over: gameOver(state), onColumn: dropPiece }],
      ["p", { className: "message" }, message]]
  )
})


createRoot(document.querySelector(".app")).render(parseSJDON([App]))
