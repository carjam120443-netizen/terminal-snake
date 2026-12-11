# terminal-snake

A two-player-style terminal Snake game: **you control the human snake**, and an AI opponent called the clanker competes for food.

## Requirements

- Node.js 18 or newer
- An interactive terminal (PowerShell, Windows Terminal, macOS Terminal, or a Linux terminal)

## Run

Clone the repository, enter its folder, and run:

```powershell
node snake.js
```

## Controls

| Key | Action |
| --- | --- |
| Arrow keys or `WASD` | Move your snake |
| `↑` or `+` | Increase game speed |
| `↓` or `-` | Decrease game speed |
| `P` | Pause / resume |
| `R` | Reset / rematch |
| `Q` or `Ctrl+C` | Quit |

Difficulty ranges from 1 to 10. Level 1 moves every 500 ms; level 10 moves every 95 ms.

## Symbols

- `@` / `o` — your snake (head / body)
- `C` / `c` — clanker AI (head / body)
- `●` — food

## Gameplay

- You steer your snake with the arrow keys or WASD.
- The clanker uses a simple food-seeking AI and avoids walls and both snakes.
- Both snakes compete for the same food; each food pickup earns a point.
- If your snake hits a wall or either snake, the match ends. If the clanker gets trapped, it reboots and the match continues.
- The live scoreboard tracks both scores, lengths, speed, and clanker reboots.
