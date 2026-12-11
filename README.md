# terminal-snake

A tiny animated terminal Snake simulation. The snake is controlled by an autopilot AI, so you can watch the clanker try to survive.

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
| `↑` or `+` | Increase difficulty |
| `↓` or `-` | Decrease difficulty |
| `P` | Pause / resume |
| `R` | Reset the game |
| `Q` or `Ctrl+C` | Quit |

Difficulty ranges from 1 to 10. Level 1 moves every 500 ms; level 10 moves every 95 ms.

## What it does

- Renders a live board in the terminal.
- Autopilot steers toward food while avoiding walls and its own body.
- Tracks score, length, tick count, and current speed.
- Lets you adjust difficulty while the simulation is running.
