/**
 * Scroll-driven version of “I Love You in 117 Languages — 3D Glowing Flower”
 * Original artwork, phrase atlas, geometry and GLSL: @animate.py (user-supplied source).
 * React/TypeScript integration and scroll choreography adapted for this Christmas site.
 *
 * Drop this file beside GlyphArtwork.tsx and geometry.ts.
 * Replace the old TypographicTulip export with:
 *   export { TypographicTulip } from './TypographicTulip';
 *
 * Uses only existing React and three dependencies. No CDN or global page CSS.
 */
import { useEffect, useRef, useState } from 'react';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import * as THREE from 'three';
import { alphabet, tulipPoints } from './geometry';

type Phrase = { lang: string; text: string; font: string; rtl?: boolean };
const LANGUAGES: Phrase[] = [
  { lang: 'English', text: 'I Love You', font: 'latin' },
  { lang: 'Hindi', text: 'मैं तुमसे प्यार करती हूँ', font: 'devanagari' },
  { lang: 'Bengali', text: 'আমি তোমাকে ভালোবাসি', font: 'bengali' },
  { lang: 'French', text: "Je t'aime", font: 'latin' },
  { lang: 'Spanish', text: 'Te amo', font: 'latin' },
  { lang: 'Portuguese', text: 'Eu te amo', font: 'latin' },
  { lang: 'Italian', text: 'Ti amo', font: 'latin' },
  { lang: 'German', text: 'Ich liebe dich', font: 'latin' },
  { lang: 'Japanese', text: '愛してる', font: 'jp' },
  { lang: 'Korean', text: '사랑해', font: 'kr' },
  { lang: 'Chinese (Simplified)', text: '我爱你', font: 'sc' },
  { lang: 'Arabic', text: 'أحبكِ', font: 'arabic', rtl: true },
  { lang: 'Russian', text: 'Я тебя люблю', font: 'latin' },
  { lang: 'Turkish', text: 'Seni seviyorum', font: 'latin' },
  { lang: 'Thai', text: 'ฉันรักคุณ', font: 'thai' },
  { lang: 'Greek', text: "Σ' αγαπώ", font: 'greek' },
  { lang: 'Dutch', text: 'Ik hou van jou', font: 'latin' },
  { lang: 'Indonesian', text: 'Aku cinta kamu', font: 'latin' },
  { lang: 'Chinese (Traditional)', text: '我愛你', font: 'tc' },
  { lang: 'Marathi', text: 'मी तुझ्यावर प्रेम करते', font: 'devanagari' },
  { lang: 'Nepali', text: 'म तिमीलाई माया गर्छु', font: 'devanagari' },
  { lang: 'Tamil', text: 'நான் உன்னை காதலிக்கிறேன்', font: 'tamil' },
  { lang: 'Telugu', text: 'నేను నిన్ను ప్రేమిస్తున్నాను', font: 'telugu' },
  { lang: 'Gujarati', text: 'હું તને પ્રેમ કરું છું', font: 'gujarati' },
  { lang: 'Kannada', text: 'ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ', font: 'kannada' },
  { lang: 'Malayalam', text: 'ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു', font: 'malayalam' },
  { lang: 'Punjabi', text: 'ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦੀ ਹਾਂ', font: 'gurmukhi' },
  { lang: 'Odia', text: 'ମୁଁ ତୁମକୁ ଭଲ ପାଏ', font: 'oriya' },
  { lang: 'Urdu', text: 'میں تم سے محبت کرتی ہوں', font: 'urdu', rtl: true },
  { lang: 'Persian', text: 'دوستت دارم', font: 'arabic', rtl: true },
  { lang: 'Hebrew', text: 'אני אוהבת אוֹתָךְ', font: 'hebrew', rtl: true },
  { lang: 'Sinhala', text: 'මම ඔයාට ආදරෙයි', font: 'sinhala' },
  { lang: 'Khmer', text: 'ខ្ញុំស្រលាញ់អ្នក', font: 'khmer' },
  { lang: 'Armenian', text: 'Ես քեզ սիրում եմ', font: 'armenian' },
  { lang: 'Georgian', text: 'მიყვარხარ', font: 'georgian' },
  { lang: 'Amharic', text: 'እወድሻለሁ', font: 'ethiopic' },
  { lang: 'Ukrainian', text: 'Я тебе кохаю', font: 'latin' },
  { lang: 'Kazakh', text: 'Мен сені сүйемін', font: 'latin' },
  { lang: 'Mongolian', text: 'Би чамд хайртай', font: 'latin' },
  { lang: 'Vietnamese', text: 'Chị yêu em', font: 'latin' },
  { lang: 'Filipino', text: 'Mahal kita', font: 'latin' },
  { lang: 'Malay', text: 'Saya cintakan awak', font: 'latin' },
  { lang: 'Swahili', text: 'Nakupenda', font: 'latin' },
  { lang: 'Zulu', text: 'Ngiyakuthanda', font: 'latin' },
  { lang: 'Polish', text: 'Kocham cię', font: 'latin' },
  { lang: 'Czech', text: 'Miluji tě', font: 'latin' },
  { lang: 'Hungarian', text: 'Szeretlek', font: 'latin' },
  { lang: 'Romanian', text: 'Te iubesc', font: 'latin' },
  { lang: 'Swedish', text: 'Jag älskar dig', font: 'latin' },
  { lang: 'Norwegian', text: 'Jeg elsker deg', font: 'latin' },
  { lang: 'Danish', text: 'Jeg elsker dig', font: 'latin' },
  { lang: 'Finnish', text: 'Minä rakastan sinua', font: 'latin' },
  { lang: 'Icelandic', text: 'Ég elska þig', font: 'latin' },
  { lang: 'Irish', text: 'Tá grá agam duit', font: 'latin' },
  { lang: 'Welsh', text: "Rwy'n dy garu di", font: 'latin' },
  { lang: 'Catalan', text: "T'estimo", font: 'latin' },
  { lang: 'Hawaiian', text: 'Aloha au iā ʻoe', font: 'latin' },
  { lang: 'Māori', text: 'Kei te aroha au ki a koe', font: 'latin' },
  { lang: 'Esperanto', text: 'Mi amas vin', font: 'latin' },
  { lang: 'Sanskrit', text: 'अहं त्वयि स्निह्यामि', font: 'devanagari' },
  { lang: 'Assamese', text: 'মই তোমাক ভাল পাওঁ', font: 'bengali' },
  { lang: 'Korean (formal)', text: '사랑합니다', font: 'kr' },
  { lang: 'Lao', text: 'ຂ້ອຍຮັກເຈົ້າ', font: 'lao' },
  { lang: 'Burmese', text: 'ချစ်တယ်', font: 'myanmar' },
  { lang: 'Pashto', text: 'زه تا سره مینه لرم', font: 'arabic', rtl: true },
  { lang: 'Yiddish', text: 'איך האָב דיך ליב', font: 'hebrew', rtl: true },
  { lang: 'Afrikaans', text: 'Ek het jou lief', font: 'latin' },
  { lang: 'Albanian', text: 'Të dua', font: 'latin' },
  { lang: 'Basque', text: 'Maite zaitut', font: 'latin' },
  { lang: 'Belarusian', text: 'Я цябе кахаю', font: 'latin' },
  { lang: 'Bulgarian', text: 'Обичам те', font: 'latin' },
  { lang: 'Croatian', text: 'Volim te', font: 'latin' },
  { lang: 'Serbian', text: 'Волим те', font: 'latin' },
  { lang: 'Macedonian', text: 'Те сакам', font: 'latin' },
  { lang: 'Slovak', text: 'Ľúbim ťa', font: 'latin' },
  { lang: 'Slovenian', text: 'Ljubim te', font: 'latin' },
  { lang: 'Estonian', text: 'Ma armastan sind', font: 'latin' },
  { lang: 'Latvian', text: 'Es tevi mīlu', font: 'latin' },
  { lang: 'Lithuanian', text: 'Aš tave myliu', font: 'latin' },
  { lang: 'Galician', text: 'Quérote', font: 'latin' },
  { lang: 'Luxembourgish', text: 'Ech hunn dech gär', font: 'latin' },
  { lang: 'Maltese', text: 'Inħobbok', font: 'latin' },
  { lang: 'Scottish Gaelic', text: 'Tha gaol agam ort', font: 'latin' },
  { lang: 'Faroese', text: 'Eg elski teg', font: 'latin' },
  { lang: 'Breton', text: 'Da garout a ran', font: 'latin' },
  { lang: 'Occitan', text: "T'aimi", font: 'latin' },
  { lang: 'Corsican', text: 'Ti tengu cara', font: 'latin' },
  { lang: 'West Frisian', text: 'Ik hâld fan dy', font: 'latin' },
  { lang: 'Yoruba', text: 'Mo nifẹ rẹ', font: 'latin' },
  { lang: 'Igbo', text: "A hụrụ m gị n'anya", font: 'latin' },
  { lang: 'Hausa', text: 'Ina son ki', font: 'latin' },
  { lang: 'Somali', text: 'Waan ku jeclahay', font: 'latin' },
  { lang: 'Xhosa', text: 'Ndiyakuthanda', font: 'latin' },
  { lang: 'Malagasy', text: 'Tiako ianao', font: 'latin' },
  { lang: 'Kinyarwanda', text: 'Ndagukunda', font: 'latin' },
  { lang: 'Tswana', text: 'Ke a go rata', font: 'latin' },
  { lang: 'Shona', text: 'Ndinokuda', font: 'latin' },
  { lang: 'Chichewa', text: 'Ndimakukonda', font: 'latin' },
  { lang: 'Lingala', text: 'Nalingi yo', font: 'latin' },
  { lang: 'Wolof', text: 'Dama la nob', font: 'latin' },
  { lang: 'Oromo', text: 'Sin jaalladha', font: 'latin' },
  { lang: 'Azerbaijani', text: 'Səni sevirəm', font: 'latin' },
  { lang: 'Uzbek', text: 'Men seni sevaman', font: 'latin' },
  { lang: 'Turkmen', text: 'Men seni söýýärin', font: 'latin' },
  { lang: 'Kyrgyz', text: 'Мен сени сүйөм', font: 'latin' },
  { lang: 'Tatar', text: 'Мин сине яратам', font: 'latin' },
  { lang: 'Tajik', text: 'Ман туро дӯст медорам', font: 'latin' },
  { lang: 'Kurdish (Kurmanji)', text: 'Ez ji te hez dikim', font: 'latin' },
  { lang: 'Javanese', text: 'Aku tresna marang kowe', font: 'latin' },
  { lang: 'Sundanese', text: 'Abdi bogoh ka anjeun', font: 'latin' },
  { lang: 'Cebuano', text: 'Gihigugma tika', font: 'latin' },
  { lang: 'Samoan', text: 'Ou te alofa ia te oe', font: 'latin' },
  { lang: 'Tongan', text: 'ʻOku ou ʻofa atu', font: 'latin' },
  { lang: 'Fijian', text: 'Au domoni iko', font: 'latin' },
  { lang: 'Haitian Creole', text: 'Mwen renmen ou', font: 'latin' },
  { lang: 'Quechua', text: 'Munakuyki', font: 'latin' },
  { lang: 'Guarani', text: 'Rohayhu', font: 'latin' },
];
// =========================================================================
// 2. textAtlas.js — Draws every sentence once into a single texture atlas
// =========================================================================
const FONT_PX = 84;
const CELL = 128;
const PAD = 16;
const ATLAS_W = 4096;
const SIZE: Record<string, number> = { latin: 1.18, greek: 1.06, urdu: 0.78, jp: 0.95, kr: 0.95, sc: 0.95, tc: 0.95, arabic: 1.1, hebrew: 1.05 };
const FALLBACK = '"Georgia","Nirmala UI","Noto Serif","Noto Sans","Segoe UI","Yu Gothic","Malgun Gothic","Microsoft YaHei","Leelawadee UI",serif';
function buildAtlas(phrases: Phrase[]) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  ctx.textAlign = 'left';
  const measured = phrases.map((p) => {
    let px = FONT_PX * (SIZE[p.font] || 1);
    let m = ctx.measureText(p.text);
    for (let i = 0; i < 6; i++) {
      ctx.font = `600 ${px}px ${FALLBACK}`;
      ctx.direction = p.rtl ? 'rtl' : 'ltr';
      m = ctx.measureText(p.text);
      const ink = (m.actualBoundingBoxAscent || px * 0.75) + (m.actualBoundingBoxDescent || px * 0.25);
      if (ink <= CELL - PAD * 1.5) break;
      px *= (CELL - PAD * 1.5) / ink;
    }
    const leftB = m.actualBoundingBoxLeft || 0;
    const rightB = m.actualBoundingBoxRight || m.width;
    const inkW = Math.max(24, Math.ceil(leftB + rightB));
    return { ...p, px, m, w: inkW + PAD * 2, x: 0, y: 0 };
  });
  let x = 0, y = 0;
  for (const e of measured) {
    if (x + e.w > ATLAS_W) { x = 0; y += CELL; }
    e.x = x; e.y = y; x += e.w;
  }
  const H = THREE.MathUtils.ceilPowerOfTwo(y + CELL);
  canvas.width = ATLAS_W;
  canvas.height = H;
  ctx.clearRect(0, 0, ATLAS_W, H);
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'alphabetic';
  const entries = measured.map((e, i) => {
    ctx.font = `600 ${e.px}px ${FALLBACK}`;
    ctx.direction = e.rtl ? 'rtl' : 'ltr';
    ctx.textAlign = 'left';
    const m = ctx.measureText(e.text);
    const left = e.x + PAD + (m.actualBoundingBoxLeft || 0);
    const asc = m.actualBoundingBoxAscent || e.px * 0.75;
    const desc = m.actualBoundingBoxDescent || e.px * 0.25;
    const base = e.y + CELL / 2 + (asc - desc) / 2;
    ctx.fillText(e.text, left, base);
    return {
      id: i,
      lang: e.lang,
      text: e.text,
      aspect: e.w / CELL,
      uv: [e.x / ATLAS_W, 1 - (e.y + CELL) / H, (e.x + e.w) / ATLAS_W, 1 - e.y / H],
    };
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return { texture, entries, canvas };
}
// =========================================================================
// 3. typographyPlacement.js — Lays sentences along surfaces, packs GPU data
// =========================================================================
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const COMP = { STEM: 0, LEAF: 1, CENTRE: 2, PETAL: 3, SEPAL: 4 };
function rng32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type AtlasEntry = { id: number; lang: string; text: string; aspect: number; uv: number[] };
class Picker {
  entries: AtlasEntry[];
  rnd: () => number;
  bag: AtlasEntry[];
  constructor(entries: AtlasEntry[], rnd: () => number) {
    this.entries = entries;
    this.rnd = rnd;
    this.bag = [];
  }
  refill() {
    const b = this.entries.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(this.rnd() * (i + 1));
      const tmp = b[i]; b[i] = b[j]; b[j] = tmp;
    }
    this.bag.push(...b);
  }
  next(maxAspect = Infinity) {
    if (this.bag.length < 24) this.refill();
    for (let i = 0; i < 24; i++) {
      if (this.bag[i].aspect <= maxAspect) return this.bag.splice(i, 1)[0];
    }
    return null;
  }
}
// Match the same custom properties used by the site's original GlyphArtwork.
type ArtworkPalette = { sage: THREE.Color; pink: THREE.Color; ivory: THREE.Color; gold: THREE.Color };
const DEFAULT_ART_COLORS = { sage: '#93B69A', pink: '#D99BB4', ivory: '#E8DDC8', gold: '#DCC790' };

function readArtworkPalette(el: HTMLElement): ArtworkPalette {
  const style = getComputedStyle(el);
  const pixel = document.createElement('canvas');
  pixel.width = pixel.height = 1;
  const ctx = pixel.getContext('2d');
  const read = (key: keyof ArtworkPalette) => {
    const fallback = DEFAULT_ART_COLORS[key];
    const value = style.getPropertyValue(`--art-${key}`).trim();
    if (!ctx) return new THREE.Color(fallback);
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = fallback;
    // Support either complete CSS colors or HSL channel tokens in the theme.
    if (value) {
      if (CSS.supports('color', value)) ctx.fillStyle = value;
      else if (CSS.supports('color', `hsl(${value})`)) ctx.fillStyle = `hsl(${value})`;
    }
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
  };
  return { sage: read('sage'), pink: read('pink'), ivory: read('ivory'), gold: read('gold') };
}

type ColorStops = [number, THREE.Color][];
const lerpColor = (stops: ColorStops, t: number) => {
  t = THREE.MathUtils.clamp(t, 0, 1);
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const [t0, c0] = stops[i - 1], [t1, c1] = stops[i];
      return c0.clone().lerp(c1, (t - t0) / (t1 - t0));
    }
  }
  return stops[stops.length - 1][1].clone();
};
const E = 1e-3;
type Surface = (u: number, v: number, pose: number) => THREE.Vector3;
type ParamLine = (t: number) => [number, number];
type Pose = { P: THREE.Vector3; T: THREE.Vector3; N: THREE.Vector3; cx: number; cy: number; len: number };
type Word = { pose: Pose[]; h: number; ph: AtlasEntry; tc: number; ab: [number, number]; comp: number; color: THREE.Color; hinge: THREE.Vector3; delay: number; open: number; sway: number; aux: number };
type BuildContext = { rnd: () => number; picker: Picker; out: Word[] };
type Decorate = (w: Word) => void;
type LineSpec = { S: Surface; line: ParamLine; next?: ParamLine; t0: number; t1: number; fill?: number; minH?: number; maxH?: number; gap?: number; hScale?: (t: number) => number; decorate: Decorate };
function pushWord(ctx: BuildContext, { S, line, ta, tb, h, ph, decorate }: { S: Surface; line: ParamLine; ta: number; tb: number; h: number; ph: AtlasEntry; decorate: Decorate }) {
  const tc = (ta + tb) / 2;
  const [ac, bc] = line(tc);
  const poses = [0, 1].map((pose) => {
    const Pa = S(...line(ta), pose), Pb = S(...line(tb), pose);
    const P = S(ac, bc, pose);
    const Su = S(ac + E, bc, pose).sub(S(ac - E, bc, pose)).multiplyScalar(1 / (2 * E));
    const Sv = S(ac, bc + E, pose).sub(S(ac, bc - E, pose)).multiplyScalar(1 / (2 * E));
    const T = Pb.clone().sub(Pa).normalize();
    if (!isFinite(T.x) || T.lengthSq() < 0.5) T.set(1, 0, 0);
    const N = Su.clone().cross(Sv);
    if (N.lengthSq() < 1e-14) N.set(0, 0, 1);
    N.normalize().addScaledVector(T, -N.dot(T)).normalize();
    const cx = N.dot(Pa.clone().add(Pb).multiplyScalar(0.5).sub(P));
    const qa = Sv.dot(T), qb = -Su.dot(T);
    const Wq = Su.clone().multiplyScalar(qa).addScaledVector(Sv, qb);
    let cy = 0;
    if (Wq.length() > 1e-9) {
      const s = h / 2 / Wq.length();
      const Pl = S(ac + qa * s, bc + qb * s, pose);
      const Pr = S(ac - qa * s, bc - qb * s, pose);
      cy = N.dot(Pl.add(Pr).multiplyScalar(0.5).sub(P));
    }
    return { P, T, N, cx, cy, len: Pa.distanceTo(Pb) };
  });
  const w: Word = { pose: poses, h, ph, tc, ab: [ac, bc], comp: 0, color: new THREE.Color(), hinge: poses[1].P.clone(), delay: 0, open: 0, sway: 0, aux: 0 };
  decorate(w);
  ctx.out.push(w);
}
function layLine(ctx: BuildContext, { S, line, next, t0, t1, fill = 1.3, minH = 0.012, maxH = 1, gap = 0.2, hScale = () => 1, decorate }: LineSpec) {
  const { picker, rnd } = ctx;
  const at = (t: number, pose = 1) => S(...line(t), pose);
  const speed = (t: number) => at(t).distanceTo(at(t + E)) / E;
  const heightAt = (t: number) => {
    if (!next) return hScale(t);
    const P = at(t), T = at(t + E).sub(at(t - E)).normalize();
    const d = S(...next(t), 1).sub(P);
    d.addScaledVector(T, -d.dot(T));
    return Math.min(maxH, d.length() * fill * hScale(t));
  };
  let t = t0 + rnd() * 0.05 * (t1 - t0);
  let guard = 0;
  while (t < t1 && guard++ < 500) {
    const sp = speed(t);
    if (sp < 1e-5) break;
    const h = heightAt(t) * (0.84 + rnd() * 0.3);
    if (h < minH) { t += (minH * 2.5) / sp; continue; }
    const ph = picker.next(((t1 - t) * sp) / h);
    if (!ph) break;
    const len = ph.aspect * h;
    let dt = len / sp;
    const midSpeed = speed(t + dt / 2);
    if (!Number.isFinite(midSpeed) || midSpeed < 1e-5) break;
    dt = len / midSpeed;
    if (t + dt > t1) break;
    pushWord(ctx, { S, line, ta: t, tb: t + dt, h, ph, decorate });
    t += dt + (gap * h) / sp;
  }
}
function pack(words: Word[], rnd: () => number) {
  const n = words.length;
  const A = (k: number) => new Float32Array(n * k);
  const at = {
    iPos0: A(3), iPos1: A(3), iTan0: A(3), iTan1: A(3), iNrm0: A(3), iNrm1: A(3), iHinge: A(3),
    iUV: A(4), iShape: A(4), iFrom: A(4), iColor: A(4), iMeta: A(4),
  };
  words.forEach((w, i) => {
    const [p0, p1] = w.pose;
    p0.P.toArray(at.iPos0, i * 3); p1.P.toArray(at.iPos1, i * 3);
    p0.T.toArray(at.iTan0, i * 3); p1.T.toArray(at.iTan1, i * 3);
    p0.N.toArray(at.iNrm0, i * 3); p1.N.toArray(at.iNrm1, i * 3);
    w.hinge.toArray(at.iHinge, i * 3);
    at.iUV.set(w.ph.uv, i * 4);
    at.iShape.set([p1.len, w.h, p1.cx, p1.cy], i * 4);
    const a = rnd() * Math.PI * 2, el = (rnd() - 0.35) * 1.1, rad = 1.4 + rnd() * 2.8;
    at.iFrom.set([Math.cos(a) * Math.cos(el) * rad, Math.sin(el) * rad, Math.sin(a) * Math.cos(el) * rad, w.delay], i * 4);
    at.iColor.set([w.color.r, w.color.g, w.color.b, rnd()], i * 4);
    at.iMeta.set([w.comp, w.open || 0, w.sway || 0, w.aux || 0], i * 4);
  });
  return at;
}
// =========================================================================
// 4. petalCoordinates.js — Stem, 3 leaves, 5 sepals, 72 petals, spiral centre
// =========================================================================
const DEG = Math.PI / 180;
const GOLDEN = 137.50776 * DEG;
const clamp = THREE.MathUtils.clamp;
const smooth = THREE.MathUtils.smoothstep;
// Shaded variations of the same two theme colors, not unrelated saturated hues.
function makeFlowerPalette(theme: ArtworkPalette): Record<string, ColorStops> {
  const shade = (c: THREE.Color, n: number) => c.clone().multiplyScalar(n);
  const tint = (c: THREE.Color, n: number) => c.clone().lerp(theme.ivory, n);
  const { pink, sage } = theme;
  return {
    petal: [[0, shade(pink, .40)], [.2, shade(pink, .65)], [.42, shade(pink, .85)], [.64, pink.clone()], [.84, tint(pink, .18)], [1, tint(pink, .34)]],
    innerPetal: [[0, shade(pink, .36)], [.4, shade(pink, .65)], [.75, pink.clone()], [1, tint(pink,.18)]],
    edge: [[0, pink.clone()], [.55, tint(pink, .20)], [1, tint(pink, .38)]],
    centre: [[0, tint(pink, .42)], [.5, tint(pink, .24)], [1, shade(pink, .78)]],
    stem: [[0, shade(sage, .55)], [.5, shade(sage, .83)], [1, sage.clone()]],
    leaf: [[0, shade(sage, .50)], [.45, shade(sage, .85)], [1, tint(sage, .25)]],
    sepal: [[0, shade(sage, .58)], [1, tint(sage, .15)]],
  };
}
const STEM = {
  P0: v3(0, 0, 0),
  P1: v3(0.75, 2.2, -0.4),
  P2: v3(-0.6, 4.25, 0.4),
  P3: v3(0.05, 6.0, 0.12),
};
function buildFlower(entries: AtlasEntry[], theme: ArtworkPalette, { seed = 11, density = 1 } = {}) {
  const PAL = makeFlowerPalette(theme);
  const rnd = rng32(seed);
  const ctx: BuildContext = { rnd, picker: new Picker(entries, rnd), out: [] };
  const sp = (x: number) => x / Math.sqrt(density);
  const stemCurve = new THREE.CubicBezierCurve3(STEM.P0, STEM.P1, STEM.P2, STEM.P3);
  const headBase = STEM.P3.clone();
  const axis = STEM.P3.clone().sub(STEM.P2).normalize().lerp(v3(0, 1, 0), 0.55).normalize();
  const headQ = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), axis);
  const headM = new THREE.Matrix4().compose(headBase, headQ, v3(1, 1, 1));
  const toWorld = (p: THREE.Vector3) => p.applyMatrix4(headM);
  const sway = (P: THREE.Vector3) => clamp(P.y / headBase.y, 0, 1.3);
  // ---- stem ----
  const SEG = 300;
  const frames: { normals: THREE.Vector3[]; binormals: THREE.Vector3[] } = { normals: [], binormals: [] };
  {
    let Nn = v3(1, 0, 0);
    for (let i = 0; i <= SEG; i++) {
      const T = stemCurve.getTangent(i / SEG).normalize();
      Nn = Nn.clone().addScaledVector(T, -Nn.dot(T)).normalize();
      frames.normals.push(Nn);
      frames.binormals.push(T.clone().cross(Nn).normalize());
    }
  }
  const stemR = (t: number) => 0.075 + 0.045 * Math.pow(1 - t, 1.4) + 0.06 * Math.pow(1 - smooth(t, 0, 0.05), 2);
  const stemS = (rScale: number) => (t: number, ang: number) => {
    const tt = clamp(t, 0, 1);
    const C = stemCurve.getPoint(tt);
    const i = Math.round(tt * SEG);
    const r = stemR(tt) * rScale;
    return C.addScaledVector(frames.normals[i], Math.cos(ang) * r).addScaledVector(frames.binormals[i], Math.sin(ang) * r);
  };
  for (const L of [{ n: 9, r: 1, tw: 1.7, c: 1 }, { n: 7, r: 0.7, tw: -1.25, c: 0.6 }]) {
    const S = stemS(L.r);
    for (let s = 0; s < L.n; s++) {
      const a0 = (s / L.n) * Math.PI * 2 + rnd() * 0.25;
      layLine(ctx, {
        S,
        line: (t) => [t, a0 + L.tw * Math.PI * 2 * t],
        next: (t) => [t, a0 + (Math.PI * 2) / L.n + L.tw * Math.PI * 2 * t],
        t0: 0.004, t1: 0.995, fill: 1.25, maxH: 0.14,
        decorate: (w) => {
          const c = lerpColor(PAL.stem, w.tc + (rnd() - 0.5) * 0.18).multiplyScalar(L.c * (1 - 0.45 * smooth(w.tc, 0.85, 1)));
          Object.assign(w, { comp: COMP.STEM, color: c, delay: w.tc, hinge: w.pose[1].P.clone(), sway: sway(w.pose[1].P) });
        },
      });
    }
  }
  // ---- leaves ----
  const leaves = [
    { t: 0.24, az: 205, L: 2.3, W: 0.66, elev: [80, 26], droop: [4, 46], fold: [1.2, 0.34], twist: 0.35 },
    { t: 0.43, az: 28, L: 2.0, W: 0.58, elev: [82, 30], droop: [4, 42], fold: [1.2, 0.3], twist: -0.4 },
    { t: 0.62, az: 118, L: 1.45, W: 0.44, elev: [84, 36], droop: [4, 36], fold: [1.2, 0.34], twist: 0.3 },
  ];
  leaves.forEach((lf, li) => {
    const base = stemCurve.getPoint(lf.t);
    const D = v3(Math.cos(lf.az * DEG), 0, Math.sin(lf.az * DEG));
    base.addScaledVector(D, stemR(lf.t) * 0.8);
    const up = v3(0, 1, 0), Lt = D.clone().cross(up).normalize();
    const N = 72;
    const mid = [0, 1].map((pose) => {
      const arr = [];
      let x = 0, y = 0;
      for (let i = 0; i <= N; i++) {
        const e = (lf.elev[pose] - lf.droop[pose] * Math.pow(i / N, 1.4)) * DEG;
        arr.push([x, y, e]);
        x += (Math.cos(e) * lf.L) / N;
        y += (Math.sin(e) * lf.L) / N;
      }
      return arr;
    });
    const shape = (u: number) => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), 0.62))), 0.85);
    const S = (u: number, v: number, pose: number) => {
      const f = clamp(u, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)), k = f - i;
      const A = mid[pose][i], B = mid[pose][i + 1];
      const x = A[0] + (B[0] - A[0]) * k, y = A[1] + (B[1] - A[1]) * k, e = A[2] + (B[2] - A[2]) * k;
      const nUp = D.clone().multiplyScalar(-Math.sin(e)).addScaledVector(up, Math.cos(e));
      const tw = lf.twist * u;
      const lat = Lt.clone().multiplyScalar(Math.cos(tw)).addScaledVector(nUp, Math.sin(tw));
      const nn = Lt.clone().multiplyScalar(-Math.sin(tw)).addScaledVector(nUp, Math.cos(tw));
      const w = lf.W * shape(u) * (pose === 0 ? 0.4 : 1);
      return base.clone().addScaledVector(D, x).addScaledVector(up, y).addScaledVector(lat, v * w)
        .addScaledVector(nn, lf.fold[pose] * Math.abs(v) * w * 0.8 + 0.04 * lf.W * Math.sin(u * 11 + v * 3) * v * v);
    };
    const hinge = S(0, 0, 1);
    const deco = (kind: string) => (w: Word) => {
      const [u, v] = w.ab;
      const tone = kind === 'rib' ? 0.92 : kind === 'edge' ? 0.85 : 0.38 + 0.5 * Math.abs(v);
      const c = lerpColor(PAL.leaf, tone + (rnd() - 0.5) * 0.1);
      if (kind === 'rib') c.multiplyScalar(1.1);
      Object.assign(w, {
        comp: COMP.LEAF, color: c, hinge, sway: sway(hinge),
        delay: clamp(li * 0.14 + u * 0.5 + Math.abs(v) * 0.16 + rnd() * 0.08, 0, 1), open: li * 0.2,
      });
    };
    layLine(ctx, { S, line: (t) => [t, 0], t0: 0.02, t1: 0.97, hScale: (t) => 0.035 + 0.045 * Math.sin(Math.PI * Math.min(1, t * 1.2)), decorate: deco('rib') });
    const veins = Math.round(30 * Math.sqrt(density)), kk = 0.38, du = 0.98 / veins;
    for (const side of [-1, 1]) {
      for (let j = 0; j < veins; j++) {
        const u0 = j * du + 0.02;
        layLine(ctx, {
          S, line: (t) => [u0 + kk * t, side * t], next: (t) => [u0 + du + kk * t, side * t],
          t0: 0.07, t1: Math.min(0.93, (0.995 - u0) / kk), fill: 1.6, minH: 0.014, maxH: 0.12, decorate: deco('vein'),
        });
      }
      layLine(ctx, { S, line: (t) => [t, side * 0.985], t0: 0.03, t1: 0.985, hScale: () => 0.045, gap: 0.12, decorate: deco('edge') });
    }
  });
  // ---- head: shared petal guide ----
  const petalShape = (u: number) => {
    const x = 2 * Math.pow(clamp(u, 0, 1), 1.3) - 1;
    return Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x), 2.4)));
  };
  const sepalShape = (u: number) => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), 0.55))), 1.1);
  type Petal = { theta: number; r0: number; L: number; W: number; lift: number; seed: number; shape: (u: number) => number; phi: number[]; bend: number[]; wrap: number[]; cup: number[]; roll: number[] };
  function petalGuide(P: Petal): Surface {
    const N = 64;
    const er = v3(Math.cos(P.theta), 0, Math.sin(P.theta));
    const cl = [0, 1].map((pose) => {
      const phi = P.phi[pose] * DEG, bend = P.bend[pose] * DEG;
      const arr = [];
      let rho = 0, y = 0;
      for (let k = 0; k <= N; k++) {
        const a = phi + bend * Math.pow(k / N, 1.5);
        arr.push([rho, y, a]);
        rho += (Math.sin(a) * P.L) / N;
        y += (Math.cos(a) * P.L) / N;
      }
      return arr;
    });
    const up = v3(0, 1, 0);
    return (u: number, v: number, pose: number) => {
      const f = clamp(u, 0, 1) * N, k = Math.min(N - 1, Math.floor(f)), q = f - k;
      const A = cl[pose][k], B = cl[pose][k + 1];
      const rho = P.r0 + A[0] + (B[0] - A[0]) * q, y = A[1] + (B[1] - A[1]) * q, a = A[2] + (B[2] - A[2]) * q;
      const w = P.W * P.shape(u);
      const s = v * w;
      const Rw = Math.max(rho, 0.1) / Math.max(P.wrap[pose], 0.05);
      const al = clamp(s / Rw, -2.6, 2.6);
      const c = er.clone().multiplyScalar(rho - Rw);
      const ea = v3(Math.cos(P.theta + al), 0, Math.sin(P.theta + al));
      const nin = ea.clone().multiplyScalar(-Math.cos(a)).addScaledVector(up, Math.sin(a));
      const cup = P.cup[pose] * w * v * v * (0.4 + 0.6 * u);
      const roll = P.roll[pose] * w * (smooth(u, 0.45, 1) * Math.pow(Math.abs(v), 2.5) + 0.45 * smooth(u, 0.8, 1));
      const ruffle = 0.05 * P.W * Math.sin(u * 11 + v * 4 + P.seed) * v * v * u;
      return toWorld(c.addScaledVector(ea, Rw).addScaledVector(up, y + P.lift).addScaledVector(nin, cup - roll + ruffle));
    };
  }
  const TINTS = [theme.pink.clone().multiplyScalar(.75), theme.pink.clone(), theme.pink.clone().lerp(theme.ivory,.18), theme.pink.clone().lerp(theme.ivory,.30)];
  function drawPetal(P: Petal, comp: number, palette: ColorStops, k: number, dBase: number, openDelay: number) {
    const S = petalGuide(P);
    const tint = TINTS[Math.floor(rnd() * TINTS.length)], tintAmt = comp === COMP.PETAL ? 0.12 + rnd() * 0.22 : 0;
    const hinge = S(0, 0, 1);
    const K = Math.round(clamp((2 * P.W) / sp(0.115), 4, 24));
    const sheets = [0];
    for (const sheet of sheets) {
      const off = -0.024 * P.W;
      const Ss = sheet
        ? (u: number, v: number, pose: number) => {
            const p = S(u, v, pose);
            const n = S(u + 1e-3, v, pose).sub(S(u - 1e-3, v, pose)).cross(S(u, v + 1e-3, pose).sub(S(u, v - 1e-3, pose))).normalize();
            return p.addScaledVector(n, off);
          }
        : S;
      for (let j = 0; j < K; j++) {
        const v0 = -1 + ((j + 0.5 + sheet * 0.5) * 2) / K;
        if (v0 >= 0.999) continue;
        layLine(ctx, {
          S: Ss, line: (t) => [t, v0], next: (t) => [t, v0 + 2 / K], t0: 0.03, t1: 0.985,
          fill: 0.80, gap: 0.22, minH: 0.018, maxH: 0.16,
          decorate: (w) => {
            const u = w.tc;
            const tone = 0.06 + u * 0.78 + Math.abs(v0) * 0.08 + (rnd() - 0.5) * 0.12;
            const c = lerpColor(palette, tone);
            c.lerp(tint, tintAmt).multiplyScalar((0.55 + 0.45 * smooth(u, 0, 0.55)) * (sheet ? 0.55 : 1));
            Object.assign(w, { comp, color: c, hinge, delay: clamp(dBase + u * 0.06 + rnd() * 0.04, 0, 1), open: openDelay, sway: 1, aux: k });
          },
        });
      }
    }
    for (const side of [-1, 1]) {
      layLine(ctx, {
        S, line: (t) => [t, side * 0.975], t0: 0.04, t1: 0.995, hScale: () => (comp === COMP.SEPAL ? 0.04 : 0.032 + 0.03 * k), gap: 0.1,
        decorate: (w) => {
          const c = comp === COMP.SEPAL ? lerpColor(PAL.sepal, 0.9) : lerpColor(PAL.edge, rnd() * 0.7 + 0.3 * w.tc).lerp(tint, tintAmt).multiplyScalar(0.62 + 0.18 * k);
          Object.assign(w, { comp, color: c, hinge, delay: clamp(dBase + 0.03 + w.tc * 0.05, 0, 1), open: openDelay, sway: 1, aux: k });
        },
      });
    }
  }
  // ---- sepals ----
  for (let i = 0; i < 5; i++) {
    drawPetal({
      theta: (i / 5) * Math.PI * 2 + 0.3, r0: 0.34, L: 1.05 + rnd() * 0.2, W: 0.3, lift: -0.12, seed: rnd() * 6, shape: sepalShape,
      phi: [12, 118 + rnd() * 10], bend: [-14, 26], wrap: [0.9, 0.2], cup: [0.6, 0.3], roll: [0, 0],
    }, COMP.SEPAL, PAL.sepal, 0.5, 0.16 + rnd() * 0.06, rnd() * 0.04);
  }
  // ---- petals: phyllotaxis, inner -> outer (72 petals) ----
  const NP = 72;
  for (let i = 0; i < NP; i++) {
    const k = i / (NP - 1);
    const j = () => rnd() - 0.5;
    drawPetal({
      theta: i * GOLDEN + j() * 0.15,
      r0: 0.26 + 0.34 * k,
      L: (0.5 + 1.9 * Math.pow(k, 0.75)) * (0.92 + rnd() * 0.16),
      W: (0.34 + 0.98 * Math.pow(k, 0.62)) * (0.9 + rnd() * 0.2),
      lift: 0.16 * (1 - k) - 0.04,
      seed: rnd() * 6,
      shape: petalShape,
      phi: [3 + 16 * k, 5 + 100 * Math.pow(k, 1.3) + j() * 10],
      bend: [-(8 + 58 * Math.pow(k, 1.2)), -14 + 52 * k + j() * 8],
      wrap: [1.0, Math.max(0.12, 0.95 - 0.8 * k)],
      cup: [1.0, 0.95 - 0.5 * k],
      roll: [0, 0.4 * k],
    }, COMP.PETAL, k < 0.3 ? PAL.innerPetal : PAL.petal, k, (1 - k) * 0.66, clamp((1 - k) * 0.72 + rnd() * 0.05, 0, 1));
  }
  // ---- spiral centre ----
  const domes = [
    { R: 0.27, hgt: 0.16, lift: 0.08, arms: 5, turns: 3.6, dir: 1 },
    { R: 0.17, hgt: 0.12, lift: 0.17, arms: 4, turns: 2.6, dir: -1 },
  ];
  domes.forEach((d, di) => {
    const dome = (r: number) => d.hgt * Math.pow(Math.max(0, 1 - Math.pow(r / d.R, 2)), 0.7);
    const S = (r: number, ang: number) => toWorld(v3(r * Math.cos(ang), d.lift + dome(r), r * Math.sin(ang)));
    for (let a = 0; a < d.arms; a++) {
      const a0 = (a / d.arms) * Math.PI * 2 + di;
      layLine(ctx, {
        S,
        line: (t) => [d.R * t, a0 + d.dir * d.turns * Math.PI * 2 * t],
        next: (t) => [d.R * t, a0 + (d.dir * Math.PI * 2) / d.arms + d.dir * d.turns * Math.PI * 2 * t],
        t0: 0.06, t1: 0.99, fill: 1.4, minH: 0.006, maxH: 0.05,
        hScale: (t) => 0.55 + 0.45 * t,
        decorate: (w) => {
          const t = w.ab[0] / d.R;
          const c = lerpColor(PAL.centre, t * 0.9 + (rnd() - 0.5) * 0.12).multiplyScalar(0.8 + 0.2 * t);
          Object.assign(w, { comp: COMP.CENTRE, color: c, hinge: w.pose[1].P.clone(), delay: clamp(0.92 - t * 0.14 - di * 0.02 + rnd() * 0.02, 0, 1), sway: 1 });
        },
      });
    }
  });
  const attributes = pack(ctx.out, rnd);
  const langs = new Set(ctx.out.map((w) => w.ph.lang));
  return { attributes, count: ctx.out.length, languages: langs.size, headBase };
}
// =========================================================================
// 5. wordShaders.js — Exact GLSL vertex + solid/glow fragment shaders
// =========================================================================
const vertexShader = `
  attribute vec3 iPos0, iPos1, iTan0, iTan1, iNrm0, iNrm1, iHinge;
  attribute vec4 iUV, iShape, iFrom, iColor, iMeta;
  uniform float uTime, uGrow, uAssemble, uBudScale, uBloom, uLeaf, uLeafOpen, uSway;
  uniform vec3 uB0, uB1, uB2, uB3, uHeadBase;
  uniform vec3 uPink, uSage, uIvory;
  varying vec2 vUv;
  varying vec4 vRect;
  varying vec3 vColor;
  varying float vVis, vFly, vElec, vCamDist;
  varying vec3 vNeon;
  vec3 bez(float t) {
    float s = 1.0 - t;
    return s*s*s*uB0 + 3.0*s*s*t*uB1 + 3.0*s*t*t*uB2 + t*t*t*uB3;
  }
  mat3 rotZX(float az, float ax) {
    float cz = cos(az), sz = sin(az), cx = cos(ax), sx = sin(ax);
    return mat3(cz, sz, 0., -sz, cz, 0., 0., 0., 1.) * mat3(1., 0., 0., 0., cx, sx, 0., -sx, cx);
  }
  void main() {
    float comp = iMeta.x;
    float seed = iColor.w;
    vUv = uv;
    vRect = iUV;
    vec2 p = position.xy;
    float len = iShape.x, h = iShape.y;
    float local, uo, raw, rate;
    if (comp < 0.5) {
      raw = (uGrow * 1.07 - iFrom.w) / 0.07; rate = 1.5;
      uo = 1.0;
    } else if (comp < 1.5) {
      raw = (uLeaf - iFrom.w * 0.72) / 0.28; rate = 3.5;
      uo = smoothstep(0.0, 1.0, clamp((uLeafOpen - iMeta.y * 0.6) / 0.4, 0.0, 1.0));
    } else {
      raw = (uAssemble - iFrom.w * 0.94) / 0.06; rate = 1.8;
      uo = comp < 2.5 ? 1.0 : smoothstep(0.0, 1.0, clamp((uBloom - iMeta.y) / 0.26, 0.0, 1.0));
    }
    local = clamp(raw, 0.0, 1.0);
    vElec = raw < 1.0 ? 1.0 : exp(-(raw - 1.0) * rate);
    bool greenPart = comp < 1.5 || comp > 3.5;
    vec3 themeColor = greenPart ? uSage : uPink;
    vNeon = mix(themeColor, uIvory, 0.12 + seed * 0.14);
    vec3 d0 = iPos0 - iHinge, d1 = iPos1 - iHinge;
    vec3 target = iHinge + normalize(mix(d0, d1, uo) + 1e-6) * mix(length(d0), length(d1), uo);
    vec3 T = normalize(mix(iTan0, iTan1, uo));
    vec3 N = normalize(mix(iNrm0, iNrm1, uo));
    N = normalize(N - dot(N, T) * T);
    float scale = 1.0;
    if (comp > 1.5) {
      target = bez(uGrow) + uBudScale * (target - uHeadBase);
      scale = uBudScale;
    }
    float sw = iMeta.z * uSway;
    mat3 R = rotZX(sw * 0.028 * sin(uTime * 0.5), sw * 0.02 * sin(uTime * 0.37 + 1.3));
    target = R * target; T = R * T; N = R * N;
    vec3 B = cross(N, T);
    len *= scale; h *= scale;
    vec3 surf = T * (p.x * len) + B * (p.y * h)
              + N * (iShape.z * scale * 4.0 * p.x * p.x + iShape.w * scale * 4.0 * p.y * p.y);
    float e = 1.0 - pow(1.0 - local, 3.0);
    vec3 O = target + iFrom.xyz;
    if (O.y < 0.2) O.y = 0.2 + fract(seed * 13.0);
    vec3 swirl = vec3(sin(seed * 81.0), 0.4 + cos(seed * 37.0) * 0.5, cos(seed * 53.0)) * 0.9;
    vec3 C = mix(O, target, 0.45) + swirl + cross(normalize(target - O + 1e-5), vec3(0.0, 1.0, 0.0)) * 1.1;
    vec3 pos = (1.0 - e) * (1.0 - e) * O + 2.0 * (1.0 - e) * e * C + e * e * target;
    vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    float settle = smoothstep(0.55, 1.0, local);
    vec3 bill = (camRight * p.x * len + camUp * p.y * h) * mix(0.35, 1.0, e);
    vec3 wp = pos + mix(bill, surf, settle);
    vVis = smoothstep(0.02, 0.45, local);
    vFly = 1.0 - settle;
    vec3 V = normalize(cameraPosition - wp);
    vec3 L1 = normalize(vec3(0.42, 0.88, 0.52));
    vec3 L2 = normalize(vec3(-0.60, 0.40, 0.72));
    float diff = abs(dot(N, L1));
    float diff2 = abs(dot(N, L2));
    float rim = pow(1.0 - abs(dot(N, V)), 2.0);
    vec3 base = iColor.rgb;
    // Soft dimensional lighting within the website's blush/sage palette.
    float lum = 0.70 + 0.38 * diff + 0.14 * diff2;
    vColor = base * lum + mix(themeColor, uIvory, .15) * rim * .14;
    if (wp.y < 0.0) vVis = 0.0;
    vCamDist = length(cameraPosition - wp);
    gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
  }
`;
const fragHead = `
  uniform sampler2D uMap;
  uniform vec2 uAtlasSize;
  uniform float uReflFade;
  uniform float uCloseFocus;
  varying vec2 vUv;
  varying vec4 vRect;
  varying vec3 vColor;
  varying float vVis, vFly, vElec, vCamDist;
  varying vec3 vNeon;
  // Our attributes contain linear Three.js Color values. Convert them to
  // display sRGB just as the original GlyphArtwork shader did.
  vec3 displayColor(vec3 c) {
    c = clamp(c, 0.0, 1.0);
    vec3 low = c * 12.92;
    vec3 high = 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055;
    return mix(low, high, step(vec3(0.0031308), c));
  }
  vec2 atlasUv() {
    float x = gl_FrontFacing ? vUv.x : 1.0 - vUv.x;
    return vec2(mix(vRect.x, vRect.z, x), mix(vRect.y, vRect.w, vUv.y));
  }
`;
const solidFragment = fragHead + `
  void main() {
    if (vVis < 0.002) discard;
    vec2 uv = atlasUv();
    float a = texture2D(uMap, uv).a;
    vec2 dx = dFdx(uv * uAtlasSize), dy = dFdy(uv * uAtlasSize);
    float lod = max(0.0, 0.5 * log2(max(dot(dx, dx), dot(dy, dy))));
    a *= 1.0 + lod * 0.28;
    float th = mix(1.0, 0.42, vVis);
    float cov = smoothstep(th - 0.10, th + 0.10, a);
    if (cov < 0.01) discard;
    vec3 col = mix(vColor, vNeon, 0.20 * vFly);
    col = mix(col, vNeon, vElec * 0.72);
    // Real 3D shallow-DOF dimming during close-up: keep closest real 3D words luminous & crisp, dim crowded back layers!
    float backDim = mix(1.0, 0.14, uCloseFocus * smoothstep(2.15, 3.55, vCamDist));
    float frontPop = mix(1.0, 1.28, uCloseFocus * (1.0 - smoothstep(1.3, 2.5, vCamDist)));
    col = col * backDim * frontPop;
    gl_FragColor = vec4(displayColor(col * uReflFade), cov * uReflFade);
  }
`;
const glowFragment = fragHead + `
  void main() {
    float g = max(max(vFly * 0.20, vElec * 0.26), 0.06);
    if (g < 0.01 || vVis < 0.01) discard;
    float halo = texture2D(uMap, atlasUv(), 2.5).a;
    if (halo < 0.005) discard;
    gl_FragColor = vec4(displayColor(mix(vColor, vNeon, vElec)), halo * g * vVis * uReflFade);
  }
`;

// -----------------------------------------------------------------------------
// React integration: the original uniforms are now controlled by page scrolling.
// -----------------------------------------------------------------------------
export type TypographicTulipProps = {
  paused?: boolean;
  /**
   * Optional external scroll progress in [0, 1] (for an existing GSAP/pinned scene).
   * By default the component reads its own position in the viewport.
   */
  progress?: number;
};

const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);
const MIN_ZOOM = 0.75;
const MAX_ZOOM = 2;
const ZOOM_STEP = 0.25;
const stage = (p: number, from: number, to: number, start = 0, end = 1) =>
  start + (end - start) * ease(clamp((p - from) / (to - from), 0, 1));

function getScrollProgress(el: HTMLElement) {
  const vh = Math.max(window.innerHeight, 1);
  // Optional: a taller parent with this attribute can pin the flower with CSS.
  const section = el.closest<HTMLElement>('[data-flower-scroll]');
  if (section && section.getBoundingClientRect().height > vh * 1.1) {
    const r = section.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
  }
  // Ordinary page: begin as the flower enters the viewport, finish at its centre.
  const r = el.getBoundingClientRect();
  const finishTop = Math.max(0, (vh - r.height) / 2);
  return clamp((vh - r.top) / Math.max(vh - finishTop, vh * 0.5), 0, 1);
}

function renderStaticFallback(el: HTMLElement) {
  // Reuse the older tulip only when WebGL isn't available.
  const c = document.createElement('canvas');
  c.width = 800;
  c.height = 900;
  c.style.cssText = 'display:block;width:100%;height:100%;object-fit:contain;pointer-events:none';
  const ctx = c.getContext('2d');
  if (ctx) {
    const palette = readArtworkPalette(el);
    ctx.font = '9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const samples = tulipPoints(0.65).sort((a, b) => a.z - b.z);
    for (const p of samples) {
      ctx.fillStyle = `#${palette[p.color].getHexString()}`;
      ctx.globalAlpha = clamp(0.6 + p.z * 0.14, 0.3, 0.95);
      ctx.fillText(alphabet[p.glyph] ?? '*', 400 + p.x * 135, 410 - p.y * 135);
    }
  }
  el.appendChild(c);
  el.setAttribute('data-scene-ready', 'true');
  return () => c.remove();
}

export function TypographicTulip({ paused = false, progress }: TypographicTulipProps) {
  const host = useRef<HTMLDivElement>(null);
  const renderRef = useRef<(() => void) | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [manualRotation, setManualRotation] = useState(false);
  const [panning, setPanning] = useState(false);
  const rotationResumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const panOffset = useRef({ x: 0, y: 0 });
  const panScale = useRef({ x: 0, y: 0 });
  const drag = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const settings = useRef({ paused, progress, zoom, rotation, manualRotation });

  function updateRotation(value: number) {
    setRotation(value);
    setManualRotation(true);
    if (rotationResumeTimer.current) clearTimeout(rotationResumeTimer.current);
    rotationResumeTimer.current = setTimeout(() => {
      setManualRotation(false);
      rotationResumeTimer.current = null;
    }, 1000);
  }

  useEffect(() => {
    settings.current = { paused, progress, zoom, rotation, manualRotation };
    renderRef.current?.();
  }, [paused, progress, zoom, rotation, manualRotation]);

  useEffect(() => () => {
    if (rotationResumeTimer.current) clearTimeout(rotationResumeTimer.current);
  }, []);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const el: HTMLDivElement = element;
    const mobile = window.innerWidth < 700;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none;touch-action:pan-y';
    canvas.setAttribute('aria-hidden', 'true');

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !mobile,
        premultipliedAlpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return renderStaticFallback(el);
    }
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.15 : 1.5));
    // Resource ownership: everything allocated here is released on unmount.
    const disposers: (() => void)[] = [() => renderer.dispose()];
    let cleanupFallback: (() => void) | undefined;

    try {
      const atlas = buildAtlas(LANGUAGES);
      disposers.push(() => atlas.texture.dispose());
      atlas.texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

      // Original desktop reference uses 0.68. Fewer text quads on mobile.
      const theme = readArtworkPalette(el);
      const flower = buildFlower(atlas.entries, theme, { density: mobile ? 0.24 : 0.68 });
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(39, 1, 0.05, 120);

      const uniforms = {
        uTime: { value: 0 },
        uPink: { value: theme.pink },
        uSage: { value: theme.sage },
        uIvory: { value: theme.ivory },
        uGrow: { value: 0.06 },
        uAssemble: { value: 0 },
        uBudScale: { value: 0.16 },
        uBloom: { value: 0 },
        uLeaf: { value: 0 },
        uLeafOpen: { value: 0 },
        uSway: { value: 0 },
        uB0: { value: STEM.P0 },
        uB1: { value: STEM.P1 },
        uB2: { value: STEM.P2 },
        uB3: { value: STEM.P3 },
        uHeadBase: { value: flower.headBase },
        uMap: { value: atlas.texture },
        uAtlasSize: { value: new THREE.Vector2(atlas.canvas.width, atlas.canvas.height) },
        uReflFade: { value: 1 },
        uCloseFocus: { value: 0 },
      };

      const basePlane = new THREE.PlaneGeometry(1, 1, 2, 1);
      disposers.push(() => basePlane.dispose());
      const geometry = new THREE.InstancedBufferGeometry();
      disposers.push(() => geometry.dispose());
      geometry.setIndex(basePlane.index);
      geometry.setAttribute('position', basePlane.getAttribute('position'));
      geometry.setAttribute('uv', basePlane.getAttribute('uv'));
      const four = new Set(['iUV', 'iShape', 'iFrom', 'iColor', 'iMeta']);
      for (const [name, array] of Object.entries(flower.attributes)) {
        geometry.setAttribute(name, new THREE.InstancedBufferAttribute(array, four.has(name) ? 4 : 3));
      }
      geometry.instanceCount = flower.count;

      const solid = new THREE.ShaderMaterial({
        uniforms, vertexShader, fragmentShader: solidFragment,
        side: THREE.DoubleSide, depthWrite: true,
      });
      disposers.push(() => solid.dispose());
      const glow = new THREE.ShaderMaterial({
        uniforms, vertexShader, fragmentShader: glowFragment,
        side: THREE.DoubleSide, transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      disposers.push(() => glow.dispose());

      const solidMesh = new THREE.Mesh(geometry, solid);
      solidMesh.frustumCulled = false; // Vertex shader generates the true positions.
      solidMesh.renderOrder = 1;
      const glowMesh = new THREE.Mesh(geometry, glow);
      glowMesh.frustumCulled = false;
      glowMesh.renderOrder = 2;
      scene.add(solidMesh, glowMesh);

      // Measure the finished flower, including the broad open petals.
      let maxY = 0, maxRadius = 0;
      const pos = flower.attributes.iPos1;
      for (let i = 0; i < pos.length; i += 3) {
        maxY = Math.max(maxY, pos[i + 1]);
        maxRadius = Math.max(maxRadius, Math.hypot(pos[i], pos[i + 2]));
      }
      const fullHeight = Math.max(6.5, maxY);
      const fullRadius = Math.max(2, maxRadius);
      const halfFov = camera.fov * DEG * 0.5;
      const tanFov = Math.tan(halfFov);

      let frame = 0, last = 0, elapsed = 0, spinElapsed = 0;
      let active = false, initialized = false, contextLost = false;
      let current = 0;
      const readProgress = () => {
        if (reduced) return 1;
        const p = settings.current.progress;
        return typeof p === 'number' && Number.isFinite(p)
          ? clamp(p, 0, 1)
          : getScrollProgress(el);
      };

      function applyPose(p: number) {
        // First the stem grows. Then the leaves unfold, a bud assembles, and
        // the 72 curved petals open in sequence. All stages are reversible.
        uniforms.uGrow.value = stage(p, 0.00, 0.49, 0.06, 1);
        uniforms.uLeaf.value = stage(p, 0.10, 0.52);
        uniforms.uLeafOpen.value = stage(p, 0.24, 0.62);
        uniforms.uAssemble.value = stage(p, 0.03, 0.77);
        uniforms.uBudScale.value = stage(p, 0.03, 0.47, 0.16, 1);
        uniforms.uBloom.value = stage(p, 0.36, 0.86);
        uniforms.uSway.value = reduced ? 0 : stage(p, 0.78, 1);
        uniforms.uTime.value = elapsed;

        // The supplied shader works in world coordinates, so orbit the camera
        // instead of changing mesh.rotation.y. The artwork therefore really turns.
        const grow = uniforms.uGrow.value;
        const bud = uniforms.uBudScale.value;
        const visibleHeight = Math.max(1.45, fullHeight * (0.14 + 0.86 * grow));
        const visibleRadius = Math.max(0.8, fullRadius * (0.35 + 0.65 * bud));
        const fitY = visibleHeight * 0.63 / tanFov;
        const fitX = visibleRadius * 1.30 / (tanFov * Math.max(0.2, camera.aspect));
        const distance = Math.max(4.3, fitY, fitX) / settings.current.zoom;
        const az = (25 + 175 * ease(p) + settings.current.rotation) * DEG +
          (reduced || settings.current.manualRotation ? 0 : spinElapsed * 0.09);
        const elev = (11 + 10 * Math.sin(Math.PI * p)) * DEG;
        const targetY = visibleHeight * 0.55;
        const panX = settings.current.zoom > 1 ? panOffset.current.x : 0;
        const panY = settings.current.zoom > 1 ? panOffset.current.y : 0;
        const targetX = Math.cos(az) * panX - Math.sin(elev) * Math.sin(az) * panY;
        const targetYWithPan = targetY + Math.cos(elev) * panY;
        const targetZ = -Math.sin(az) * panX - Math.sin(elev) * Math.cos(az) * panY;
        const pixelsToWorld = (2 * distance * tanFov) / Math.max(el.clientHeight, 1);
        panScale.current = { x: pixelsToWorld * camera.aspect, y: pixelsToWorld };
        camera.position.set(
          targetX + distance * Math.cos(elev) * Math.sin(az),
          targetYWithPan + distance * Math.sin(elev),
          targetZ + distance * Math.cos(elev) * Math.cos(az),
        );
        camera.lookAt(targetX, targetYWithPan, targetZ);
      }

      function paint() {
        if (contextLost) return;
        applyPose(current);
        renderer.render(scene, camera);
        el.setAttribute('data-scene-ready', 'true');
      }
      renderRef.current = paint;

      function render(now: number) {
        frame = 0;
        if (!active || document.hidden || contextLost) return;
        const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
        last = now;
        if (!initialized) {
          current = readProgress();
          initialized = true;
        }
        if (reduced) {
          current = 1;
        } else if (!settings.current.paused) {
          // Exponential smoothing avoids abrupt jumps on trackpad/wheel scrolling.
          const target = readProgress();
          current = THREE.MathUtils.lerp(current, target, 1 - Math.exp(-6.5 * dt));
          if (Math.abs(current - target) < 0.0002) current = target;
          elapsed += dt;
          if (!settings.current.manualRotation) spinElapsed += dt;
        }
        paint();
        if (!reduced) frame = requestAnimationFrame(render);
      }

      function start() {
        if (active && !frame && !document.hidden && !contextLost) {
          last = performance.now();
          frame = requestAnimationFrame(render);
        }
      }

      function stop() {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
      }

      function resize() {
        const width = Math.max(1, el.clientWidth);
        const height = Math.max(1, el.clientHeight);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        if (active) {
          if (!initialized) current = readProgress();
          paint();
        }
      }

      // Never intercept the wheel, pointer gestures, page scroll, or key presses.
      const observer = new IntersectionObserver(([entry]) => {
        active = !!entry?.isIntersecting;
        if (active) start(); else stop();
      }, { rootMargin: '80px' });
      const ro = new ResizeObserver(resize);
      const visibility = () => { if (document.hidden) stop(); else start(); };
      const onContextLost = (event: Event) => {
        event.preventDefault();
        contextLost = true;
        stop();
        canvas.style.display = 'none';
        if (!cleanupFallback) cleanupFallback = renderStaticFallback(el);
      };
      canvas.addEventListener('webglcontextlost', onContextLost);
      const onContextRestored = () => {
        contextLost = false;
        cleanupFallback?.();
        cleanupFallback = undefined;
        canvas.style.display = 'block';
        start();
      };
      canvas.addEventListener('webglcontextrestored', onContextRestored);

      el.appendChild(canvas);
      resize();
      observer.observe(el);
      ro.observe(el);
      document.addEventListener('visibilitychange', visibility);

      return () => {
        stop();
        renderRef.current = null;
        observer.disconnect();
        ro.disconnect();
        document.removeEventListener('visibilitychange', visibility);
        canvas.removeEventListener('webglcontextlost', onContextLost);
        canvas.removeEventListener('webglcontextrestored', onContextRestored);
        cleanupFallback?.();
        disposers.reverse().forEach(dispose => dispose());
        canvas.remove();
        el.removeAttribute('data-scene-ready');
      };
    } catch (error) {
      console.warn('Typographic flower initialization failed; using static tulip.', error);
      disposers.reverse().forEach(dispose => dispose());
      canvas.remove();
      return renderStaticFallback(el);
    }
  }, []);

  return (
    <div className="typographic-tulip-shell">
      <div
        ref={host}
        className={`glyph-artwork tulip${zoom > 1 ? ' pan-enabled' : ''}${panning ? ' panning' : ''}`}
        role="img"
        aria-label="A glowing pink flower made of I love you phrases in many languages, blooming as you scroll"
        style={{ touchAction: 'pan-y' }}
        onPointerDown={(event) => {
          if (zoom <= 1 || event.button !== 0) return;
          drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
          setPanning(true);
        }}
        onPointerMove={(event) => {
          const activeDrag = drag.current;
          if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
          const dx = event.clientX - activeDrag.x;
          const dy = event.clientY - activeDrag.y;
          activeDrag.x = event.clientX;
          activeDrag.y = event.clientY;
          panOffset.current.x -= dx * panScale.current.x;
          panOffset.current.y += dy * panScale.current.y;
          renderRef.current?.();
        }}
        onPointerUp={(event) => {
          if (!drag.current || drag.current.pointerId !== event.pointerId) return;
          drag.current = null;
          setPanning(false);
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        }}
        onPointerCancel={() => {
          drag.current = null;
          setPanning(false);
        }}
      />
      <div className="flower-zoom-controls" role="group" aria-label="Flower zoom controls">
        <button
          type="button"
          onClick={() => setZoom((value) => Math.max(MIN_ZOOM, value - ZOOM_STEP))}
          disabled={zoom <= MIN_ZOOM}
          aria-label="Zoom out"
          title="Zoom out"
        >
          <ZoomOut size={15} />
        </button>
        <output aria-live="polite">{Math.round(zoom * 100)}%</output>
        <button
          type="button"
          onClick={() => setZoom((value) => Math.min(MAX_ZOOM, value + ZOOM_STEP))}
          disabled={zoom >= MAX_ZOOM}
          aria-label="Zoom in"
          title="Zoom in"
        >
          <ZoomIn size={15} />
        </button>
        <button
          type="button"
          onClick={() => { setZoom(1); panOffset.current = { x: 0, y: 0 }; }}
          disabled={zoom === 1}
          aria-label="Reset zoom"
          title="Reset zoom"
        >
          <RotateCcw size={14} />
        </button>
      </div>
      <div className="flower-rotation-controls" role="group" aria-label="Flower rotation controls">
        <button
          type="button"
          onClick={() => updateRotation(0)}
          disabled={rotation === 0 && !manualRotation}
          aria-label="Reset rotation"
          title="Reset rotation"
        >
          <RotateCcw size={14} />
        </button>
        <input
          type="range"
          min="-180"
          max="180"
          step="1"
          value={rotation}
          onChange={(event) => updateRotation(Number(event.currentTarget.value))}
          aria-label="Rotate flower"
          title="Rotate flower"
        />
        <output aria-live="polite">{rotation > 0 ? `+${rotation}` : rotation}°</output>
      </div>
    </div>
  );
}

export default TypographicTulip;
