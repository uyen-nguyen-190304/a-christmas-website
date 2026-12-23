import { useEffect, useRef } from 'react';
export function Atmosphere({ paused }: { paused: boolean }) {
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=> {
    const el=ref.current;if(!el)return;const ctx=el.getContext('2d');if(!ctx)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame=0,last=0,time=0;
    const resize=()=>{el.width=innerWidth;el.height=innerHeight;};resize();window.addEventListener('resize',resize);
    const colors=getComputedStyle(document.documentElement);
    const snow=colors.getPropertyValue('--art-ivory'),gold=colors.getPropertyValue('--art-gold');
    const draw=(now:number)=> {
      time+=Math.min((now-last)/1000,.05);last=now;ctx.clearRect(0,0,el.width,el.height);
      for(let i=0;i<(innerWidth<700?28:65);i++) {
        const x=((Math.sin(i*73.17)*.5+.5)*el.width+Math.sin(time*.2+i)*15),y=((i*137.91+time*(5+i%5))%el.height);
        ctx.globalAlpha=.16+(i%4)*.1;ctx.fillStyle=i%13===0?gold:snow;
        if(i%13===0){ctx.font='9px monospace';ctx.fillText('+',x,y);}else{ctx.beginPath();ctx.arc(x,y,i%7===0?1.1:.6,0,Math.PI*2);ctx.fill();}
      }
      if(!reduced&&!paused&&!document.hidden)frame=requestAnimationFrame(draw);
    };
    const visibility=()=>{cancelAnimationFrame(frame);if(!document.hidden){last=performance.now();frame=requestAnimationFrame(draw);}};
    document.addEventListener('visibilitychange',visibility);frame=requestAnimationFrame(draw);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility);};
  },[paused]);
  return <canvas className="atmosphere" ref={ref} aria-hidden="true"/>;
}
