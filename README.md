# Rhythm Chef (Game ID: G0360)

A complete 4-level 2D HTML5 Canvas rhythm-cooking game built with HTML5, CSS3, and Vanilla JavaScript + Web Audio API.

## Gameplay Controls

| Key | Action |
| --- | --- |
| `A` | Chop ingredients |
| `S` | Stir ingredients |
| `D` | Fry ingredients |
| `F` | Flip food |
| `Spacebar` | Complete serving action |
| `P` / `Esc` | Pause / Resume |
| `R` | Restart current level |

## Playable Levels

1. **Level 1 — Kitchen Training (Easy · 90 BPM · 5 Steps)**
   - Dish: *Sunny Bistro Pancakes*
   - Beginner-friendly tempo, visual beat guidance, and no hazards or burn timer.
2. **Level 2 — Rush Hour Kitchen (Medium · 112 BPM · 8 Steps)**
   - Dish: *Sizzling Herb Pasta*
   - Adds competing `⚠` hazard cues (do not press!), moving rush-cart obstacles, and an active pan burn countdown.
3. **Level 3 — Musical Master Chef (Hard · 132 BPM · 12 Steps)**
   - Dish: *Truffle Bistro Steak*
   - Syncopated alternating rhythms, hazards, burn timer pressure, and 2× Golden Bonus (`★`) cues.
4. **Level 4 — Ultimate Chef Challenge (Expert · 152 BPM · 15 Steps)**
   - Dish: *Five-Star Grand Tasting*
   - Boss-style finale with dual-burner heat pressure, blazing 152 BPM sequences, and a strict 5-mistake limit.

## Scoring & Progression

- **PERFECT:** `100` base points (`200` on Golden Bonus cues) + `combo × 15`
- **GOOD:** `50` base points + `combo × 5`
- **MISS / Wrong Key / Hazard Hit:** `0` points, resets combo, reduces health
- Best scores, level unlocks, and sound preferences persist automatically via `localStorage`.

## Project Files

- `index.html` — Menu screens, level selector, how-to-play, credits, HUD, and Canvas stage
- `style.css` — Restaurant-themed styling, responsive layout, and overlays
- `game.js` — `StorageManager`, procedural Web Audio `AudioEngine`, 4-level rhythm engine, and 2D Canvas renderer
- `README.md` — Game overview and instructions
