import { useCallback, useEffect, useRef, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { christmas } from '@/config/christmas';

function AsciiPhoto({ photo, reveal }: { photo: typeof christmas.gallery[number]; reveal: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const el = canvas.current; if (!el) return;
    const image = new Image(); image.crossOrigin = 'anonymous';
    image.onload = () => {
      const sample = document.createElement('canvas'); sample.width = 110; sample.height = 90;
      const context = sample.getContext('2d')!;
      // Center-crop the same photograph that appears beneath the text.
      const sourceWidth = image.height * 1.22;
      context.drawImage(image, (image.width-sourceWidth)/2, 0, sourceWidth, image.height,0,0,110,90);
      try {
        const pixels = context.getImageData(0,0,110,90).data;
        el.width = 880; el.height = 720;
        const paint = el.getContext('2d')!; paint.font = '9px monospace'; paint.textBaseline = 'top';
        const palette = getComputedStyle(document.documentElement);
        const chars = ' .,:;i!+*oO#@';
        for (let y=0;y<90;y++) for (let x=0;x<110;x++) {
          const index=(y*110+x)*4, light=((pixels[index]??0)*.2126+(pixels[index+1]??0)*.7152+(pixels[index+2]??0)*.0722)/255;
          paint.fillStyle=palette.getPropertyValue(light>.67 ? '--art-ivory' : x%17===0 ? '--art-pink' : '--art-sage');
          paint.globalAlpha=.38+light*.62;
          paint.fillText(chars[Math.floor(light*(chars.length-1))]??'.',x*8,y*8);
        }
        setLoaded(true);
      } catch { setFailed(true); }
    };
    image.onerror=()=>setFailed(true); image.src=photo.src;
    return () => { image.onload=null; image.onerror=null; };
  }, [photo.src]);
  return <figure className="memory" style={{ '--reveal': failed ? 1 : reveal } as React.CSSProperties}>
    <div className="memory-image">
      <img src={photo.src} alt={photo.alt} loading="lazy" />
      <canvas ref={canvas} data-ascii-ready={loaded ? "true" : "false"} aria-hidden="true" style={{ opacity: loaded ? 1-reveal : 0 }} />
    </div>
    <figcaption><span className="eyebrow">{photo.date}</span><p>{photo.caption}</p></figcaption>
  </figure>;
}
export function AsciiGallery() {
  const [ref, api] = useEmblaCarousel({ align: 'center', startIndex: 1, containScroll: false });
  const [reveals, setReveals] = useState<number[]>([0,1,0,0]);
  const [index, setIndex] = useState(1);
  const [canPrevious, setCanPrevious] = useState(true), [canNext, setCanNext] = useState(true);
  const update = useCallback(() => {
    if (!api) return;
    const bounds=api.rootNode().getBoundingClientRect(), center=bounds.left+bounds.width/2;
    setReveals(api.slideNodes().map(node=> {const b=node.getBoundingClientRect();return Math.max(0,1-Math.abs(b.left+b.width/2-center)/(b.width*.82));}));
    setIndex(api.selectedScrollSnap()); setCanPrevious(api.canScrollPrev()); setCanNext(api.canScrollNext());
  },[api]);
  useEffect(()=> { if(!api)return; update(); api.on('scroll',update).on('select',update).on('reInit',update); return()=> {api.off('scroll',update).off('select',update).off('reInit',update);}; },[api,update]);
  return <div className="gallery" role="region" aria-roledescription="carousel" aria-label="Our memories in 2026" onKeyDown={event=> {if(event.key==='ArrowLeft'){event.preventDefault();api?.scrollPrev();}if(event.key==='ArrowRight'){event.preventDefault();api?.scrollNext();}}}>
    <div ref={ref} className="gallery-viewport" tabIndex={0} aria-label="Swipe or use the arrow keys to explore our memories">
      <div className="gallery-track">{christmas.gallery.map((photo,i)=><div className="gallery-slide" key={`${photo.date}-${i}`} role="group" aria-label={`Memory ${i+1} of ${christmas.gallery.length}`}><AsciiPhoto photo={photo} reveal={reveals[i]??0}/></div>)}</div>
    </div>
    <div className="gallery-controls">
      <button onClick={()=>api?.scrollPrev()} disabled={!canPrevious} aria-label="Previous memory"><ArrowLeft size={17}/></button>
      <span aria-live="polite">{String(index+1).padStart(2,'0')} <span className="quiet">/ {String(christmas.gallery.length).padStart(2,'0')}</span></span>
      <button onClick={()=>api?.scrollNext()} disabled={!canNext} aria-label="Next memory"><ArrowRight size={17}/></button>
    </div>
    <p className="gallery-note eyebrow">A FEW MOMENTS. A WHOLE WORLD.</p>
  </div>;
}
