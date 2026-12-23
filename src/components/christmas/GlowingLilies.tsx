/**
 * GlowingLilies.tsx
 * Browser adaptation of glowing_lilies.py by @diamondart.dev (user-supplied).
 * Preserves the two six-petalled lilies, closed bud, curved greenery, ASCII
 * light accumulation, flowing smoke and soft glow. Growth and animated sway are new.
 *
 * Only dependency: React. No Three.js, Pygame, remote assets or page CSS.
 * The canvas is transparent and inherits --art-pink, --art-sage and
 * --art-ivory from your existing Christmas website.
 */
import { useEffect, useRef } from 'react';

type V3 = [number, number, number];
type RGB = [number, number, number];
type Palette = { pink: RGB; sage: RGB; ivory: RGB; gold: RGB };
type Part = 'petal' | 'green' | 'stamen' | 'anther' | 'bud' | 'fiber';
type Mode = 'head' | 'reveal' | 'leaf' | 'bud';
type Sample = {
  closed: V3; open: V3; color: RGB;
  area: number; t: number; part: Part; seed: number;
};
type Batch = { points: Sample[]; origin: V3; mode: Mode; start: number; end: number; phase: number };
type LilySpec = { x: number; y: number; z: number; axis: V3; size: number; spin: number; stamenAxis: V3 };

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const ROOT: V3 = [.10, 0, -.04];
const DEFAULT_PALETTE: Palette = {
  pink: [217, 155, 180], sage: [147, 182, 154], ivory: [232, 221, 200], gold: [220, 199, 144],
};
const LILIES: LilySpec[] = [
  { x:.53, y:.59, z:0, axis:[.03,.62,.78], size:.52, spin:8, stamenAxis:[.03,.74,.67] },
  { x:.29, y:1.13, z:.06, axis:[-.50,.42,.75], size:.49, spin:22, stamenAxis:[-.40,.55,.73] },
];
const PETAL_PROFILE = [
  [24,42.87,61.74,80.69,101.64,126.47],
  [27.85,48.65,67.52,88.39,111.26,136.1],
];
const CLOSED_PROFILE = [[6,11,13,6,-10,-27],[9,13,15,8,-8,-24]];
const STEMS: { xy:[number,number][]; radius:number }[] = [
  {xy:[[.53,.59],[.56,.98],[.60,1.38],[.61,1.84]],radius:.010},
  {xy:[[.29,1.13],[.44,1.36],[.56,1.58],[.59,1.84]],radius:.009},
  {xy:[[.69,1.31],[.68,1.47],[.65,1.64],[.62,1.84]],radius:.008},
];
const LEAVES: { xy:[number,number][]; width:number; twist:number; depth:number; delay:number }[] = [
  {xy:[[.55,.84],[.68,.76],[.82,.71],[.95,.62]],width:.034,twist:60,depth:-.02,delay:.29},
  {xy:[[.58,1.34],[.72,1.24],[.85,1.16],[.97,1.03]],width:.030,twist:-50,depth:.02,delay:.15},
  {xy:[[.56,1.50],[.43,1.43],[.30,1.37],[.17,1.24]],width:.030,twist:40,depth:.03,delay:.11},
  {xy:[[.60,1.64],[.68,1.50],[.78,1.42],[.90,1.36]],width:.024,twist:-30,depth:.04,delay:.07},
];
const FIBER_TARGETS: [number,number][] = [[.53,.64],[.33,1.17],[.69,1.31],[.93,.63],[.96,1.04],[.12,1.30],[.10,.92],[.88,.90],[.42,.82],[.82,1.38],[.58,.75],[.45,1.05],[.25,1.42],[.75,1.02]];
const clamp = (x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix = (a:number,b:number,t:number)=>a+(b-a)*t;
const smooth = (a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const mixRGB = (a:RGB,b:RGB,t:number):RGB=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const shade = (a:RGB,t:number):RGB=>[a[0]*t,a[1]*t,a[2]*t];
const add = (a:V3,b:V3):V3=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub = (a:V3,b:V3):V3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const scale = (a:V3,k:number):V3=>[a[0]*k,a[1]*k,a[2]*k];
const norm = (a:V3)=>Math.hypot(...a);
const unit = (a:V3):V3=>scale(a,1/Math.max(1e-8,norm(a)));
const dot = (a:V3,b:V3)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a:V3,b:V3):V3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const world = (x:number,y:number,z=0):V3=>[x-.5,1.84-y,z];
const colorString = (rgb:RGB)=>`rgb(${rgb.map(x=>Math.round(clamp(x,0,255))).join(',')})`;
function rng(seed=11) {let x=seed>>>0;return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296;};}
function bezier(p:V3[],t:number):V3 {
  const a=1-t,b0=a*a*a,b1=3*a*a*t,b2=3*a*t*t,b3=t*t*t;
  return [p[0][0]*b0+p[1][0]*b1+p[2][0]*b2+p[3][0]*b3,p[0][1]*b0+p[1][1]*b1+p[2][1]*b2+p[3][1]*b3,p[0][2]*b0+p[1][2]*b1+p[2][2]*b2+p[3][2]*b3];
}
function frame(axis:V3,spin=0):[V3,V3,V3] {
  const up=unit(axis),side=unit(cross(up,[0,0,1])),front=cross(side,up);
  const c=Math.cos(spin),s=Math.sin(spin);
  return [add(scale(side,c),scale(front,s)),up,sub(scale(front,c),scale(side,s))];
}
function transform(p:V3,f:[V3,V3,V3]):V3 {
  return [p[0]*f[0][0]+p[1]*f[1][0]+p[2]*f[2][0],p[0]*f[0][1]+p[1]*f[1][1]+p[2]*f[2][1],p[0]*f[0][2]+p[1]*f[1][2]+p[2]*f[2][2]];
}
function curveBasis(path:(t:number)=>V3,t:number):[V3,V3] {
  const tangent=unit(sub(path(clamp(t+.001)),path(clamp(t-.001))));
  const side=unit(cross(tangent,Math.abs(tangent[2])>.9?[1,0,0]:[0,0,1]));
  return [side,unit(cross(tangent,side))];
}
function profile(knots:number[]) {
  const n=240, r=new Float32Array(n+1), h=new Float32Array(n+1), a=new Float32Array(n+1);
  r[0]=.05;
  for(let i=0;i<=n;i++){
    const f=i/n*(knots.length-1),j=Math.min(knots.length-2,Math.floor(f));
    a[i]=mix(knots[j],knots[j+1],f-j)*DEG;
    if(i){r[i]=r[i-1]+Math.sin(a[i])/n;h[i]=h[i-1]+Math.cos(a[i])/n;}
  }
  return (t:number)=>{
    const f=clamp(t)*n,j=Math.min(n-1,Math.floor(f)),k=f-j;
    return [mix(r[j],r[j+1],k),mix(h[j],h[j+1],k),mix(a[j],a[j+1],k)] as V3;
  };
}
const OPEN_CURVES=PETAL_PROFILE.map(profile), CLOSED_CURVES=CLOSED_PROFILE.map(profile);

function readPalette(el:HTMLElement):Palette {
  const style=getComputedStyle(el), c=document.createElement('canvas');c.width=c.height=1;
  const ctx=c.getContext('2d');if(!ctx)return DEFAULT_PALETTE;
  const read=(key:keyof Palette):RGB=>{
    const fallback=DEFAULT_PALETTE[key],value=style.getPropertyValue(`--art-${key}`).trim();
    ctx.clearRect(0,0,1,1);ctx.fillStyle=colorString(fallback);
    if(value){
      if(CSS.supports('color',value))ctx.fillStyle=value;
      else if(CSS.supports('color',`hsl(${value})`))ctx.fillStyle=`hsl(${value})`;
    }
    ctx.fillRect(0,0,1,1);const d=ctx.getImageData(0,0,1,1).data;return [d[0],d[1],d[2]];
  };
  return {pink:read('pink'),sage:read('sage'),ivory:read('ivory'),gold:read('gold')};
}

// Sample a parametric surface, weighing points by their actual surface area.
// This reproduces the Python renderer's light splatting rather than drawing
// opaque flower-shaped meshes.
function surface(points:Sample[], nu:number,nv:number,
  open:(u:number,v:number)=>V3,closed:(u:number,v:number)=>V3,
  paint:(u:number,v:number)=>{color:RGB;light:number},
  part:Part,random:()=>number,opacity=1
) {
  const du=1/nu,dv=2/nv;
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
    const u=(i+.5)*du,v=-1+(j+.5)*dv;
    const point=open(u,v);
    const a=sub(open(Math.min(1,u+du*.5),v),open(Math.max(0,u-du*.5),v));
    const b=sub(open(u,Math.min(1,v+dv*.5)),open(u,Math.max(-1,v-dv*.5)));
    const {color,light}=paint(u,v);
    const area=norm(cross(a,b))*light*opacity;
    if(area>1e-10 && Number.isFinite(area))points.push({open:point,closed:closed(u,v),color,area,t:u,part,seed:random()});
  }
}

function petalPaint(p:Palette,u:number,v:number,phase:number) {
  const a=Math.abs(v);
  const deep=Math.exp(-(((a-.45)/.26)**2))*smooth(.12,.45,u)*smooth(1,.65,u);
  const mid=Math.exp(-((v/.07)**2))*smooth(.95,.30,u);
  const throat=smooth(.30,.04,u);
  const rim=Math.max(smooth(.82,1,a),smooth(.93,1,u));
  const vein=(.5+.5*Math.cos(Math.PI*7*v+2.5*u*Math.sign(v)))**12*smooth(.08,.30,u)*smooth(.98,.70,u);
  let color=mixRGB(p.pink,shade(p.pink,.57),deep*.62);
  color=mixRGB(color,mixRGB(p.pink,p.ivory,.34),Math.max(.6*mid,.67*vein));
  color=mixRGB(color,mixRGB(p.pink,p.ivory,.48),throat*.72);
  color=mixRGB(color,mixRGB(p.pink,p.ivory,.68),rim*.85);
  const caustic=1+.20*(.5+.5*Math.cos(TAU*4*(u*.85+v*.10)+phase))**10;
  return {color,light:(.30+.16*smooth(.2,.9,a)+.92*rim+.46*mid+.17*throat+.44*vein)*caustic};
}

function makeLily(spec:LilySpec,index:number,p:Palette,random:()=>number,quality:number):Batch {
  const origin=world(spec.x,spec.y,spec.z),f=frame(spec.axis,spec.spin*DEG),points:Sample[]=[];
  const w=(local:V3)=>add(origin,transform(scale(local,spec.size),f));
  const nu=Math.max(44,Math.round(94*quality)),nv=Math.max(17,Math.round(28*quality));
  for(let k=0;k<6;k++){
    const type=k%2,width=type?.23:.31,phi=TAU*k/6+(random()-.5)*.12,phase=random()*TAU;
    function petal(u:number,v:number,closed:boolean):V3 {
      const [r,h,theta]=(closed?CLOSED_CURVES:OPEN_CURVES)[type](u);
      const shape=Math.max(0,Math.sin(Math.PI*(.07+.93*u)**.95))**.8;
      const lift=(.17*v*v-.055*Math.exp(-((v/.16)**2)))*shape*width/.29
        +.05*Math.sin(17*u+phase+1.2*Math.sign(v))*Math.abs(v)**2.5*shape;
      const across=v*shape*width*.983*(closed?.40:1);
      const radial=r-lift*Math.cos(theta)*(closed?.38:1),height=h+lift*Math.sin(theta)*(closed?.38:1);
      return w([radial*Math.cos(phi)-across*Math.sin(phi),height,radial*Math.sin(phi)+across*Math.cos(phi)]);
    }
    surface(points,nu,nv,(u,v)=>petal(u,v,false),(u,v)=>petal(u,v,true),(u,v)=>petalPaint(p,u,v,phase),'petal',random,.70+.30*(.5+.5*Math.cos(phi-.7)));
  }
  // The source's six filaments and central pistil, including dark rose/gold anthers.
  const up=unit([dot(f[0],spec.stamenAxis),dot(f[1],spec.stamenAxis),dot(f[2],spec.stamenAxis)]),side=unit(cross(up,[0,0,1])),ahead=cross(up,side);
  for(let k=0;k<7;k++){
    const pistil=k===6,a=TAU*(k+.5)/6+(random()-.5)*.25;
    const out=add(scale(side,Math.cos(a)),scale(ahead,Math.sin(a)));
    const reach=pistil?.84:.70*(.92+random()*.13),spread=pistil?.10:.24*(.87+random()*.20);
    const b=[scale(up,.05),add(scale(up,reach*.4),scale(out,.17*spread)),add(scale(up,reach*.8),scale(out,.38*spread)),add(scale(up,reach),scale(out,spread))];
    const path=(t:number)=>bezier(b,t);
    const tubePoint=(t:number,v:number)=>{
      const [sa,na]=curveBasis(path,t),angle=(v+1)*Math.PI,rad=pistil?mix(.016,.022,t):mix(.012,.008,t);
      return w(add(path(t),add(scale(sa,Math.cos(angle)*rad),scale(na,Math.sin(angle)*rad))));
    };
    const stamenColor=mixRGB(p.ivory,p.pink,pistil?.13:.25);
    surface(points,Math.round(48*quality),8,tubePoint,(t,v)=>add(origin,scale(sub(tubePoint(t,v),origin),.28)),()=>({color:stamenColor,light:2.5}),'stamen',random);
    const tip=path(1),tangent=unit(sub(path(1),path(.88))),[sa,na]=curveBasis(path,.98);
    const antherPoint=(u:number,v:number)=>{
      const theta=v*Math.PI,along=(u-.5)*(pistil?.055:.13),radius=(pistil?.038:.016)*Math.sqrt(Math.max(0,1-(2*u-1)**2));
      return w(add(add(tip,scale(tangent,along)),add(scale(sa,Math.cos(theta)*radius),scale(na,Math.sin(theta)*radius))));
    };
    const antherColor=pistil?mixRGB(p.pink,p.ivory,.5):index===0?shade(p.pink,.50):mixRGB(shade(p.pink,.52),p.gold,.32);
    surface(points,18,12,antherPoint,(u,v)=>add(origin,scale(sub(antherPoint(u,v),origin),.25)),(u,v)=>({color:mixRGB(antherColor,p.ivory,.08+.16*(.5+.5*Math.cos(v*Math.PI))),light:2.4}),'anther',random);
  }
  return {points,origin,mode:'head',start:index===0?.35:.44,end:index===0?.85:.96,phase:index*1.7};
}

function makeBud(p:Palette,random:()=>number,quality:number):Batch {
  const origin=world(.69,1.31,.03),f=frame([.36,.90,.25]),points:Sample[]=[];
  const shape=(u:number,v:number):V3=>{
    const a=(v+1)*Math.PI,twist=a+50*DEG*u,lobes=1+.08*Math.cos(3*twist);
    const r=.098*Math.max(Math.max(0,Math.sin(Math.PI*u**1.6))**.7*lobes,.14*(1-u));
    return add(origin,transform([r*Math.cos(a),u*.56,r*Math.sin(a)],f));
  };
  surface(points,Math.round(64*quality),Math.round(34*quality),shape,shape,(u,v)=>{
    const a=(v+1)*Math.PI+50*DEG*u,seam=Math.exp(-(1+Math.cos(3*a))/.05);
    let color=mixRGB(shade(p.pink,.59),p.pink,smooth(.25,.85,u));
    color=mixRGB(color,mixRGB(p.pink,p.ivory,.60),Math.max(seam,smooth(.88,1,u)));
    color=mixRGB(color,p.sage,smooth(.14,.03,u));
    return {color,light:.83+.65*seam+.25*smooth(.86,1,u)};
  },'bud',random);
  return {points,origin,mode:'bud',start:.30,end:.68,phase:2.8};
}

function makeGreenery(p:Palette,random:()=>number,quality:number):Batch[] {
  const batches:Batch[]=[];
  STEMS.forEach((stem,index)=>{
    const points:Sample[]=[],vertices=stem.xy.map(a=>world(...a,-.04));
    // Reverse the Python head-to-root control points so the stem grows upwards.
    const path=(t:number)=>bezier(vertices,1-t);
    const tube=(u:number,v:number)=>{
      const [side,front]=curveBasis(path,u),a=(v+1)*Math.PI,r=stem.radius*mix(1.1,.83,u);
      return add(path(u),add(scale(side,Math.cos(a)*r),scale(front,Math.sin(a)*r)));
    };
    surface(points,Math.round(170*quality),12,tube,tube,(u,v)=>({color:mixRGB(p.sage,p.ivory,.13*(.5+.5*Math.cos(v*Math.PI))),light:1.35}),'green',random);
    batches.push({points,origin:ROOT,mode:'reveal',start:index*.035,end:[.35,.43,.30][index],phase:index});
  });
  LEAVES.forEach(leaf=>{
    const points:Sample[]=[],vertices=leaf.xy.map(a=>world(...a,leaf.depth)),origin=vertices[0],path=(u:number)=>bezier(vertices,u);
    const shape=(u:number,v:number)=>{
      const [side0,normal0]=curveBasis(path,u),angle=leaf.twist*DEG*u;
      const side=add(scale(side0,Math.cos(angle)),scale(normal0,Math.sin(angle)));
      const normal=sub(scale(normal0,Math.cos(angle)),scale(side0,Math.sin(angle)));
      const half=leaf.width*Math.max(0,Math.sin(Math.PI*u**.8))**.7;
      return add(path(u),add(scale(side,v*half),scale(normal,.25*Math.abs(v*half))));
    };
    surface(points,Math.round(100*quality),12,shape,shape,(u,v)=>{
      const rim=smooth(.70,1,Math.abs(v)),mid=Math.exp(-((v/.12)**2));
      return {color:mixRGB(p.sage,mixRGB(p.sage,p.ivory,.46),rim*.8),light:.75*(1+rim*.85+mid*.55)};
    },'green',random);
    batches.push({points,origin,mode:'leaf',start:leaf.delay,end:leaf.delay+.25,phase:random()*TAU});
  });
  // Fine curved illuminated filaments around the original bouquet.
  const fibers:Sample[]=[],count=Math.round(70*quality);
  for(let i=0;i<count;i++){
    const target=FIBER_TARGETS[i%FIBER_TARGETS.length],x=target[0]+(random()-.5)*.09,y=target[1]+(random()-.5)*.09,z=(random()-.5)*.15;
    const root=world(.60+(random()-.5)*.035,1.84,z),end=world(x,y,z);
    const verts=[root,world(.60+(random()-.5)*.13,1.84-(.25+random()*.40),z),world(x+(random()-.5)*.20,y+.08+random()*.22,z),end];
    const strength=.12+random()*.45,amp=.006+random()*.021,freq=1+random()*1.6,phase=random()*TAU;
    const color=random()>.68?mixRGB(p.pink,p.ivory,.28):mixRGB(p.sage,p.ivory,.20);
    const n=Math.round(155*quality);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,pos=bezier(verts,t),wave=amp*Math.sin(TAU*freq*t+phase)*Math.sin(Math.PI*t);
      pos[0]+=wave;pos[2]+=wave*.15;
      const area=norm(sub(bezier(verts,Math.min(1,t+1/n)),pos))*0.0023*strength*smooth(1,.75,t)*smooth(0,.10,t);
      fibers.push({open:pos,closed:pos,color,area,t,part:'fiber',seed:random()});
    }
  }
  batches.push({points:fibers,origin:ROOT,mode:'reveal',start:.10,end:.90,phase:0});
  return batches;
}

const RAMPS:Record<Part,string>={petal:'.,:;+*#',green:'.,:;+*',stamen:'.:+*#',anther:'.:;+*',bud:'.,:;+*#',fiber:'.:;+'};
const PARTS:Part[]=['petal','green','stamen','anther','bud','fiber'];
const KIND:Record<Part,number>={petal:0,green:1,stamen:2,anther:3,bud:4,fiber:5};
const ATLAS_CHARS='.,:;+*#=~';
const luma=(c:RGB)=>.30*c[0]+.59*c[1]+.11*c[2];

// Domain-warped fractal noise from the source's smoke() function.
// The expensive spatial noise is calculated once per size; moving phase
// shifts animate the wisps without recomputing all the octaves every frame.
function valueNoise(x:number,y:number,seed:number) {
  const i=Math.floor(x),j=Math.floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j);
  const hash=(a:number,b:number)=>{const h=Math.sin(a*127.1+b*311.7+seed*74.7)*43758.5453;return h-Math.floor(h);};
  return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v);
}
function fbm(x:number,y:number,octaves:number,seed:number) {
  let total=0,amp=.5,norm=0;
  for(let k=0;k<octaves;k++){total+=amp*valueNoise(x,y,seed+k);norm+=amp;x=x*2.03+1.7;y=y*2.03+9.2;amp*=.5;}
  return total/norm;
}
type SmokeField = {
  a:Float32Array;b:Float32Array;gateA:Float32Array;gateB:Float32Array;
  density:Float32Array;tint:Float32Array;phase:Float32Array;light:Float32Array;
};
function makeSmokeField(cols:number,rows:number,cw:number,ch:number,scalePx:number,ox:number,oy:number):SmokeField {
  const n=cols*rows,arr=()=>new Float32Array(n);
  const field:SmokeField={a:arr(),b:arr(),gateA:arr(),gateB:arr(),density:arr(),tint:arr(),phase:arr(),light:arr()};
  const angle=1.7136,c=Math.cos(angle),ss=Math.sin(angle);
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const i=row*cols+col;
    // Match the Python composition's coordinates (y points down).
    const x=.5+((col+.5)*cw-ox)/scalePx;
    const y=1.84- (oy-(row+.5)*ch)/scalePx;
    const w1=fbm(x*1.6,y*1.6,4,21),w2=fbm(x*1.6+5.2,y*1.6+1.3,4,23);
    const n0=fbm(x*1.8+1.4*w1,y*.7+1.2*w2,5,25),n1=fbm(x*2.4+1.6*w2,y*.55-.8*w1,4,29);
    const q1=fbm(x*2,y*2,3,31)-.5,q2=fbm(x*2+3.3,y*2,3,37)-.5;
    const r0=fbm(x*3+2*w2,y*2.4,3,45),r1=fbm(x*3.6,y*3+2*w1,3,47);
    const density=smooth(.18,.58,fbm(x*1.1+.6*w1,y*.8,4,41));
    // Broad light around both open lilies and their bud. Fade to transparent
    // at the component edges so the effect never becomes a rectangular panel.
    const aura=clamp(.88*Math.exp(-(((x-.53)/.52)**2+((y-.56)/.58)**2))
      +.72*Math.exp(-(((x-.29)/.52)**2+((y-1.10)/.53)**2))
      +.38*Math.exp(-(((x-.69)/.35)**2+((y-1.05)/.43)**2)));
    const border=smooth(-.08,.13,x)*smooth(1.08,.88,x)
      *smooth(-.12,.13,y)*smooth(1.86,1.47,y);
    const envelope=(1.55*aura**.8*smooth(1.95,1.4,y)+.25*smooth(.5,0,y))*border;
    field.a[i]=TAU*4*n0+1.2*(q1*c+q2*ss)-angle;
    field.b[i]=TAU*12*n1+.8*(q2*c-q1*ss)-2*angle;
    field.gateA[i]=smooth(.25,.95,.5+.5*Math.cos(TAU*2*r0+angle));
    field.gateB[i]=smooth(.25,.95,.5+.5*Math.cos(TAU*2*r1-angle));
    field.density[i]=density*envelope;
    field.tint[i]=smooth(.35,.65,fbm(x*2+9,y*2,3,43));
    field.phase[i]=y*1.6+x*.9+w1*1.2;
  }
  return field;
}


// Exported for the standalone preview; the React component below owns this
// renderer in the actual website.
export class LilyRenderer {
  private ctx:CanvasRenderingContext2D;
  private glowCanvas:HTMLCanvasElement;
  private glowCtx:CanvasRenderingContext2D;
  private smokeCanvas:HTMLCanvasElement;
  private smokeCtx:CanvasRenderingContext2D;
  private smoke:SmokeField|null=null;
  private smokeTime=-Infinity;private smokeFade=-1;private smokeGain=-1;
  private glyphCanvas:HTMLCanvasElement;
  private glyphCtx:CanvasRenderingContext2D;
  private glyphW=1;private glyphH=1;
  private glyphBases:RGB[]=[];
  private batches:Batch[];
  private width=1;private height=1;private dpr=1;private cols=1;private rows=1;
  private cellW=4;private cellH=6;private scalePx=1;private offsetX=0;private offsetY=0;
  private energy=new Float32Array(1);private red=new Float32Array(1);private green=new Float32Array(1);private blue=new Float32Array(1);
  private kinds=new Uint8Array(1);private dominant=new Float32Array(1);
  private frontE=new Float32Array(1);private frontR=new Float32Array(1);private frontG=new Float32Array(1);private frontB=new Float32Array(1);private frontKind=new Uint8Array(1);
  private glowImage:ImageData|null=null;
  private stars:{x:number;y:number;z:number;phase:number;strength:number}[]=[];
  private sparklePoints:{sample:Sample;batch:Batch}[]=[];
  private palette:Palette;
  readonly pointCount:number;

  constructor(private canvas:HTMLCanvasElement,palette:Palette=DEFAULT_PALETTE,quality=1,createSurface=()=>document.createElement('canvas')){
    const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)throw new Error('Canvas 2D unavailable');
    this.ctx=ctx;this.palette=palette;
    this.glowCanvas=createSurface();const glow=this.glowCanvas.getContext('2d');if(!glow)throw new Error('Glow canvas unavailable');this.glowCtx=glow;
    this.smokeCanvas=createSurface();const smoke=this.smokeCanvas.getContext('2d');if(!smoke)throw new Error('Smoke canvas unavailable');this.smokeCtx=smoke;
    this.glyphCanvas=createSurface();const glyph=this.glyphCanvas.getContext('2d');if(!glyph)throw new Error('Glyph atlas unavailable');this.glyphCtx=glyph;
    this.glyphBases=[palette.pink,palette.sage,mixRGB(palette.ivory,palette.pink,.17),mixRGB(shade(palette.pink,.58),palette.gold,.16)];
    const random=rng(11);
    const heads=LILIES.map((spec,i)=>makeLily(spec,i,palette,random,quality));
    this.batches=[...makeGreenery(palette,random,quality),makeBud(palette,random,quality),...heads];
    this.pointCount=this.batches.reduce((n,b)=>n+b.points.length,0);
    for(let i=0;i<50;i++){
      const batch=heads[i%heads.length],sample=batch.points[Math.floor(random()*batch.points.length)];
      this.sparklePoints.push({sample,batch});
    }
    for(let i=0;i<32;i++)this.stars.push({x:(random()-.5)*.99,y:.23+random()*1.48,z:(random()-.5)*.2,phase:random()*TAU,strength:.12+random()*.65});
  }
  resize(width:number,height:number,dpr=1){
    if(this.glowImage&&width===this.width&&height===this.height&&clamp(dpr,1,1.6)===this.dpr)return;
    this.width=Math.max(1,width);this.height=Math.max(1,height);this.dpr=clamp(dpr,1,1.6);
    this.canvas.width=Math.max(1,Math.round(width*this.dpr));this.canvas.height=Math.max(1,Math.round(height*this.dpr));
    const glyph=clamp(Math.min(width/85,height/103),5.3,7.4);
    this.cellW=glyph*.61;this.cellH=glyph*.94;
    this.cols=Math.max(1,Math.floor(width/this.cellW));this.rows=Math.max(1,Math.floor(height/this.cellH));
    this.cellW=width/this.cols;this.cellH=height/this.rows;
    this.scalePx=Math.min(width/1.18,height/1.88);
    this.offsetX=width/2;this.offsetY=(height+1.78*this.scalePx)/2;
    const n=this.cols*this.rows;
    this.energy=new Float32Array(n);this.red=new Float32Array(n);this.green=new Float32Array(n);this.blue=new Float32Array(n);
    this.kinds=new Uint8Array(n);this.dominant=new Float32Array(n);
    this.frontE=new Float32Array(n);this.frontR=new Float32Array(n);this.frontG=new Float32Array(n);this.frontB=new Float32Array(n);this.frontKind=new Uint8Array(n);
    this.glowCanvas.width=this.cols;this.glowCanvas.height=this.rows;
    this.glowImage=this.glowCtx.createImageData(this.cols,this.rows);
    this.smokeCanvas.width=Math.max(1,Math.round(width));this.smokeCanvas.height=Math.max(1,Math.round(height));
    this.smoke=makeSmokeField(this.cols,this.rows,this.cellW,this.cellH,this.scalePx,this.offsetX,this.offsetY);
    this.smokeTime=-Infinity;this.smokeFade=-1;this.smokeGain=-1;
    // Rasterize glyphs once, like the source's Pygame atlas. The animation
    // blits these small sprites instead of laying out thousands of text runs.
    this.glyphW=Math.ceil(this.cellW*this.dpr*1.5);
    this.glyphH=Math.ceil(this.cellH*this.dpr*1.4);
    this.glyphCanvas.width=this.glyphW*ATLAS_CHARS.length;
    this.glyphCanvas.height=this.glyphH*12*this.glyphBases.length;
    const g=this.glyphCtx;
    g.font=`bold ${this.cellH*this.dpr*1.05}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    g.textAlign='center';g.textBaseline='middle';
    for(let family=0;family<this.glyphBases.length;family++)for(let level=0;level<12;level++){
      const amount=level/11;
      const color=amount<.73?shade(this.glyphBases[family],mix(.42,1,amount/.73)):mixRGB(this.glyphBases[family],this.palette.ivory,(amount-.73)/.27*.62);
      g.fillStyle=colorString(color);
      for(let i=0;i<ATLAS_CHARS.length;i++)g.fillText(ATLAS_CHARS[i],(i+.5)*this.glyphW,(family*12+level+.5)*this.glyphH);
    }
  }
  private splat(gx:number,gy:number,energy:number,color:RGB,kind:number){
    const x0=Math.floor(gx),y0=Math.floor(gy),dx=gx-x0,dy=gy-y0;
    for(let j=0;j<2;j++)for(let i=0;i<2;i++){
      const x=x0+i,y=y0+j;if(x<0||y<0||x>=this.cols||y>=this.rows)continue;
      const a=energy*(i?dx:1-dx)*(j?dy:1-dy);if(a<.0007)continue;
      const n=y*this.cols+x;
      if(kind===2||kind===3){
        this.frontE[n]+=a;this.frontR[n]+=a*color[0];this.frontG[n]+=a*color[1];this.frontB[n]+=a*color[2];
        if(kind===3)this.frontKind[n]=1;
      }
      this.energy[n]+=a;this.red[n]+=a*color[0];this.green[n]+=a*color[1];this.blue[n]+=a*color[2];
      if(a>this.dominant[n]){this.dominant[n]=a;this.kinds[n]=kind;}
    }
  }
  // Background smoke is rendered into a separate cached transparent layer.
  // The source's warped noise, veil, edge and wisp masks drift independently.
  private drawSmoke(progress:number,time:number,intensity:number) {
    const field=this.smoke;if(!field||intensity<=0)return;
    const gain=clamp(intensity,0,1.6);
    const fade=.20+.80*smooth(.02,.66,progress);
    const w=this.width,h=this.height,ctx=this.smokeCtx;
    if(Math.abs(time-this.smokeTime)>.085||Math.abs(fade-this.smokeFade)>.035||gain!==this.smokeGain) {
      this.smokeTime=time;this.smokeFade=fade;this.smokeGain=gain;
      ctx.clearRect(0,0,w,h);
      const img=this.glowImage!,data=img.data,base=this.palette.pink,ivory=this.palette.ivory;
      for(let n=0;n<field.light.length;n++){
        const phase=field.phase[n];
        const a=field.a[n]+time*.25+.25*Math.sin(time*.28+phase);
        const b=field.b[n]-time*.40+.32*Math.sin(time*.35+phase*1.7);
        const wave=.5+.5*Math.cos(a);
        const veil=(.5+.5*field.gateA[n])*smooth(.50,.95,wave);
        const edge=(.3+.7*field.gateA[n])*Math.exp(-(((wave-.55)/.085)**2));
        const wisp=(.2+.8*veil)*field.gateB[n]*(.5+.5*Math.cos(b))**10;
        const light=clamp(field.density[n]*(.32*veil+.80*edge+.73*wisp+.025)*gain*fade);
        field.light[n]=light;
        const i=n*4,tint=.10+.17*field.tint[n]+.20*clamp(edge+wisp);
        data[i]=mix(base[0]*.80,ivory[0],tint);
        data[i+1]=mix(base[1]*.67,ivory[1],tint);
        data[i+2]=mix(base[2]*.76,ivory[2],tint);
        data[i+3]=Math.round(95*light);
      }
      this.glowCtx.putImageData(img,0,0);
      ctx.save();ctx.imageSmoothingEnabled=true;
      ctx.globalAlpha=.62;ctx.filter='blur(11px)';ctx.drawImage(this.glowCanvas,0,0,w,h);
      ctx.filter='blur(2px)';ctx.globalAlpha=.56;ctx.drawImage(this.glowCanvas,0,0,w,h);
      ctx.filter='none';ctx.globalAlpha=.32;ctx.drawImage(this.glowCanvas,0,0,w,h);ctx.restore();
      // Very faint ASCII characters trace the smoke's brighter currents.
      // Its texture is deliberately less dense/bright than the petal glyphs.
      const dw=this.glyphW/this.dpr,dh=this.glyphH/this.dpr;
      for(let n=0;n<field.light.length;n++){
        const light=field.light[n];if(light<.10)continue;
        const ch=light>.66?'~':light>.43?':':light>.24?',':'.';
        const column=ATLAS_CHARS.indexOf(ch);
        const level=Math.min(8,Math.round(1+light*7));
        const x=(n%this.cols+.5)*this.cellW,y=(Math.floor(n/this.cols)+.5)*this.cellH;
        ctx.globalAlpha=clamp(light*.58);
        ctx.drawImage(this.glyphCanvas,(column<0?2:column)*this.glyphW,level*this.glyphH,this.glyphW,this.glyphH,x-dw/2,y-dh/2,dw,dh);
      }
      ctx.globalAlpha=1;
    }
    this.ctx.drawImage(this.smokeCanvas,0,0,w,h);
  }
  draw(progress:number,time:number,smokeIntensity=1){
    const p=clamp(progress),ctx=this.ctx,w=this.width,h=this.height,s=this.scalePx;
    this.energy.fill(0);this.red.fill(0);this.green.fill(0);this.blue.fill(0);this.dominant.fill(0);this.kinds.fill(0);this.frontE.fill(0);this.frontR.fill(0);this.frontG.fill(0);this.frontB.fill(0);this.frontKind.fill(0);
    // Slow orbit and breeze around the common stem root: fully bloomed lilies
    // keep moving, without spinning distractingly beside the text.
    const yaw=(4.949+4.5*Math.sin(time*.46))*DEG,roll=(.6046+1.55*Math.sin(time*.72))*DEG;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cz=Math.cos(roll),sz=Math.sin(roll);
    const project=(x:number,y:number,z:number):[number,number]=>{
      const X=x-ROOT[0],Y=y-ROOT[1],Z=z-ROOT[2],a=X*cy+Z*sy;
      return [this.offsetX+(ROOT[0]+a*cz-Y*sz)*s,this.offsetY-(ROOT[1]+a*sz+Y*cz)*s];
    };
    const areaToCell=s*s/Math.max(1,this.cellW*this.cellH);
    for(const batch of this.batches){
      const growth=smooth(batch.start,batch.end,p);
      if(growth<.001)continue;
      const head=batch.mode==='head',bud=batch.mode==='bud',leaf=batch.mode==='leaf';
      const open=head?clamp(smooth(.10,.96,growth)+.013*Math.sin(time*.95+batch.phase)*growth):1;
      const headScale=head?mix(.10,1,smooth(0,.57,growth)):bud?mix(.04,1,growth):leaf?mix(.07,1,growth):1;
      const localSway=head||bud?Math.sin(time*1.02+batch.phase)*.018*growth:leaf?Math.sin(time*.8+batch.phase)*.023*growth:0;
      const cs=Math.cos(localSway),ss=Math.sin(localSway);
      const twinkle=1+.045*Math.sin(time*1.1+batch.phase);
      for(const q of batch.points){
        const visible=batch.mode==='reveal'?smooth(-.025,.045,growth*1.08-q.t):smooth(0,.18,growth);
        if(visible<.005)continue;
        const o=batch.origin;
        let x=(mix(q.closed[0],q.open[0],open)-o[0])*headScale,y=(mix(q.closed[1],q.open[1],open)-o[1])*headScale,z=(mix(q.closed[2],q.open[2],open)-o[2])*headScale;
        if(head||leaf||bud){const xx=x*cs-y*ss;y=x*ss+y*cs;x=xx;}
        const X=o[0]+x-ROOT[0],Y=o[1]+y-ROOT[1],Z=o[2]+z-ROOT[2],a=X*cy+Z*sy;
        const sx=this.offsetX+(ROOT[0]+a*cz-Y*sz)*s,py=this.offsetY-(ROOT[1]+a*sz+Y*cz)*s;
        const sizeFactor=head||leaf||bud?headScale*headScale:1;
        const gain=q.part==='fiber'?1.05:q.part==='petal'?2.25:q.part==='bud'?1.9:2.9;
        this.splat(sx/this.cellW-.5,py/this.cellH-.5,q.area*areaToCell*gain*visible*sizeFactor*twinkle,q.color,KIND[q.part]);
      }
    }
    ctx.setTransform(this.dpr,0,0,this.dpr,0,0);ctx.clearRect(0,0,w,h);
    // Restore the original's flowing light/smoke behind the bouquet, rather
    // than substituting simple circular halos.
    this.drawSmoke(p,time,smokeIntensity);
    // Accumulate source-style light at character-grid resolution; glow and
    // glyphs occupy the same cells. The underlying canvas remains transparent.
    const img=this.glowImage!;
    for(let n=0;n<this.energy.length;n++){
      const e=this.energy[n],i=n*4;
      if(e<.010){img.data[i+3]=0;continue;}
      const c=1-Math.exp(-e*.70);
      img.data[i]=this.red[n]/e;img.data[i+1]=this.green[n]/e;img.data[i+2]=this.blue[n]/e;img.data[i+3]=Math.min(75,c*75);
    }
    this.glowCtx.putImageData(img,0,0);
    ctx.save();ctx.imageSmoothingEnabled=true;ctx.globalAlpha=.70;ctx.filter='blur(5px)';ctx.drawImage(this.glowCanvas,0,0,w,h);ctx.filter='none';ctx.globalAlpha=.34;ctx.drawImage(this.glowCanvas,0,0,w,h);ctx.restore();
    ctx.font=`bold ${Math.max(5,this.cellH*1.05)}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    ctx.textBaseline='middle';ctx.textAlign='center';
    for(let n=0;n<this.energy.length;n++){
      const e=this.energy[n];if(e<.020)continue;
      const cov=1-Math.exp(-e*.94),fe=this.frontE[n],foreground=fe>.14;
      const part=foreground?(this.frontKind[n]?'anther':'stamen'):PARTS[this.kinds[n]],ramp=RAMPS[part];
      const bright=clamp(cov*.96),ch=ramp[Math.min(ramp.length-1,Math.floor(bright*ramp.length))];
      let tint:RGB=[this.red[n]/e,this.green[n]/e,this.blue[n]/e];
      if(foreground){const front:RGB=[this.frontR[n]/fe,this.frontG[n]/fe,this.frontB[n]/fe];tint=mixRGB(tint,front,clamp(1-Math.exp(-fe*2.4),.35,.95));}
      const display=mixRGB(shade(tint,mix(.55,1,cov)),this.palette.ivory,(part==='anther'?.02:.12)*smooth(.67,.98,cov));
      const x=(n%this.cols+.5)*this.cellW,y=(Math.floor(n/this.cols)+.5)*this.cellH;
      const family=part==='green'||part==='fiber'&&tint[1]>tint[0]?1:part==='stamen'?2:part==='anther'?3:0;
      const baseL=luma(this.glyphBases[family]),v=luma(display);
      const brightness=v<baseL?clamp((v/baseL-.42)/.58)*.73:.73+.27*clamp((v-baseL)/Math.max(1,luma(this.palette.ivory)-baseL));
      const level=Math.min(11,Math.round(brightness*11)),column=ATLAS_CHARS.indexOf(ch);
      const dw=this.glyphW/this.dpr,dh=this.glyphH/this.dpr;
      ctx.globalAlpha=clamp(.16+.84*cov);
      ctx.drawImage(this.glyphCanvas,column*this.glyphW,(family*12+level)*this.glyphH,this.glyphW,this.glyphH,x-dw/2,y-dh/2,dw,dh);
    }
    // Tiny floating characters and a few restrained points of light.
    const dust=smooth(.43,.89,p);ctx.fillStyle=colorString(this.palette.ivory);
    for(const star of this.stars){
      const tw=(.5+.5*Math.sin(time*.70+star.phase))**3;
      const [x,y]=project(star.x+.018*Math.sin(time*.42+star.phase),star.y+.024*Math.sin(time*.35+star.phase),star.z);
      ctx.globalAlpha=dust*tw*star.strength*.42;ctx.fillText(tw>.82?'+':'.',x,y);
    }
    for(const {sample,batch} of this.sparklePoints){
      const grown=smooth(batch.start,batch.end,p),tw=(.5+.5*Math.sin(time*1.4+sample.seed*37))**8;
      if(grown<.96||tw<.12)continue;
      const [x,y]=project(...sample.open);ctx.globalAlpha=tw*.65;ctx.fillText(tw>.75?'*':'+',x,y);
    }
    ctx.globalAlpha=1;
  }
}

// Flower component only; the letter, section layout, and Christmas navigation
// remain wherever your application already renders them.
export type GlowingLiliesProps = {
  paused?: boolean;
  /** Optional manual animation progress, from 0 to 1. */
  progress?: number;
  /** Seconds to grow and bloom once the artwork enters the viewport. */
  duration?: number;
  /** Strength of the drifting background smoke (0 = off, 1 = default). */
  smokeIntensity?: number;
  className?: string;
};
export function GlowingLilies({paused=false,progress,duration=7.5,smokeIntensity=1,className=''}:GlowingLiliesProps){
  const host=useRef<HTMLDivElement>(null);
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const settings=useRef({paused,progress,duration,smokeIntensity});
  useEffect(()=>{settings.current={paused,progress,duration,smokeIntensity};},[paused,progress,duration,smokeIntensity]);
  useEffect(()=>{
    const node=host.current,canvas=canvasRef.current;if(!node||!canvas)return;
    const el:HTMLDivElement=node;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const quality=window.innerWidth<700?.60:.86;
    let engine:LilyRenderer;
    try{engine=new LilyRenderer(canvas,readPalette(el),quality);}catch(error){console.warn('GlowingLilies: Canvas unavailable',error);return;}
    let frameId=0,active=false,elapsed=0,growth=0,last=0,lastPaint=0,lastProgress=-1,lastTime=-1,lastSmoke=-1,disposed=false;
    const resize=()=>{const width=Math.max(1,el.clientWidth),height=Math.max(1,el.clientHeight);engine.resize(width,height,window.devicePixelRatio||1);draw();};
    function draw(){
      const explicit=settings.current.progress;
      const p=reduced.matches?1:typeof explicit==='number'&&Number.isFinite(explicit)?clamp(explicit):growth;
      const t=reduced.matches?0:elapsed;
      engine.draw(p,t,settings.current.smokeIntensity);lastProgress=p;lastTime=t;lastSmoke=settings.current.smokeIntensity;
      el.setAttribute('data-scene-ready','true');
    }
    function tick(now:number){
      frameId=0;if(disposed||!active||document.hidden)return;
      const dt=Math.min(.25,Math.max(0,(now-last)/1000));last=now;
      if(!settings.current.paused&&!reduced.matches){
        elapsed+=dt;growth=clamp(growth+dt/Math.max(.1,settings.current.duration));
      }
      // Thirty paints per second are plenty for slow botanical movement.
      const manual=settings.current.progress;
      const current=reduced.matches?1:typeof manual==='number'&&Number.isFinite(manual)?clamp(manual):growth;
      const time=reduced.matches?0:elapsed;
      if((now-lastPaint>=29||reduced.matches)&&(current!==lastProgress||time!==lastTime||lastSmoke!==settings.current.smokeIntensity)){draw();lastPaint=now;}
      if(!reduced.matches)frameId=requestAnimationFrame(tick);
    }
    function stop(){if(frameId)cancelAnimationFrame(frameId);frameId=0;}
    function start(){if(!frameId&&active&&!document.hidden&&!disposed){last=performance.now();frameId=requestAnimationFrame(tick);}}
    const io=new IntersectionObserver(([entry])=>{active=!!entry?.isIntersecting&&entry.intersectionRatio>.05;if(active)start();else stop();},{threshold:[0,.05,.25]});
    const ro=new ResizeObserver(resize);
    const onVisibility=()=>{if(document.hidden)stop();else start();};
    const onMotion=()=>{stop();draw();start();};
    io.observe(el);ro.observe(el);resize();
    document.addEventListener('visibilitychange',onVisibility);
    reduced.addEventListener('change',onMotion);
    return()=>{disposed=true;stop();io.disconnect();ro.disconnect();document.removeEventListener('visibilitychange',onVisibility);reduced.removeEventListener('change',onMotion);el.removeAttribute('data-scene-ready');};
  },[]);
  return <div ref={host} className={`glyph-artwork bouquet glowing-lilies ${className}`.trim()} role="img" aria-label="Two luminous pink ASCII lilies and a bud with sage-green stems, slowly growing and swaying amid flowing pink smoke" style={{position:'relative',width:'100%',aspectRatio:'4 / 5',minWidth:0}}>
    <canvas ref={canvasRef} aria-hidden="true" style={{position:'absolute',inset:0,width:'100%',height:'100%',display:'block',pointerEvents:'none'}}/>
  </div>;
}
export { GlowingLilies as FlowerBouquet };
export default GlowingLilies;
