export type GlyphPoint = { x: number; y: number; z: number; color: 'sage' | 'pink' | 'ivory' | 'gold'; glyph: number; size: number };
export const alphabet = 'I love you always.*+01:;@{}<>/\\()ox#%&';
const tau = Math.PI * 2;
function noise(i: number) { const n = Math.sin(i * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
export function treePoints(density = 1): GlyphPoint[] {
  const points: GlyphPoint[] = [];
  const count = Math.floor(11200 * density);
  for (let i = 0; i < count; i++) {
    const t = noise(i + 4), a = noise(i + 800) * tau;
    const tier = Math.sin(t * 13 * Math.PI) * .09;
    const r = (1 - t) * (1.8 + tier) * (.77 + noise(i + 600) * .23);
    const golden = noise(i + 7800) > .965;
    points.push({ x: Math.cos(a + t * 8) * r, y: t * 5.15 - 2.5, z: Math.sin(a + t * 8) * r, color: golden ? 'gold' : noise(i + 5) > .91 ? 'ivory' : 'sage', glyph: 15 + Math.floor(noise(i + 22) * (alphabet.length - 15)), size: golden ? .051 : .038 });
  }
  // An ascending filament of warm lights wraps the actual three-dimensional branches.
  for (let i = 0; i < 450 * density; i++) {
    const t = i / (450 * density), a = t * tau * 5;
    const r = (1 - t) * 1.86;
    points.push({ x: Math.cos(a) * r, y: t * 5.15 - 2.48, z: Math.sin(a) * r, color: 'gold', glyph: 17, size: .032 });
  }
  // Ornaments are glyph-covered spheres, never solid meshes.
  for (let ball = 0; ball < 13; ball++) {
    const t = .1 + noise(ball + 100) * .74, a = ball * 2.4;
    const r = (1 - t) * 1.8;
    for (let j = 0; j < 100 * density; j++) {
      const az = j * 2.4, h = 1 - 2 * j / (100 * density), s = Math.sqrt(Math.max(0, 1 - h * h)) * .095;
      points.push({ x: Math.cos(a) * r + Math.cos(az) * s, y: t * 5.15 - 2.5 + h * .095, z: Math.sin(a) * r + Math.sin(az) * s, color: ball % 3 === 0 ? 'pink' : 'gold', glyph: 17 + j % 4, size: .032 });
    }
  }
  for (let i = 0; i < 150; i++) {
    const a = i / 150 * tau, r = i % 30 < 15 ? .27 : .12;
    const corner = Math.floor(i / 15), local = i % 15 / 15;
    const a1 = corner * Math.PI / 5 + Math.PI / 2, a2 = (corner + 1) * Math.PI / 5 + Math.PI / 2;
    const r1 = corner % 2 === 0 ? .29 : .12, r2 = corner % 2 === 0 ? .12 : .29;
    points.push({ x: Math.cos(a1) * r1 * (1-local) + Math.cos(a2) * r2 * local, y: 2.94 + Math.sin(a1) * r1 * (1-local) + Math.sin(a2) * r2 * local, z: 0, color: 'gold', glyph: 17, size: .047 });
  }
  for (let i = 0; i < 300 * density; i++) points.push({ x: (noise(i + 95) - .5) * 3.8, y: -2.75 + noise(i + 106) * .04, z: (noise(i + 900) - .5) * 1.8, color: 'sage', glyph: 18, size: .027 });
  return points;
}
export function tulipPoints(density = 1, variant = 0): GlyphPoint[] {
  const points: GlyphPoint[] = [];
  const rows = Math.floor(46 * Math.sqrt(density)), cols = Math.floor(38 * Math.sqrt(density));
  for (let petal = 0; petal < 7; petal++) {
    const angle = petal * tau / (petal < 3 ? 3 : 4) + (petal < 3 ? 0 : .65);
    const outer = petal >= 3;
    for (let u = 0; u < rows; u++) for (let v = 0; v < cols; v++) {
      const t = u / rows, w = (v / cols - .5) * 2;
      const width = Math.sin(Math.PI * (.07 + .88 * t)) * (outer ? .69 : .55);
      const radial = .13 + Math.sin(t * Math.PI / 2) * (outer ? .75 : .53) + Math.pow(t, 4) * .15;
      const y = .1 + t * (outer ? 1.95 : 2.2) - Math.pow(Math.abs(w), 2.4) * .27 * t;
      const x = radial * Math.cos(angle) + width * w * Math.sin(angle);
      const z = radial * Math.sin(angle) - width * w * Math.cos(angle);
      points.push({ x, y, z, color: (u + v + petal) % 13 === 0 ? 'ivory' : 'pink', glyph: (u * cols + v + petal * 4) % 15, size: .035 });
    }
  }
  for (let i = 0; i < 115; i++) for (let k = 0; k < 9 * density; k++) {
    const t = i / 115, a = k / (9 * density) * tau;
    points.push({ x: .06 * Math.sin(t * 3) + Math.cos(a) * .035, y: .12 - t * 3.05, z: Math.sin(a) * .035, color: 'sage', glyph: i % 15, size: .033 });
  }
  for (let leaf = 0; leaf < 2; leaf++) for (let i = 0; i < 90; i++) for (let j = 0; j < 20 * density; j++) {
    const t = i / 90, w = (j / (20 * density) - .5) * 2, side = leaf === 0 ? -1 : 1;
    points.push({ x: side * (Math.sin(t * 1.7) * 1.13 + Math.sin(Math.PI * t) * w * .22), y: -2.45 + t * 1.94, z: Math.sin(t * 3.2) * .35 + Math.sin(Math.PI * t) * w * .3, color: 'sage', glyph: i % 15, size: .03 });
  }
  return points.map((p) => ({ ...p, x: p.x + Math.sin(p.y * .7) * variant * .04 }));
}
export function bouquetPoints(density = 1): GlyphPoint[] {
  return [-1, 0, 1].flatMap((n) => tulipPoints(density * .65, n).map((p) => {
    const a = -n * .24, scale = n === 0 ? 1 : .77;
    return { ...p, x: (p.x * Math.cos(a) - p.y * Math.sin(a)) * scale + n * .73, y: (p.x * Math.sin(a) + p.y * Math.cos(a)) * scale + (n === 0 ? .25 : -.35), z: p.z * scale + (n === 0 ? -.35 : .2), size: p.size * .9 };
  }));
}
