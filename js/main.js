// Connects the parts: page elements, camera, tracker and drawing.
import { startCamera } from "./camera.js";
import { createTracker } from "./tracker.js";
import { createRenderer } from "./draw.js";
import { createGestureDetector } from "./gestures.js";

const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const stage = document.getElementById("stage");
const startBtn = document.getElementById("startBtn");
const statusText = document.getElementById("status");

const renderer = createRenderer(canvas);
// One detector per hand, so one pinch doesn't affect the other
const detectors = { Left: createGestureDetector(), Right: createGestureDetector() };
const LABELS = { pinch: "Pinch", palm: "Open palm", none: "detected" };
let tracker;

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

function loop() {
  const hands = tracker.detect(video);

  renderer.clear();
  hands.forEach(({ points }) => renderer.hand(points));

  const messages = [];
  for (const [side, detect] of Object.entries(detectors)) {
    const hand = hands.find((h) => h.side === side);
    // Passing undefined resets the detector when that hand leaves
    const gesture = detect(hand?.points, canvas.width, canvas.height);
    if (hand) messages.push(`${side} hand: ${LABELS[gesture]}`);
  }
  statusText.textContent = messages.join(" | ") || "Show your hands to the camera";

  requestAnimationFrame(loop);
}

startBtn.addEventListener("click", start);
init();