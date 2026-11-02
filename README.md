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
| Spiellogik | zweite Semesterhälfte |
| Dokumentation | offen |

## Aufbau

```
index.html          Spielfeld-Markup
styles/screen.css   Layout des Spielfelds
scripts/game.js     Spiellogik (kommt später)
```

Kein Build, keine Abhängigkeiten: `index.html` direkt im Browser öffnen.

Der Ansatz ist bewusst **HTML + CSS**, wie im Praktikum empfohlen — zumindest bis die
Logik läuft. Ein schöneres GUI mit SVG oder Canvas ist danach möglich.

## Team

> ❓ Zweierteam ist erlaubt, Partner noch offen.

## Abgabe

Gegen Semesterende: **über GitHub Pages veröffentlicht, plus eine kurze Dokumentation.**

> ❓ **Noch zu klären: ob Pages auf `github.zhaw.ch` oder auf `github.com` erwartet wird.**
> Eine ZHAW-interne Seite ist von aussen nicht erreichbar. Deshalb ist noch kein Remote
> gesetzt.
