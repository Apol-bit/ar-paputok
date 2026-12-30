// Drawing only: puts things on the canvas.
import {
  HandLandmarker,
  DrawingUtils,
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";

const SHOW_SKELETON = false; // set to true when debugging the tracking

export function createRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  const drawer = new DrawingUtils(ctx);

  return {
    ctx,
    clear() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
    hand(points) {
      if (!SHOW_SKELETON) {
        // Just mark the two fingers used for pinching
        drawer.drawLandmarks([points[4], points[8]], { color: "#ffc145", radius: 5 });
        return;
      }
      drawer.drawConnectors(points, HandLandmarker.HAND_CONNECTIONS, { color: "#ffc145", lineWidth: 3 });
      drawer.drawLandmarks(points, { color: "#d7263d", radius: 4 });
    },
  };
}