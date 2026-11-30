# Vier gewinnt

Miniprojekt im Modul **Web-Entwicklung** (IT.WBE, ZHAW, HS 2026). Ein Zweipersonen-Spiel
auf 7 Spalten × 6 Reihen, das im Browser läuft — zuerst als statische Spielfeld-Grafik,
später mit vollständiger Spiellogik.

**Bewertet** als eines von vier Leistungsnachweisen der Semesternote (25 %).

## Stand

| Teil | Stand |
|---|---|
| Spielfeld-Grafik (HTML/CSS) | steht — 7 × 6 Felder als CSS-Grid, Grösse am Viewport |
| Spielfeld dynamisch erzeugen | steht — per DOM-Scripting aus einem Modell (Praktikum 8) |
| Spielen per Klick | steht — Stein fällt ins unterste freie Feld der Spalte, Farben wechseln, Anzeige wer am Zug ist, Button «Neues Spiel» (Praktikum 9) |
| Spielzustand auf dem Server | steht — Buttons «Laden» und «Speichern», `PUT`/`GET` auf einen Express-REST-Service (Praktikum 10) |
| Spiel-Ende erkennen | steht — `connect4Winner` prüft Reihen, Spalten und beide Diagonalen; bei Sieg Hinweis, weitere Klicks blockiert; volles Brett = Unentschieden (Praktikum 10) |
| Spielfeld mit SJDON, Speichern im Browser | steht — Spielfeld über `renderSJDON`; «Laden»/«Speichern» nutzen den LocalStorage, der Server hat eigene Buttons, die ohne erreichbaren Server deaktiviert sind (Praktikum 11, Tag `praktikum-11`) |
| Komponenten mit React | steht — `App`, `Board` und `Field` als React-Komponenten in SJDON (Praktikum 12) |
| Undo | steht — unveränderlicher Zustand mit `setInList`/`setInObj`, frühere Stände in `stateSeq`, Button «Undo» geht Schritt für Schritt zurück (Praktikum 12) |
| Dokumentation | offen |

## Aufbau

```
index.html            Zug-Anzeige, Buttons und der Container für React
styles/screen.css     Layout des Spielfelds
lib/react-demo.js     lokales React-Bundle aus dem Kurs (kein Build-Schritt)
lib/sjdon.js          SJDON-Hilfsfunktionen aus dem Kurs (sjdon, parseSJDON)
scripts/winner.js     connect4Winner(el, board) - Gewinnprüfung
scripts/immutable.js  setInList, setInObj - Änderungen ohne das Original zu verändern
scripts/game.js       Modell, Komponenten, Klick-Behandlung, Undo, Laden/Speichern
server/index.js       Express: liefert das Spiel aus und speichert den Zustand
```

### Komponenten

- `App` übergibt das Brett an `Board`.
- `Board` macht aus den sechs Reihen mit `[].concat(...board)` eine flache Liste von 42
  Feldern (Reihe für Reihe) und erzeugt daraus je ein `Field`.
- `Field` zeichnet ein Quadrat, bei `"r"` oder `"b"` mit einem roten oder blauen Stein darin.

Der Klick wird weiterhin einmal am Container abgefangen (Event Delegation). Die Spalte ergibt
sich aus der Position des Felds unter den 42 Feldern: `index % 7`.

### Unveränderlicher Zustand und Undo

Ein Zug verändert den Zustand nicht an Ort und Stelle, sondern erzeugt mit `setInList` und
`setInObj` einen neuen. Unveränderte Reihen werden dabei nicht kopiert, sondern geteilt.
Vor jeder Änderung kommt der alte Zustand in `stateSeq`; «Undo» holt ihn zurück.

Auch «Neues Spiel» und das Laden sind Änderungen des Zustands — «Undo» bringt danach das
vorherige Spiel zurück.

## Starten

```
cd server
npm install
npm start
```

Dann <http://localhost:3000/> öffnen. Seite und REST-API kommen **vom selben Server**,
damit die Same-Origin-Policy keine Cross-Origin-Anfrage blockiert. Der Zustand liegt unter
`/api/data/c4state?api-key=c4game` und lebt nur im Arbeitsspeicher — nach einem Neustart
des Servers ist er wieder leer.

Ohne Server (Datei direkt geöffnet oder auf GitHub Pages) ist das Spiel voll spielbar und
speichert im Browser (LocalStorage); nur die beiden Server-Buttons sind deaktiviert.

Der Gewinner wird **nicht gespeichert, sondern aus dem Brett abgeleitet** — ein geladenes
Spiel wird so gleich beurteilt wie ein gespieltes.

Ein Klick wird **nicht an jedem Feld** abgefangen, sondern einmal am Container (Event
Delegation): die Felder werden bei jedem Zug neu erzeugt, der Container bleibt.

Der Stand der einzelnen Praktika ist als Tag gesichert (`praktikum-08` …).

Der Ansatz ist bewusst **HTML + CSS**, wie im Praktikum empfohlen — zumindest bis die
Logik läuft. Ein schöneres GUI mit SVG oder Canvas ist danach möglich.

## Team

> ❓ Zweierteam ist erlaubt, Partner noch offen.

## Abgabe

Gegen Semesterende: **über GitHub Pages veröffentlicht, plus eine kurze Dokumentation.**

> ❓ **Noch zu klären: ob Pages auf `github.zhaw.ch` oder auf `github.com` erwartet wird.**
> Eine ZHAW-interne Seite ist von aussen nicht erreichbar. Bis dahin liegt das Repo privat
> auf `github.com`, Pages ist noch nicht eingerichtet.
