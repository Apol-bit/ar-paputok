// Connects the parts: page elements, camera, tracker and drawing.
import { startCamera } from "./camera.js";
import { createTracker } from "./tracker.js";
import { createRenderer } from "./draw.js";
import { createGestureDetector } from "./gestures.js";
import { createFirecrackers } from "./firecracker.js";

const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const stage = document.getElementById("stage");
const startBtn = document.getElementById("startBtn");
const statusText = document.getElementById("status");

const renderer = createRenderer(canvas);
// One detector per hand, so one pinch doesn't affect the other
const detectors = { Left: createGestureDetector(), Right: createGestureDetector() };
const LABELS = { pinch: "Pinch", palm: "Open palm", none: "detected" };
const firecrackers = createFirecrackers();
let tracker;
let lastTime = performance.now();

async function init() {
  try {
    tracker = await createTracker();
    startBtn.disabled = false;
    startBtn.textContent = "Start camera";
  } catch (err) {
    console.error(err);
    startBtn.textContent = "Tracker didn't load";
    statusText.textContent = "Check your internet connection, then refresh the page.";
  }
}

async function start() {
  startBtn.disabled = true;
  try {
    await startCamera(video);
  } catch (err) {
    console.error(err);
    startBtn.disabled = false;
    statusText.textContent = "Camera didn't start. Allow camera access and close other apps using it.";
    return;
  }
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  stage.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
  startBtn.hidden = true;
  loop();
}

// Middle point between the thumb tip (4) and index tip (8), in pixels
function pinchPoint(points) {
  return {
    x: ((points[4].x + points[8].x) / 2) * canvas.width,
    y: ((points[4].y + points[8].y) / 2) * canvas.height,
  };
}

function loop() {
  const now = performance.now();
  const dt = Math.min((now - lastTime) / 1000, 0.05); // seconds since last frame
  lastTime = now;
  const hands = tracker.detect(video);

  renderer.clear();
  hands.forEach(({ points }) => renderer.hand(points));

  const messages = [];
  for (const [side, detect] of Object.entries(detectors)) {
    const hand = hands.find((h) => h.side === side);
    // Passing undefined resets the detector when that hand leaves
    const gesture = detect(hand?.points, canvas.width, canvas.height);
    const pinch = gesture === "pinch" ? pinchPoint(hand.points) : null;
    firecrackers.hold(side, pinch, Boolean(hand), now);
    if (hand) messages.push(`${side} hand: ${LABELS[gesture]}`);
  }
  statusText.textContent = messages.join(" | ") || "Show your hands to the camera";

  firecrackers.update(dt, canvas.width, canvas.height);
  firecrackers.draw(renderer.ctx);

  requestAnimationFrame(loop);
}

startBtn.addEventListener("click", start);
init();