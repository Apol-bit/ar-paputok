# AR Paputok 🎆

A New Year web app where you throw virtual firecrackers with your bare hands.
**Stay safe, use virtual paputok.**

**Live demo:** https://ar-paputok.pages.dev

## Problem
Real firecrackers can cause burns and injuries during New Year celebrations.

## Solution
AR Paputok uses the webcam and hand tracking to give some of the fun without the danger. No app to install and no controller.

| Gesture | Result |
|---|---|
| Pinch | Hold a paputok |
| Flick and open your fingers | Throw it and watch it burst |
| Hold an open palm | Launch a fountain |

## Features
- Tracks two hands
- Colorful fireworks bursts and a palm fountain
- Sound generated in the browser, with a mute button
- Camera video is processed on your device and is not recorded or uploaded

## Screenshots
![Fountain](screenshots/fountain.png)
![Firework burst](screenshots/burst.png)

## Tools
JavaScript (ES modules), HTML, CSS, Canvas, Web Audio, MediaPipe Hand Landmarker, GitHub, Cloudflare Pages

## Project structure
| File | Job |
|---|---|
| `js/main.js` | Connects the parts and runs the loop |
| `js/camera.js` | Starts the webcam |
| `js/tracker.js` | Finds hands |
| `js/gestures.js` | Detects pinch and open palm |
| `js/firecracker.js` | Holding and throwing |
| `js/fireworks.js` | Particle effects |
| `js/sound.js` | Boom and fizz |
| `js/draw.js` | Hand markers |

## Run locally
1. `git clone https://github.com/Apol-bit/ar-paputok.git`
2. Open the folder in VS Code.
3. Open `index.html` with Live Server and allow camera access.

## Limitations
- Fast movement or dim light can make tracking drop.
- Needs internet to load the hand tracking model.