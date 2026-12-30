// Connects the parts: page elements, camera, tracker and drawing.
import { startCamera } from "./camera.js";
import { createTracker } from "./tracker.js";
import { createRenderer } from "./draw.js";
import { createGestureDetector } from "./gestures.js";
import { createFirecrackers } from "./firecracker.js";
import { createFireworks } from "./fireworks.js";
import { createSound } from "./sound.js";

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
const fireworks = createFireworks();
const sound = createSound();
const muteBtn = document.getElementById("muteBtn");
const PALM_DELAY = 400; // ms, so opening your hand to throw doesn't start a fountain
const palmSince = {};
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
  sound.unlock();
  try {
    await startCamera(video);
  } catch (err) {
    console.error(err);
    startBtn.disabled = false;
    statusText.textContent = "Camera didn't start. Allow camera access and close other apps using it.";
    return;
  }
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

// Phones may report the camera size late, or change it when rotated
function fitStage() {
  const { videoWidth: width, videoHeight: height } = video;
  if (canvas.width === width && canvas.height === height) return;
  canvas.width = width;
  canvas.height = height;
  stage.style.aspectRatio = `${width} / ${height}`;
}

function loop() {
  // Wait until the camera has a real picture
  if (!video.videoWidth) {
    requestAnimationFrame(loop);
    return;
  }
  fitStage();

  const now = performance.now();
  const dt = Math.min((now - lastTime) / 1000, 0.05); // seconds since last frame
  lastTime = now;
  const hands = tracker.detect(video);

  renderer.clear();
  hands.forEach(({ points }) => renderer.hand(points));

  const messages = [];
  let fountainOn = false;
  for (const [side, detect] of Object.entries(detectors)) {
    const hand = hands.find((h) => h.side === side);
    // Passing undefined resets the detector when that hand leaves
    const gesture = detect(hand?.points, canvas.width, canvas.height);
    const pinch = gesture === "pinch" ? pinchPoint(hand.points) : null;
    firecrackers.hold(side, pinch, Boolean(hand), now);

    if (gesture === "palm") {
      palmSince[side] ??= now;
      if (now - palmSince[side] > PALM_DELAY) {
        fountainOn = true;
        const palm = hand.points[9]; // base of the middle finger
        fireworks.spray(palm.x * canvas.width, palm.y * canvas.height, dt);
      }
    } else {
      delete palmSince[side];
    }

    if (hand) messages.push(`${side} hand: ${LABELS[gesture]}`);
  }
  statusText.textContent = messages.join(" | ") || "Show your hands to the camera";

  const booms = firecrackers.update(dt, canvas.width, canvas.height);
  booms.forEach(({ x, y }) => {
    fireworks.burst(x, y);
    sound.boom();
  });
  sound.fizz(fountainOn);
  fireworks.update(dt);
  firecrackers.draw(renderer.ctx);
  fireworks.draw(renderer.ctx);

  requestAnimationFrame(loop);
}

startBtn.addEventListener("click", start);
muteBtn.addEventListener("click", () => {
  muteBtn.textContent = sound.toggleMute() ? "Sound: off" : "Sound: on";
});
init();