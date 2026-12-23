import { useCallback, useEffect, useRef, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { christmas } from '@/config/christmas';

function AsciiPhoto({ photo, reveal }: { photo: typeof christmas.gallery[number]; reveal: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [manualFlip, setManualFlip] = useState<boolean | null>(null);
  const flipped = manualFlip ?? hovered;
  useEffect(() => {
    const el = canvas.current; if (!el) return;
    const image = new Image(); image.crossOrigin = 'anonymous';
    image.onload = () => {
      const sample = document.createElement('canvas'); sample.width = 66; sample.height = 54;
      const context = sample.getContext('2d')!;
      // Center-crop the same photograph that appears beneath the text.
      const targetAspect = sample.width / sample.height;
      const imageAspect = image.width / image.height;
      const sourceWidth = imageAspect > targetAspect ? image.height * targetAspect : image.width;
      const sourceHeight = imageAspect > targetAspect ? image.height : image.width / targetAspect;
      context.drawImage(
        image,
        (image.width - sourceWidth) / 2,
        (image.height - sourceHeight) / 2,
        sourceWidth,
        sourceHeight,
        0,
        0,
        sample.width,
        sample.height,
      );
      try {
        const pixels = context.getImageData(0,0,sample.width,sample.height).data;
        el.width = 880; el.height = 720;
        const paint = el.getContext('2d')!; paint.font = 'bold 13px monospace'; paint.textAlign = 'center'; paint.textBaseline = 'middle';
        const palette = getComputedStyle(document.documentElement);
        const chars = ' .,:;!+*#%@';
        const cellWidth = el.width / sample.width;
        const cellHeight = el.height / sample.height;
        for (let y=0;y<sample.height;y++) for (let x=0;x<sample.width;x++) {
          const index=(y*sample.width+x)*4;
          const rawLight=((pixels[index]??0)*.2126+(pixels[index+1]??0)*.7152+(pixels[index+2]??0)*.0722)/255;
          const contrast=Math.max(0,Math.min(1,(rawLight-.08)/.82));
          if(contrast<.08)continue;
          const light=Math.pow(contrast,.82);
          paint.fillStyle=palette.getPropertyValue(light>.78 ? '--art-ivory' : light>.48 ? '--art-pink' : '--art-sage');
          paint.globalAlpha=.82+light*.18;
          paint.fillText(chars[Math.round(light*(chars.length-1))]??'.',x*cellWidth+cellWidth/2,y*cellHeight+cellHeight/2);
        }
        paint.globalAlpha=1;
        setLoaded(true);
      } catch { setFailed(true); }
    };
    image.onerror=()=>setFailed(true); image.src=photo.src;
    return () => { image.onload=null; image.onerror=null; };
  }, [photo.src]);
  return <figure className="memory" style={{ '--reveal': failed ? 1 : reveal } as React.CSSProperties}>
    <button
      type="button"
      className={`memory-flip${flipped ? ' is-flipped' : ''}`}
      onPointerEnter={(event) => { if(event.pointerType==='mouse'){setManualFlip(null);setHovered(true);} }}
      onPointerLeave={(event) => { if(event.pointerType==='mouse')setHovered(false); }}
      onClick={() => setManualFlip((value) => !(value ?? hovered))}
      aria-label={flipped ? 'Show ASCII art' : `Show original photo: ${photo.alt}`}
      aria-pressed={flipped}
    >
      <span className="memory-flip-inner">
        <span className="memory-image memory-front" aria-hidden="true">
          <canvas ref={canvas} data-ascii-ready={loaded ? "true" : "false"} style={{ opacity: loaded ? 1 : 0 }} />
        </span>
        <span className="memory-image memory-back" aria-hidden="true">
          <img src={photo.src} alt="" loading="lazy" />
        </span>
      </span>
    </button>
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
    <p className="gallery-note eyebrow">I'M GLAD IT'S YOU. IT'S ALWAYS BEEN YOU.</p>
  </div>;
}
