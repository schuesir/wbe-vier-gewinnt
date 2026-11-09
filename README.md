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
| Spiel-Ende erkennen | offen |
| Dokumentation | offen |

## Aufbau

```
index.html          Spielfeld, Zug-Anzeige und Button
styles/screen.css   Layout des Spielfelds
scripts/game.js     Modell, Darstellung und Klick-Behandlung
```

Ein Klick wird **nicht an jedem Feld** abgefangen, sondern einmal am Spielfeld (Event
Delegation): die Felder werden bei jedem Zug neu erzeugt, das Spielfeld selbst bleibt.
Jedes Feld trägt seine Spalte als `data-col`.

Der Stand der einzelnen Praktika ist als Tag gesichert (`praktikum-08` …).

Kein Build, keine Abhängigkeiten: `index.html` direkt im Browser öffnen.

Der Ansatz ist bewusst **HTML + CSS**, wie im Praktikum empfohlen — zumindest bis die
Logik läuft. Ein schöneres GUI mit SVG oder Canvas ist danach möglich.

## Team

> ❓ Zweierteam ist erlaubt, Partner noch offen.

## Abgabe

Gegen Semesterende: **über GitHub Pages veröffentlicht, plus eine kurze Dokumentation.**

> ❓ **Noch zu klären: ob Pages auf `github.zhaw.ch` oder auf `github.com` erwartet wird.**
> Eine ZHAW-interne Seite ist von aussen nicht erreichbar. Bis dahin liegt das Repo privat
> auf `github.com`, Pages ist noch nicht eingerichtet.
