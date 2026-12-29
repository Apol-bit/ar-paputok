// Gestures only: turns hand landmarks into "pinch", "palm" or "none".
const WRIST = 0, THUMB_TIP = 4, INDEX_TIP = 8, MIDDLE_BASE = 9;
const FINGERS = [[8, 6], [12, 10], [16, 14], [20, 18]]; // [tip, middle joint]

const PINCH_START = 0.3; // fingers this close: pinch begins
const PINCH_END = 0.45;  // fingers this far apart: pinch ends

export function createGestureDetector() {
  let pinching = false;

  return function detect(points, width, height) {
    if (!points) {
      pinching = false;
      return "none";
    }

    // Distance in pixels between two landmarks
    const dist = (a, b) =>
      Math.hypot((points[a].x - points[b].x) * width, (points[a].y - points[b].y) * height);

    // Divide by palm size, so it works near or far from the camera
    const pinchRatio = dist(THUMB_TIP, INDEX_TIP) / dist(WRIST, MIDDLE_BASE);
    pinching = pinchRatio < (pinching ? PINCH_END : PINCH_START);
    if (pinching) return "pinch";

    // A finger is open when its tip is farther from the wrist than its middle joint
    const open = FINGERS.every(([tip, joint]) => dist(tip, WRIST) > dist(joint, WRIST) * 1.1);
    return open ? "palm" : "none";
  };
}