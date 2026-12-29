// Hand tracking only: loads MediaPipe and returns each hand with its side.
import {
  HandLandmarker,
  FilesetResolver,
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";

const WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

export async function createTracker() {
  const vision = await FilesetResolver.forVisionTasks(WASM_URL);
  const landmarker = await HandLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: MODEL_URL,
      delegate: "GPU", // change to "CPU" if tracking fails on your device
    },
    runningMode: "VIDEO",
    numHands: 2,
  });

  let lastVideoTime = -1;
  let hands = [];

  return {
    // Runs detection only when the camera has a new frame
    detect(video) {
      if (video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        const result = landmarker.detectForVideo(video, performance.now());
        hands = result.landmarks.map((points, i) => ({
          points,
          // Swapped because we give MediaPipe the un-mirrored camera image
          side: result.handednesses[i][0].categoryName === "Left" ? "Right" : "Left",
        }));
      }
      return hands;
    },
  };
}