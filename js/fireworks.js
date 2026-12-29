// Particles only: the burst and the fountain.
const COLORS = ["#ffc145", "#ff4d6d", "#4cc9f0", "#80ed99", "#ffffff"];
const MAX_PARTICLES = 700; // keeps phones from lagging

export function createFireworks() {
  let particles = [];

  const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];

  function add(x, y, angle, speed, life, color, gravity) {
    if (particles.length >= MAX_PARTICLES) return;
    particles.push({
      x, y, color, gravity, life,
      maxLife: life,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
    });
  }

  return {
    // One explosion in all directions
    burst(x, y) {
      const color = pick();
      for (let i = 0; i < 90; i++) {
        const angle = Math.random() * Math.PI * 2;
        add(x, y, angle, 60 + Math.random() * 260, 0.6 + Math.random() * 0.7, i % 4 ? color : "#ffffff", 200);
      }
    },

    // Call every frame while the palm is open
    spray(x, y, dt) {
      const count = Math.floor(160 * dt + Math.random());
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.7; // mostly upward
        add(x, y, angle, 220 + Math.random() * 180, 0.7 + Math.random() * 0.5, pick(), 500);
      }
    },

    update(dt) {
      particles = particles.filter((p) => {
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        return p.life > 0;
      });
    },

    draw(ctx) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter"; // overlapping sparks glow
      for (const p of particles) {
        ctx.globalAlpha = Math.max(p.life / p.maxLife, 0);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
      }
      ctx.restore();
    },
  };
}