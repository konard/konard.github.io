// Layers of stars over the universe (issue #15), drawn with Canvas 2D. Every
// layer has its own shape, size, colours, glow, twinkling and motion: still,
// drifting in one direction, flying towards the viewer (warp) or turning round
// the centre of the screen. A star is a sprite drawn once per layer and colour
// (with its glow) and then only copied, scaled, turned and stretched, so even
// thousands of stars cost little. The code is loaded only when a layer is on.
import { mountGroup } from '@link-foundation/ui-animation/backgrounds/starfield';

/** A layer as in the settings (src/settings/schema.layers.js); every option can be changed later. */
export const LAYER = {
  on: true,
  count: 300,
  shape: 'dot',
  size: 1.5,
  sizeSpread: 0.5,
  color: '#ffffff',
  hueSpread: 0,
  brightness: 0.9,
  glow: 0,
  glowColor: '#7efcf6',
  twinkle: 1,
  twinkleDepth: 0.5,
  rotation: 0,
  spin: 0,
  motion: 'still',
  direction: 90,
  speed: 0,
  streak: 0,
  blend: 'add',
};

/** Stars of a layer are spread over a 1920 × 1080 screen; other screens get as many per area, at most this many. */
export const MAX_STARS = 6000;
const FULL_HD = 1920 * 1080;
const VARIANTS = 6;

/** A repeatable random sequence, so a layer keeps its stars when its options change. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Number of stars of a layer spread over `area` square CSS pixels. */
export const starsFor = (count, area) => Math.min(MAX_STARS, Math.round((count * area) / FULL_HD));

const hexToHsl = (hex) => {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255 || 0);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
};

/** `hex` with its hue turned by `degrees`, as a CSS colour. */
export const turnHue = (hex, degrees) => {
  const [h, s, l] = hexToHsl(hex);
  return `hsl(${(((h + degrees) % 360) + 360) % 360} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`;
};

const polygon = (ctx, points) => {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
};

const star = (ctx, rays, r, inner) =>
  polygon(
    ctx,
    Array.from({ length: rays * 2 }, (_, i) => {
      const angle = (Math.PI * i) / rays - Math.PI / 2;
      const radius = i % 2 ? r * inner : r;
      return [Math.cos(angle) * radius, Math.sin(angle) * radius];
    }),
  );

/** Draws `shape` of radius `r` round 0, 0 in the current fill and stroke styles. */
export function drawShape(ctx, shape, r) {
  const line = Math.max(1, r / 4);
  const stroke = (width) => {
    ctx.lineWidth = width;
    ctx.stroke();
  };
  switch (shape) {
    case 'soft': {
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      gradient.addColorStop(0, ctx.fillStyle);
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    case 'ring':
      ctx.beginPath();
      ctx.arc(0, 0, r - line / 2, 0, Math.PI * 2);
      stroke(line);
      return;
    case 'square':
      ctx.fillRect(-r * 0.75, -r * 0.75, r * 1.5, r * 1.5);
      return;
    case 'diamond':
      polygon(ctx, [
        [0, -r],
        [r * 0.7, 0],
        [0, r],
        [-r * 0.7, 0],
      ]);
      ctx.fill();
      return;
    case 'cross':
    case 'x': {
      const a = shape === 'x' ? r * Math.SQRT1_2 : r;
      ctx.beginPath();
      if (shape === 'x') {
        ctx.moveTo(-a, -a);
        ctx.lineTo(a, a);
        ctx.moveTo(a, -a);
        ctx.lineTo(-a, a);
      } else {
        ctx.moveTo(-a, 0);
        ctx.lineTo(a, 0);
        ctx.moveTo(0, -a);
        ctx.lineTo(0, a);
      }
      ctx.lineCap = 'round';
      stroke(line);
      return;
    }
    case 'star4':
      star(ctx, 4, r, 0.4);
      ctx.fill();
      return;
    case 'star5':
      star(ctx, 5, r, 0.45);
      ctx.fill();
      return;
    case 'star6':
      star(ctx, 6, r, 0.55);
      ctx.fill();
      return;
    case 'sparkle':
      // Four long thin rays and a small core, like a bright star in a photo.
      star(ctx, 4, r, 0.12);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      return;
    case 'flare': {
      // Diffraction spikes of a telescope: a cross of fading lines round a soft core.
      const colour = ctx.fillStyle;
      [0, Math.PI / 2].forEach((angle) => {
        const gradient = ctx.createLinearGradient(
          -Math.cos(angle) * r,
          -Math.sin(angle) * r,
          Math.cos(angle) * r,
          Math.sin(angle) * r,
        );
        gradient.addColorStop(0, 'transparent');
        gradient.addColorStop(0.5, colour);
        gradient.addColorStop(1, 'transparent');
        ctx.strokeStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(-Math.cos(angle) * r, -Math.sin(angle) * r);
        ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        stroke(Math.max(1, r / 10));
      });
      const core = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.35);
      core.addColorStop(0, colour);
      core.addColorStop(1, 'transparent');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    default:
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
  }
}

/**
 * Sprites of a layer: one per colour variant, each a square canvas with the
 * star of the largest size of the layer in the middle and its glow round it.
 */
function spritesFor(layer, ratio, makeCanvas) {
  const radius = layer.size * (1 + layer.sizeSpread) * ratio;
  const glow = layer.glow * ratio;
  const side = Math.max(2, Math.ceil((radius + glow) * 2 + 2));
  const variants = layer.hueSpread > 0 ? VARIANTS : 1;
  return Array.from({ length: variants }, (_, i) => {
    const sprite = makeCanvas(side);
    const ctx = sprite.getContext('2d');
    if (!ctx) return sprite;
    const turn = variants > 1 ? (i / (variants - 1) - 0.5) * 2 * layer.hueSpread : 0;
    const colour = turn ? turnHue(layer.color, turn) : layer.color;
    ctx.translate(side / 2, side / 2);
    // Twice with the glow and once more without it, so the glow is strong and the star stays crisp.
    for (let pass = 0; pass < (glow ? 3 : 1); pass++) {
      ctx.save();
      ctx.fillStyle = colour;
      ctx.strokeStyle = colour;
      ctx.shadowColor = pass < 2 && glow ? layer.glowColor : 'transparent';
      ctx.shadowBlur = pass < 2 ? glow : 0;
      drawShape(ctx, layer.shape, radius);
      ctx.restore();
    }
    return sprite;
  });
}

/** Stars of a layer as numbers from 0 to 1: position, depth, size, colour variant, phase and spin. */
function starsOf(index, count) {
  const random = seeded(1013 * (index + 1));
  return Array.from({ length: count }, () => ({
    x: random(),
    y: random(),
    z: random(),
    size: random(),
    variant: random(),
    phase: random() * Math.PI * 2,
    spin: random(),
  }));
}

const defaultCanvas = (side) => {
  const canvas = document.createElement('canvas');
  canvas.width = side;
  canvas.height = side;
  return canvas;
};

// The host supplies the seeded artwork and its perspective projection.
// The framework owns the shared clock, canvas, blending and sprite drawing.
function project(layer, s, { width, height, time, dt: seconds }) {
  const side = layer.sprites[0].width;
  const largest = 1 + layer.sizeSpread;
  const angle = (layer.direction * Math.PI) / 180;
  const cx = width / 2;
  const cy = height / 2;
  const diagonal = Math.hypot(width, height);
  const turn = layer.motion === 'orbit' ? (time * layer.speed) / 900 : 0;
  // Bigger stars are nearer, so they move faster (parallax).
  const near = 0.4 + 0.6 * s.size;
  let x;
  let y;
  let scale = (1 - layer.sizeSpread * (1 - s.size)) / largest;
  let heading = angle;
  let stretch = 0;
  let fade = 1;
  if (layer.motion === 'drift') {
    if (seconds) {
      s.x = (((s.x + (Math.cos(angle) * layer.speed * near * seconds) / width) % 1) + 1) % 1;
      s.y = (((s.y + (Math.sin(angle) * layer.speed * near * seconds) / height) % 1) + 1) % 1;
    }
    x = s.x * width;
    y = s.y * height;
    stretch = layer.streak * near * Math.min(1, layer.speed / 60);
  } else if (layer.motion === 'warp') {
    // Stars fly out of the centre: the depth goes from 1 (far) to 0 (here).
    if (seconds) s.z -= (layer.speed / 400) * seconds;
    if (s.z <= 0.02) Object.assign(s, { z: 1, x: Math.random(), y: Math.random() });
    const depth = Math.max(0.02, s.z);
    x = cx + ((s.x - 0.5) * width) / depth / 4;
    y = cy + ((s.y - 0.5) * height) / depth / 4;
    if (x < -side || x > width + side || y < -side || y > height + side) {
      if (seconds) Object.assign(s, { z: 1, x: Math.random(), y: Math.random() });
      return { opacity: 0 };
    }
    scale *= Math.min(2, 0.15 / depth);
    heading = Math.atan2(y - cy, x - cx);
    stretch = layer.streak * (1 - depth) * Math.min(1, layer.speed / 60);
    fade = Math.min(1, (1 - s.z) * 4);
  } else if (layer.motion === 'orbit') {
    x = cx + (s.x - 0.5) * diagonal;
    y = cy + (s.y - 0.5) * diagonal;
    if (turn) {
      const [dx, dy] = [x - cx, y - cy];
      x = cx + dx * Math.cos(turn) - dy * Math.sin(turn);
      y = cy + dx * Math.sin(turn) + dy * Math.cos(turn);
      heading = Math.atan2(y - cy, x - cx) + Math.PI / 2;
      stretch = layer.streak * Math.min(1, layer.speed / 60) * (Math.hypot(dx, dy) / diagonal);
    }
  } else {
    x = s.x * width;
    y = s.y * height;
  }
  if (x < -side || x > width + side || y < -side || y > height + side) return { opacity: 0 };
  const twinkle = layer.twinkleDepth * (0.5 + 0.5 * Math.sin(time * layer.twinkle * 2 + s.phase));

  return {
    x: x / width,
    y: y / height,
    scale,
    stretch,
    sprite: Math.floor(s.variant * layer.sprites.length),
    rotation: stretch ? (heading * 180) / Math.PI : layer.rotation + layer.spin * time * (0.5 + s.spin),
    opacity: layer.brightness * (1 - twinkle) * fade,
  };
}

function starLayer(index, makeCanvas, ctx) {
  const layer = { stars: [], sprites: [] };
  const layout = ({ width, height }) => {
    const area = layer.motion === 'orbit' ? width ** 2 + height ** 2 : width * height;
    const count = layer.on ? starsFor(layer.count, area) : 0;
    if (layer.stars.length !== count) layer.stars = starsOf(index, count);
    return layer.stars.map((star) => ({ x: star.x, y: star.y, star }));
  };
  const createSprites = ({ dpr }) => {
    layer.sprites = layer.on ? spritesFor(layer, dpr, makeCanvas) : [];
    // A streak has its own length and centre at each depth. Leave the
    // compositor's sprite list empty for this custom pass only.
    if (layer.streak) return [];
    return layer.sprites.map((image) => ({ image, size: image.width / dpr }));
  };
  function transform({ star }, frame) {
    const p = project(layer, star, frame);
    if (!layer.streak || !p.opacity) return p;
    const image = layer.sprites[p.sprite];
    const height = (image.width * p.scale) / frame.dpr;
    const width = height * (1 + p.stretch);
    ctx.save();
    ctx.globalAlpha = p.opacity;
    ctx.translate(p.x * frame.width, p.y * frame.height);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.drawImage(image, -width / 2, -height / 2, width, height);
    ctx.restore();
    return p;
  }
  function options(next) {
    const relayout = !layer.layout || layer.on !== next.on || layer.motion !== next.motion;
    const toggle = !layer.createSprites || layer.on !== next.on || Boolean(layer.streak) !== Boolean(next.streak);
    Object.assign(layer, LAYER, next);
    // Keep sprite creation stable so brightness and speed edits reuse sprites.
    // Refresh the transform even for edits to host-only motion parameters.
    if (relayout) layer.layout = (area) => layout(area);
    if (toggle) layer.createSprites = (area) => createSprites(area);
    return {
      ...layer,
      motion: 'still',
      transform: (point, frame) => transform(point, frame),
      spin: 0,
      streak: 0,
    };
  }
  return { layer, options };
}

export function startStars(canvas, { layers = [], animate = true, fps = 30, makeCanvas = defaultCanvas } = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return Object.assign(() => {}, { update: () => {} });
  const rows = layers.map((_, i) => starLayer(i, makeCanvas, ctx));
  const group = mountGroup(
    canvas,
    rows.map((row, i) => row.options(layers[i])),
    {
      fps,
      animate,
      // Cosmos already resolves the user's explicit override of reduced motion.
      reducedMotion: false,
    },
  );
  const stop = () => group.dispose();
  stop.animate = group.animate;
  stop.update = (next) => {
    if (next.fps !== undefined) group.update({ fps: next.fps });
    next.layers?.forEach((values, i) => {
      const row = rows[i];
      if (Object.keys(LAYER).some((key) => row.layer[key] !== values[key])) group.updateLayer(i, row.options(values));
    });
  };
  stop.layers = () => rows.map(({ layer }) => ({ ...layer }));
  return stop;
}
