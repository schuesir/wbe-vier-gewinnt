/**
 *  REST service for the Connect Four mini project (practical 10).
 *  Based on the Express service from the practical; additionally serves the
 *  game itself, so page and API share one origin (no CORS needed).
 *
 *  Start: cd server && npm install && npm start
 *  Game:  http://localhost:3000/
 */

const path = require("path")
const express = require("express")
const app = express()

//  The game lives in the repository root (GitHub Pages serves it from there).
//  Only the game files are served, not the server code or node_modules.
const ROOT = path.join(__dirname, "..")

//  Creates an error object with an HTTP status
//
function error(status, msg) {
  const err = new Error(msg)
  err.status = status
  return err
}

//  Random ID, source:
//  https://stackoverflow.com/questions/6860853/generate-random-string-for-div-id#6860916
//
function guidGenerator() {
  const S4 = function () {
    return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1)
  }
  return S4() + S4() + "-" + S4() + "-" + S4() + "-" + S4() + "-" + S4() + S4() + S4()
}

//  Static game files
app.get("/", (req, res) => res.sendFile(path.join(ROOT, "index.html")))
app.get("/index.html", (req, res) => res.sendFile(path.join(ROOT, "index.html")))
app.get("/dokumentation.html", (req, res) => res.sendFile(path.join(ROOT, "dokumentation.html")))
app.use("/scripts", express.static(path.join(ROOT, "scripts")))
app.use("/styles", express.static(path.join(ROOT, "styles")))
app.use("/lib", express.static(path.join(ROOT, "lib")))
app.use("/images", express.static(path.join(ROOT, "images")))

//  Check the API key
//
app.use("/api", function (req, res, next) {
  const key = req.query["api-key"]

  if (!key) {
    return next(error(400, "api key required"))
  }
  if (!~apiKeys.indexOf(key)) {
    return next(error(401, "invalid api key"))
  }
  req.key = key
  next()
})

//  Accept JSON bodies
app.use(express.json())

//  Valid API keys
const apiKeys = ["wbeweb", "c4game"]

//  Empty Connect Four board: six rows of seven empty fields
function emptyBoard() {
  return Array.from({ length: 6 }, () => Array(7).fill(""))
}

//  In-memory database. "c4state" holds the saved game, initially a new game
//  with red to move - the same shape as the state in scripts/game.js.
const data = {
  1234567890: { demodata: "wbe is an inspiring challenge" },
  c4state: { board: emptyBoard(), current: "r" },
}

//  GET
//
app.get("/api/data/:id", function (req, res, next) {
  const id = req.params.id
  const result = data[id]

  if (result) res.send(result)
  else next()
})

//  POST
//
app.post("/api/data", function (req, res, next) {
  let id = guidGenerator()
  data[id] = req.body
  res.send({ id })
})

//  DELETE
//
app.delete("/api/data/:id", function (req, res, next) {
  const id = req.params.id
  delete data[id]
  res.sendStatus(204)
})

//  PUT - only replaces existing entries
//
app.put("/api/data/:id", function (req, res, next) {
  const id = req.params.id
  if (data[id]) {
    data[id] = req.body
    res.send(req.body)
  } else next()
})

//  Error handler (four arguments)
//
app.use(function (err, req, res, next) {
  res.status(err.status || 500)
  res.send({ error: err.message })
})

//  Catch-all: 404 if no middleware answered
//
app.use(function (req, res) {
  res.status(404)
  res.send({ error: "not found" })
})

app.listen(3000)
console.log("Express started on http://localhost:3000")
