import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { alphabet, treePoints, tulipPoints, bouquetPoints, type GlyphPoint } from './geometry';

type Kind = 'tree' | 'tulip' | 'bouquet';
export function GlyphArtwork({ kind, paused = false }: { kind: Kind; paused?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const pause = useRef(paused);
  useEffect(() => { pause.current = paused; }, [paused]);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const mobile = window.innerWidth < 700;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const points = kind === 'tree' ? treePoints(mobile ? .55 : 1) : kind === 'tulip' ? tulipPoints(mobile ? .55 : 1) : bouquetPoints(mobile ? .48 : .8);
    const canvas = document.createElement('canvas');
    const colorCanvas = document.createElement('canvas'); colorCanvas.width = colorCanvas.height = 1;
    const cc = colorCanvas.getContext('2d')!;
    const style = getComputedStyle(document.documentElement);
    const palette = Object.fromEntries(['sage', 'pink', 'ivory', 'gold'].map((key) => {
      cc.fillStyle = style.getPropertyValue(`--art-${key}`).trim(); cc.fillRect(0, 0, 1, 1);
      const pixel = cc.getImageData(0, 0, 1, 1).data;
      return [key, new THREE.Color(`rgb(${pixel[0]},${pixel[1]},${pixel[2]})`)];
    })) as Record<GlyphPoint['color'], THREE.Color>;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' }); }
    catch { drawFallback(el, points, palette, kind); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    el.appendChild(canvas);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(39, 1, .1, 40);
    camera.position.set(0, kind === 'tree' ? .25 : -.1, kind === 'bouquet' ? 10 : 8.7);
    const atlas = document.createElement('canvas'); atlas.width = atlas.height = 512;
    const ctx = atlas.getContext('2d')!;
    ctx.font = '44px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 64; i++) ctx.fillText(alphabet[i % alphabet.length] ?? '*', (i % 8) * 64 + 32, Math.floor(i / 8) * 64 + 32);
    const texture = new THREE.CanvasTexture(atlas);
    texture.minFilter = THREE.LinearFilter; texture.magFilter = THREE.LinearFilter;
    const geometry = new THREE.BufferGeometry();
    const positions: number[] = [], colors: number[] = [], glyphs: number[] = [], sizes: number[] = [];
    points.forEach((p) => { positions.push(p.x, p.y, p.z); colors.push(...palette[p.color].toArray()); glyphs.push(p.glyph); sizes.push(p.size); });
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute('glyph', new THREE.Float32BufferAttribute(glyphs, 1));
    geometry.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1));
    const material = new THREE.ShaderMaterial({
      uniforms: { atlas: { value: texture }, height: { value: 700 }, time: { value: 0 } },
      vertexShader: `attribute float glyph; attribute float size; attribute vec3 color; varying vec3 vColor; varying float vGlyph; uniform float height; uniform float time;
      void main(){vec3 p=position; p.x+=sin(time*.45+position.y*1.5)*.012; vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(size*height*2.1/-mv.z,2.,22.);vColor=color*(.5+.5*smoothstep(-1.8,1.8,position.z));vGlyph=glyph;}`,
      fragmentShader: `uniform sampler2D atlas; varying vec3 vColor; varying float vGlyph;
      void main(){vec2 cell=vec2(mod(vGlyph,8.),7.-floor(vGlyph/8.));vec2 uv=(cell+vec2(gl_PointCoord.x,1.-gl_PointCoord.y))/8.;float a=texture2D(atlas,uv).a;if(a<.06)discard;gl_FragColor=vec4(pow(vColor,vec3(.4545)),a*.78);}`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const object = new THREE.Points(geometry, material); scene.add(object);
    let frame = 0, active = false, last = 0, time = 0;
    function render(now: number) {
      frame = 0;
      if (!active || document.hidden) return;
      const delta = Math.min((now-last)/1000, .05); last = now;
      if (!reduced && !pause.current) time += delta;
      object.rotation.y = kind === 'tree' ? time * .095 : Math.sin(time * .1) * .28 + .2;
      material.uniforms['time']!.value = time;
      if (kind === 'tulip' && !reduced) {
        const bounds = el!.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, -bounds.top / window.innerHeight));
        object.scale.setScalar(1 + progress * .23);
      }
      renderer.render(scene, camera); el!.setAttribute('data-scene-ready', 'true');
      if (!reduced) frame = requestAnimationFrame(render);
    }
    function start() { if (active && !frame) { last = performance.now(); frame = requestAnimationFrame(render); } }
    function resize() {
      const width = el!.clientWidth, height = el!.clientHeight;
      renderer.setSize(width, height); camera.aspect = width / Math.max(height, 1); camera.updateProjectionMatrix();
      // Keep the entire flower and tree visible in a narrow composition.
      camera.position.z = Math.max(kind === 'bouquet' ? 9.8 : 8.7, (kind === 'tree' ? 2.15 : 2.4) / Math.tan(39 * Math.PI / 360) / camera.aspect);
      material.uniforms['height']!.value = height * renderer.getPixelRatio();
      if (active) { renderer.render(scene, camera); el!.setAttribute('data-scene-ready', 'true'); }
    }
    const observer = new IntersectionObserver(([entry]) => { active = Boolean(entry?.isIntersecting); if (active) start(); else { cancelAnimationFrame(frame); frame = 0; } }, { rootMargin: '100px' }); observer.observe(el);
    const ro = new ResizeObserver(resize); ro.observe(el); resize();
    const visibility = () => { if (document.hidden) { cancelAnimationFrame(frame); frame=0; } else start(); };
    document.addEventListener('visibilitychange', visibility);
    return () => { observer.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', visibility); cancelAnimationFrame(frame); geometry.dispose(); material.dispose(); texture.dispose(); renderer.dispose(); canvas.remove(); };
  }, [kind]);
  return <div ref={host} className={`glyph-artwork ${kind}`} role="img" aria-label={kind === 'tree' ? 'A slowly turning Christmas tree made of luminous green characters and golden stars' : kind === 'tulip' ? 'A three-dimensional pink tulip formed from the words I love you and always' : 'Three luminous pink typographic tulips in a bouquet'} />;
}
function drawFallback(el: HTMLElement, points: GlyphPoint[], palette: Record<GlyphPoint['color'], THREE.Color>, kind: Kind) {
  const canvas = document.createElement('canvas'); canvas.width = 800; canvas.height = 900;
  const ctx = canvas.getContext('2d')!; ctx.font = '8px monospace';
  const scale = kind === 'bouquet' ? 115 : 135;
  [...points].sort((a,b) => a.z-b.z).forEach(p => { ctx.fillStyle = `#${palette[p.color].getHexString()}`; ctx.globalAlpha = .5 + (p.z+2)*.1; ctx.fillText(alphabet[p.glyph] ?? '*',400+p.x*scale,450-p.y*scale); });
  el.appendChild(canvas); el.setAttribute('data-scene-ready','true');
}
export function ChristmasTree({ paused = false }: { paused?: boolean }) { return <GlyphArtwork kind="tree" paused={paused} />; }
export function TypographicTulip({ paused = false }: { paused?: boolean }) { return <GlyphArtwork kind="tulip" paused={paused} />; }
export function FlowerBouquet({ paused = false }: { paused?: boolean }) { return <GlyphArtwork kind="bouquet" paused={paused} />; }
