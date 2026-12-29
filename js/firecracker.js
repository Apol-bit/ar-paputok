// Firecrackers only: hold, throw, fly and go boom.
const GRAVITY = 900;   // pixels per second, per second
const THROW_POWER = 1.3;
const FUSE = 0.9;      // seconds from release to boom
const BOOM_TIME = 0.4; // seconds the flash stays
const MEMORY = 150;    // ms of hand movement used to measure the throw
const GRACE = 150;     // ms a hand may vanish before we let go

export function createFirecrackers() {
  const held = {};  // side -> recent positions of that pinch
  let flying = [];
  let booms = [];

  function release(side) {
    const path = held[side];
    delete held[side];
    const first = path[0];
    const last = path[path.length - 1];
    const seconds = (last.t - first.t) / 1000 || 1;
    flying.push({
      x: last.x,
      y: last.y,
      vx: ((last.x - first.x) / seconds) * THROW_POWER,
      vy: ((last.y - first.y) / seconds) * THROW_POWER,
      fuse: FUSE,
    });
  }

  function drawCracker(ctx, x, y) {
    ctx.fillStyle = "#d7263d";
    ctx.fillRect(x - 7, y - 18, 14, 36);
    ctx.fillStyle = "#ffc145";
    ctx.fillRect(x - 7, y - 5, 14, 10);
    ctx.beginPath(); // spark on the fuse
    ctx.arc(x, y - 23, 3 + Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  return {
    // pinch = {x, y} while pinching, or null
    hold(side, pinch, handVisible, now) {
      if (pinch) {
        const path = (held[side] ??= []);
        path.push({ ...pinch, t: now });
        while (now - path[0].t > MEMORY) path.shift();
      } else if (held[side] && (handVisible || now - held[side].at(-1).t > GRACE)) {
        release(side);
      }
    },

    update(dt, width, height) {
      booms.forEach((b) => (b.age += dt));
      booms = booms.filter((b) => b.age < BOOM_TIME);

      flying = flying.filter((f) => {
        f.vy += GRAVITY * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.fuse -= dt;

        const hitEdge = f.x < 0 || f.x > width || f.y > height;
        if (f.fuse > 0 && !hitEdge) return true;

        booms.push({
          x: Math.min(Math.max(f.x, 0), width),
          y: Math.min(Math.max(f.y, 0), height),
          age: 0,
        });
        return false;
      });
    },

    draw(ctx) {
      Object.values(held).forEach((path) => drawCracker(ctx, path.at(-1).x, path.at(-1).y));
      flying.forEach((f) => drawCracker(ctx, f.x, f.y));

      // Simple flash for now; step 5 turns this into fireworks
      booms.forEach((b) => {
        ctx.strokeStyle = `rgba(255, 193, 69, ${1 - b.age / BOOM_TIME})`;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 20 + b.age * 250, 0, Math.PI * 2);
        ctx.stroke();
      });
    },
  };
}