import { createElement, useEffect, useRef } from 'react';

/**
 * ORIGINAL, dependency-free ASCII Christmas tree for React.
 *
 * Drop this file next to GlyphArtwork.tsx. Only React is required.
 * Snow, ornaments, branches, gift boxes, and star are drawn as text.
 * The background is transparent so it inherits your website's dark theme.
 */
export interface ChristmasTreeProps {
  paused?: boolean;
  snow?: boolean;
  /** Radians per second; .20 is about one turn every 31 seconds. */
  rotationSpeed?: number;
  quality?: 'auto' | 'low' | 'high';
  className?: string;
}

type V3 = [number, number, number];
type Point = {
  x: number; y: number; z: number;
  nx: number; ny: number; nz: number;
  material: number; shade: number; variation: number; type: number;
};

const TAU = Math.PI * 2;
const FLOOR = -1.68;
const BASE = -1.30;
const TIP = 1.95;
const NEEDLE = 0, SNOW_CAP = 1, ORNAMENT = 2, LIGHT = 3,
      RIBBON = 4, GIFT = 5, STAR = 6, GROUND = 7, TRUNK = 8;
// Cool pine greens, silver snow, warm gold, cranberry red, wrapped gifts.
const PALETTE: V3[] = [
  [43, 112, 78], [74, 172, 108], [139, 219, 157], [190, 216, 209],
  [241, 87, 100], [235, 180, 88], [255, 235, 174], [116, 83, 54],
  [152, 122, 193], [79, 156, 183], [218, 218, 197], [127, 66, 95],
  [103, 137, 145],
];
const GLYPHS = ' .,:;+-=x*oO&%#@';
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const fract = (x: number) => x - Math.floor(x);

function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function makeTree(detail: number): Point[] {
  const random = seeded(25122026);
  const between = (a: number, b: number) => a + (b - a) * random();
  const pts: Point[] = [];
  function add(
    x: number, y: number, z: number, normal: V3,
    material: number, shade: number, type: number,
  ) {
    const n = Math.hypot(...normal) || 1;
    pts.push({
      x, y, z, nx: normal[0] / n, ny: normal[1] / n, nz: normal[2] / n,
      material, shade, type, variation: random(),
    });
  }
  const radiusAt = (y: number) => {
    const h = clamp((y - BASE) / (TIP - BASE));
    return 0.035 + 1.43 * Math.pow(1 - h, 1.06);
  };

  // Layered boughs: each branching level is slightly staggered in azimuth.
  // Branches droop at their ends, with finer upward-growing needle sprays.
  const layers = 22;
  for (let layer = 0; layer < layers; layer++) {
    const f = layer / (layers - 1);
    const y = BASE + (TIP - BASE - .07) * f;
    const radius = radiusAt(y);
    const branches = Math.max(7, Math.round(20 - 11 * f));
    for (let branch = 0; branch < branches; branch++) {
      const a = branch * TAU / branches + layer * 2.39996 + between(-.10, .10);
      const dx = Math.cos(a), dz = Math.sin(a);
      const length = radius * between(.87, 1.12);
      const n = Math.max(40, Math.round((130 + 270 * length) * detail));
      const bend = between(-.105, .105) * length;
      const sag = between(.10, .19);
      const dusted = random() < .65;
      for (let i = 0; i < n; i++) {
        const t = .13 + .87 * Math.pow(random(), .67);
        const reach = length * t;
        // Narrow feathered shoots radiate from each branch, not a cone shell.
        const fan = Math.pow(Math.sin(Math.PI * t), .85);
        const side = (random() - random()) * length * .34 * fan;
        const twist = bend * t * t + side;
        const x = dx * reach - dz * twist, z = dz * reach + dx * twist;
        const yOffset = length * (.14 * t - sag * t * t) +
          between(-.055, .08) * (1.20 - .40 * t) + Math.abs(side) * .50;
        const material = t > .70 && random() < .65 ? 2 : random() < .65 ? 1 : 0;
        const shade = .48 + .55 * t + between(-.08, .16);
        add(x, y + yOffset, z, [dx + side, .66, dz - side], material, shade, NEEDLE);
        if (dusted && t > .48 && random() < .14) {
          add(x, y + yOffset + .033, z, [dx * .25, 1, dz * .25],
            3, between(.52, .94), SNOW_CAP);
        }
      }
    }
  }

  // Bark and narrow visible trunk.
  for (let i = 0; i < Math.round(2200 * detail); i++) {
    const a = random() * TAU, h = between(FLOOR, TIP);
    const r = .075 * (1 - .6 * clamp((h - FLOOR) / (TIP - FLOOR)));
    add(r * Math.cos(a), h, r * Math.sin(a), [Math.cos(a), 0, Math.sin(a)],
      7, between(.6, 1.1), TRUNK);
  }

  // Colored spherical ornaments, mounted just beyond the green silhouette.
  const ornamentCount = 35;
  for (let k = 0; k < ornamentCount; k++) {
    const t = (k + .5) / ornamentCount;
    const y = BASE + .16 + t * (TIP - BASE - .65);
    const a = k * 2.399963 + between(-.16, .16);
    const r = radiusAt(y) * between(.95, 1.08);
    const cx = r * Math.cos(a), cz = r * Math.sin(a);
    const size = between(.075, .112) * (1 - .25 * t);
    const material = k % 5 === 0 ? 10 : k % 3 === 0 ? 5 : 4;
    const ballSamples = Math.max(140, Math.round(460 * detail));
    for (let p = 0; p < ballSamples; p++) {
      const ny = 1 - 2 * (p + .5) / ballSamples;
      const theta = p * 2.399963;
      const ring = Math.sqrt(1 - ny * ny);
      const nx = ring * Math.cos(theta), nz = ring * Math.sin(theta);
      add(cx + size * nx, y + size * ny, cz + size * nz,
        [nx, ny, nz], material, 1.12, ORNAMENT);
    }
    for (let j = 0; j < 30; j++) {
      const a = random() * TAU;
      add(cx + .021 * Math.cos(a), y + size + between(0, .04),
        cz + .021 * Math.sin(a), [Math.cos(a), .4, Math.sin(a)], 5, .95, RIBBON);
    }
  }

  // Fine golden garland, winding around the tree.
  for (let i = 0; i < Math.round(2300 * detail); i++) {
    const t = i / Math.round(2300 * detail);
    const y = BASE + .08 + t * (TIP - BASE - .27);
    const a = .6 + t * TAU * 4.2;
    const r = radiusAt(y) * 1.08;
    add(r * Math.cos(a) + between(-.015, .015),
      y - .075 * Math.sin(a * 2) ** 2,
      r * Math.sin(a) + between(-.015, .015), [Math.cos(a), .7, Math.sin(a)],
      5, between(.95, 1.35), RIBBON);
  }

  // Separate warm fairy lights, with independent twinkle phases.
  for (let i = 0; i < 145; i++) {
    const t = (i + .5) / 145;
    const y = BASE + .08 + t * (TIP - BASE - .32);
    const a = i * 2.399963 + .35;
    const r = radiusAt(y) * between(.97, 1.10);
    add(r * Math.cos(a), y, r * Math.sin(a), [Math.cos(a), .4, Math.sin(a)],
      6, 1.35, LIGHT);
  }

  // A filled five-pointed gold star, kept face-on during rotation.
  const starY = TIP + .18;
  const star = Array.from({ length: 10 }, (_, i) => {
    const a = Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 === 0 ? .255 : .103;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  for (let edge = 0; edge < 10; edge++) {
    for (let i = 0; i < Math.round(135 * detail); i++) {
      let u = random(), v = random();
      if (u + v > 1) { u = 1 - u; v = 1 - v; }
      const x = star[edge][0] * u + star[(edge + 1) % 10][0] * v;
      const y = star[edge][1] * u + star[(edge + 1) % 10][1] * v;
      add(x, starY + y, .05 * (1 - Math.hypot(x, y) / .255),
        [x * 2, y * 2, 1], 6, 1.25, STAR);
    }
  }

  // Gift boxes: six solid-looking text-covered surfaces, cross ribbons and bows.
  function gift(
    cx: number, cz: number, w: number, h: number, d: number,
    angle: number, material: number, ribbon: number,
  ) {
    const c = Math.cos(angle), s = Math.sin(angle);
    function put(x: number, y: number, z: number, normal: V3,
      color: number, isRibbon = false) {
      add(cx + x * c - z * s, FLOOR + y + .012, cz + x * s + z * c,
        [normal[0] * c - normal[2] * s, normal[1], normal[0] * s + normal[2] * c],
        color, between(.86, 1.12), isRibbon ? RIBBON : GIFT);
    }
    const step = detail < .75 ? .019 : .014;
    for (let x = -w / 2; x <= w / 2 + .001; x += step) {
      for (let z = -d / 2; z <= d / 2 + .001; z += step) {
        const stripe = Math.abs(x) < w * .12 || Math.abs(z) < d * .12;
        put(x, h, z, [0, 1, 0], stripe ? ribbon : material, stripe);
      }
      for (let y = 0; y <= h + .001; y += step) for (const side of [-1, 1]) {
        const stripe = Math.abs(x) < w * .12;
        put(x, y, side * d / 2, [0, 0, side], stripe ? ribbon : material, stripe);
      }
    }
    for (let z = -d / 2; z <= d / 2 + .001; z += step) {
      for (let y = 0; y <= h + .001; y += step) for (const side of [-1, 1]) {
        const stripe = Math.abs(z) < d * .12;
        put(side * w / 2, y, z, [side, 0, 0], stripe ? ribbon : material, stripe);
      }
    }
    // Two raised ribbon loops and a small knot.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 100; i++) {
        const a = i / 100 * TAU;
        const x = side * (w * .16 + Math.cos(a) * w * .16);
        const y = h + .035 + .064 * (1 + Math.sin(a));
        for (const z of [-.02, .02]) put(x, y, z, [0, 1, 0], ribbon, true);
      }
    }
    for (let i = 0; i < 50; i++) {
      put(between(-.035, .035), h + between(.02, .065),
        between(-.025, .025), [0, 1, 0], ribbon, true);
    }
  }
  gift(-1.22, .84, .51, .36, .45, -.20, 4, 5);
  gift(-.59, 1.24, .37, .24, .36, .17, 11, 10);
  gift(.18, 1.36, .55, .35, .44, -.11, 9, 6);
  gift(1.08, .93, .48, .46, .43, .31, 4, 6);
  gift(1.26, -.34, .39, .28, .39, -.32, 10, 4);
  gift(-.48, -1.22, .51, .31, .40, .26, 8, 5);
  gift(-1.21, -.52, .32, .25, .34, .05, 9, 10);

  // Static, gently fading snowy patch beneath the rotating gifts.
  for (let i = 0; i < Math.round(4700 * detail); i++) {
    const a = random() * TAU, r = Math.sqrt(random()) * 2.22;
    const opacity = Math.pow(1 - r / 2.22, .72);
    if (random() > .22 + .55 * opacity) continue;
    add(r * Math.cos(a), FLOOR - .012, r * Math.sin(a), [0, 1, 0],
      12, opacity * between(.34, .75), GROUND);
  }
  return pts;
}

function makeSnow() {
  const rng = seeded(712);
  return Array.from({ length: 175 }, () => ({
    x: rng(), y: rng(), speed: .035 + rng() * .085,
    phase: rng() * TAU, brightness: .18 + rng() * .60, size: rng(),
  }));
}

type View = {
  width: number; height: number; cellW: number; cellH: number;
  cols: number; rows: number; fontSize: number; scale: number;
  depth: Float32Array; glyph: Uint8Array; color: Uint16Array;
};

const SHADES = 26;
const colors = PALETTE.flatMap(rgb => Array.from({ length: SHADES }, (_, i) => {
  const intensity = .12 + 1.43 * i / (SHADES - 1);
  return 'rgb(' + rgb.map(v => Math.round(clamp(v * intensity, 0, 255))).join(',') + ')';
}));

function makeView(ctx: CanvasRenderingContext2D, w: number, h: number, quality: string): View {
  const fontSize = quality === 'low' ? 8 : quality === 'high' ? 5.5 :
    clamp(Math.min(w, h) / 85, 5.8, 7.6);
  ctx.font = '600 ' + fontSize + 'px ui-monospace, Menlo, Consolas, monospace';
  const cellW = Math.max(2, ctx.measureText('M').width);
  const cellH = fontSize * .94;
  const cols = Math.ceil(w / cellW), rows = Math.ceil(h / cellH);
  return {
    width: w, height: h, cellW, cellH, cols, rows, fontSize,
    scale: Math.min(w / 4.55, h / 4.85),
    depth: new Float32Array(cols * rows),
    glyph: new Uint8Array(cols * rows), color: new Uint16Array(cols * rows),
  };
}

function draw(
  ctx: CanvasRenderingContext2D, view: View, pts: Point[],
  flakes: ReturnType<typeof makeSnow>, time: number, angle: number, snow: boolean,
) {
  const { width: w, height: h, cellW, cellH, cols, rows, scale, depth, glyph, color, fontSize } = view;
  ctx.clearRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // These flakes are drawn before the tree, so snow is in the background.
  if (snow) {
    for (const f of flakes) {
      const x = fract(f.x + .035 * Math.sin(time * .47 + f.phase)) * w;
      const y = fract(f.y + time * f.speed) * h;
      const pulse = .70 + .30 * Math.sin(time * .95 + f.phase);
      ctx.fillStyle = 'rgba(193,218,225,' + (f.brightness * pulse * .66).toFixed(3) + ')';
      ctx.font = (f.size > .92 ? 9 : f.size > .60 ? 7 : 5) + 'px monospace';
      ctx.fillText(f.size > .92 ? '*' : f.size > .60 ? ':' : '.', x, y);
    }
  }

  depth.fill(-Infinity);
  glyph.fill(0);
  const c = Math.cos(angle), s = Math.sin(angle);
  const tilt = .11, ct = Math.cos(tilt), st = Math.sin(tilt);
  const distance = 8.6;
  const lightX = -.38, lightY = .69, lightZ = .61;
  for (const p of pts) {
    const fixed = p.type === STAR || p.type === GROUND;
    const x = fixed ? p.x : c * p.x - s * p.z;
    const z = fixed ? p.z : s * p.x + c * p.z;
    const y = p.y - .24;
    const yy = y * ct + z * st;
    const zz = z * ct - y * st;
    const perspective = distance / (distance - zz);
    const sx = w / 2 + x * scale * perspective;
    const sy = h / 2 - yy * scale * perspective;
    const col = Math.floor(sx / cellW), row = Math.floor(sy / cellH);
    if (col < 0 || row < 0 || col >= cols || row >= rows) continue;
    const cell = row * cols + col;
    if (zz <= depth[cell]) continue;
    const nx = fixed ? p.nx : c * p.nx - s * p.nz;
    const nz = fixed ? p.nz : s * p.nx + c * p.nz;
    const diffuse = Math.max(0, nx * lightX + p.ny * lightY + nz * lightZ);
    let intensity = (.55 + .66 * diffuse) * p.shade;
    let g = 3 + Math.floor(clamp(intensity * .78 + p.variation * .13) * 11);
    if (p.type === ORNAMENT) {
      intensity += .60 * Math.pow(Math.max(0, -.22 * nx + .41 * p.ny + .88 * nz), 24);
      g = 7 + Math.floor(clamp(intensity * .66) * 8);
    } else if (p.type === NEEDLE) {
      g = 2 + Math.floor(clamp(intensity * .72 + p.variation * .17) * 12);
    } else if (p.type === SNOW_CAP) {
      g = 2 + Math.floor(p.variation * 5);
      intensity *= .95;
    } else if (p.type === LIGHT) {
      intensity = 1.1 + .35 * Math.sin(time * 2.4 + p.variation * TAU);
      g = 9;
    } else if (p.type === STAR) {
      g = 9 + Math.floor(p.variation * 6);
      intensity = 1.38 + .12 * Math.sin(time * 1.5);
    } else if (p.type === RIBBON) {
      intensity *= 1.17;
      g = 6 + Math.floor(p.variation * 8);
    } else if (p.type === GROUND) {
      g = p.variation < .8 ? 1 : 2;
      intensity *= .78;
    }
    depth[cell] = zz;
    glyph[cell] = Math.min(GLYPHS.length - 1, g);
    color[cell] = p.material * SHADES +
      Math.round(clamp((intensity - .12) / 1.43) * (SHADES - 1));
  }

  ctx.font = '600 ' + fontSize + 'px ui-monospace, Menlo, Consolas, monospace';
  // Exactly one foreground glyph per grid cell: no muddy additive blending.
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const idx = row * cols + col, g = glyph[idx];
      if (!g) continue;
      ctx.fillStyle = colors[color[idx]];
      ctx.fillText(GLYPHS[g], (col + .5) * cellW, (row + .5) * cellH);
    }
  }
}

export function ChristmasTree({
  paused = false,
  snow = true,
  rotationSpeed = .20,
  quality = 'auto',
  className = '',
}: ChristmasTreeProps) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const preferences = useRef({ paused, snow, rotationSpeed });

  // Props update without rebuilding the expensive geometry.
  useEffect(() => {
    preferences.current = { paused, snow, rotationSpeed };
  }, [paused, snow, rotationSpeed]);

  useEffect(() => {
    const element = host.current;
    const surface = canvas.current;
    if (!element || !surface) return;
    const ctx = surface.getContext('2d', { alpha: true });
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const low = quality === 'low' || (quality === 'auto' && element.clientWidth < 480);
    const points = makeTree(low ? .62 : 1);
    const flakes = makeSnow();
    let view: View;
    let active = true, dirty = true, disposed = false;
    let frame = 0, last = 0, lastDraw = 0, time = 0, angle = .15;
    let lastSnow = preferences.current.snow;

    function resize() {
      if (disposed || !surface || !element || !ctx) return;
      const w = Math.max(1, element.clientWidth);
      const h = Math.max(1, element.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      surface.width = Math.round(w * dpr);
      surface.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      view = makeView(ctx, w, h, quality);
      dirty = true;
      renderNow();
    }
    function renderNow() {
      if (!view || !ctx || !element) return;
      draw(ctx, view, points, flakes, time, angle, preferences.current.snow);
      element.setAttribute('data-scene-ready', 'true');
      dirty = false;
    }
    function loop(now: number) {
      frame = 0;
      if (disposed || !active || document.hidden) return;
      const p = preferences.current;
      const animate = !p.paused && !reduce.matches;
      const dt = last ? clamp((now - last) / 1000, 0, .05) : 0;
      last = now;
      if (animate) { time += dt; angle += dt * p.rotationSpeed; }
      if (p.snow !== lastSnow) { dirty = true; lastSnow = p.snow; }
      if (dirty || (animate && now - lastDraw >= 32)) {
        renderNow(); lastDraw = now;
      }
      frame = requestAnimationFrame(loop);
    }
    function start() {
      if (disposed || !active || document.hidden || frame) return;
      last = 0; frame = requestAnimationFrame(loop);
    }
    function stop() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0; last = 0;
    }

    const ro = new ResizeObserver(resize);
    const observer = new IntersectionObserver(([entry]) => {
      active = Boolean(entry?.isIntersecting);
      if (active) start(); else stop();
    }, { rootMargin: '80px' });
    function onVisibility() {
      if (document.hidden) stop(); else start();
    }
    ro.observe(element);
    observer.observe(element);
    document.addEventListener('visibilitychange', onVisibility);
    resize(); start();

    return () => {
      disposed = true; stop();
      ro.disconnect(); observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [quality]);

  return createElement('div', {
    ref: host,
    className: ('glyph-artwork tree ' + className).trim(),
    role: 'img',
    'aria-label': 'Rotating Christmas tree of luminous green text, golden lights, colorful presents, and falling snow',
    style: {
      position: 'relative', width: '100%', aspectRatio: '5 / 6',
      overflow: 'hidden', background: 'transparent',
    },
  }, createElement('canvas', {
    ref: canvas,
    'aria-hidden': true,
    style: { display: 'block', position: 'absolute', inset: 0, width: '100%', height: '100%' },
  }));
}

export default ChristmasTree;
