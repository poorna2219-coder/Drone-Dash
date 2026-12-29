# Drone Dash

A futuristic, zero-dependency 2D arcade game built purely with **HTML5 Canvas**, **CSS3**, and **Vanilla JavaScript**. Designed to run directly in **Google Chrome** without any build tools, servers, or external libraries.

## Features

- **5 Unique Levels** with sequential unlocking & `localStorage` persistence:
  1. **Beginner Sky** — Blue skies, floating clouds, sun, and gentle obstacles.
  2. **Mountain Flight** — Snow-capped mountain cliffs, drifting mist, and wind gusts.
  3. **Neon City** — Futuristic skyscrapers, neon lights, glowing roads, and moving traffic.
  4. **Desert Storm** — Sand dunes, cacti, blowing sand, and reduced-visibility dust storms.
  5. **Final Sky Mission** — Floating islands, glowing portals, boss-style challenge, and victory celebration.
- **Animated 2D Drone** with rotating propellers, glowing navigation lights, drop shadow, and hover/tilt physics.
- **Battery & Health System** with low-battery warnings, shield energy rings, battery packs, and mid-level checkpoints.
- **Web Audio API** synthesized background music and sound effects with separate Settings toggles.
- **Responsive Design** supporting desktop keyboard controls and mobile touch D-Pad controls.

## How to Run in Google Chrome

1. Download or clone this repository.
2. Double-click `index.html` (or drag it into a Google Chrome tab).
3. Click **PLAY** and enjoy!

## Controls

- **Fly (4-Way):** `W` `A` `S` `D` or `Arrow Keys` (or on-screen D-Pad on mobile/touch devices)
- **Phase Dash (Special Ability):** `Space` (or `⚡ DASH` button)
- **Pause / Resume:** `P` (or `⏸️` button in the HUD)

## Project Structure

```text
Drone Dash/
├── index.html   # Game layout, homepage, modals, HUD, and canvas
├── style.css    # Futuristic neon styling, animations, and responsive layout
├── script.js    # Game loop, 5-level system, physics, collisions, and Web Audio
└── README.md    # Project documentation
```

## GitHub Pages Deployment

1. Push this folder to a GitHub repository.
2. Go to **Settings → Pages** in your repository.
3. Under **Source**, select the `main` branch and `/ (root)` folder, then click **Save**.
4. Your game will be live at `https://<your-username>.github.io/<repo-name>/`.
