# Snake EthOS Game

A small browser snake game built with HTML, CSS, and vanilla JavaScript. No build step and no dependencies: open the page and play.

## Features

- Classic 20 x 20 grid snake gameplay on an HTML canvas
- Arrow-key controls on desktop and swipe controls on touch screens
- Pause and restart controls, plus a session best score
- The snake speeds up slightly every five points
- Food never spawns on the snake, and quick direction changes cannot reverse the snake into itself
- Responsive layout that fits mobile screens

## Tech stack

- HTML5 canvas
- CSS3
- Vanilla JavaScript (no frameworks or libraries)

## Run locally

Clone the repository, then serve the folder with any static file server:

```bash
git clone https://github.com/ikipardi/snake-ethos-game.git
cd snake-ethos-game
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser. Opening `index.html` directly also works.

## How to play

- Steer with the arrow keys, or swipe on the board on a touch screen.
- Eat the EthOS logo to grow and score.
- Press Space or the Pause button to pause, and Restart to start over.
- The game ends when the snake hits a wall or itself.

## Project structure

```text
index.html       Page markup and controls
style.css        Layout and styling
script.js        Game logic and rendering
ethos-logo.png   Food sprite
images/          Earlier background artwork, kept for reference
```

## License

MIT. See [LICENSE](LICENSE). The EthOS name and logo belong to their respective owner and are used here as fan/community artwork.
