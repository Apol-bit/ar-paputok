// Drawing only: puts things on the canvas.
import {
  HandLandmarker,
  DrawingUtils,
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";

export function createRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  const drawer = new DrawingUtils(ctx);

  return {
    ctx,
    clear() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
    hand(points) {
      drawer.drawConnectors(points, HandLandmarker.HAND_CONNECTIONS, { color: "#ffc145", lineWidth: 3 });
      drawer.drawLandmarks(points, { color: "#d7263d", radius: 4 });
    },
  };
}