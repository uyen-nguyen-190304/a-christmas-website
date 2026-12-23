import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Music2, VolumeX, Pause, Play } from 'lucide-react';
import { christmas } from '@/config/christmas';
import { FlowerBouquet } from './GlyphArtwork';
import { TypographicTulip } from './TypographicTulip';
import { ChristmasTree } from './ChristmasTree';
import { AsciiGallery } from './AsciiGallery';
import { AsciiToad } from './AsciiToad';
import { LoveLetter } from './LoveLetter';
import { Countdown } from './Countdown.tsx';
import { Atmosphere } from './Atmosphere';

function Divider() {return <div className="star-divider" aria-hidden="true"><span>✧</span></div>;}
export default function ChristmasExperience() {
  const [paused,setPaused]=useState(false),[music,setMusic]=useState(false),[audioError,setAudioError]=useState(false);
  const audio=useRef<HTMLAudioElement|null>(null);
  useEffect(()=> {
    const media=matchMedia('(prefers-reduced-motion: reduce)');setPaused(media.matches);
    const onChange=()=>setPaused(media.matches);media.addEventListener('change',onChange);
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)entry.target.classList.add('in-view');}),{threshold:.12});
    document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
    return()=>{media.removeEventListener('change',onChange);observer.disconnect();audio.current?.pause();};
  },[]);
  async function toggleMusic() {
    if(!christmas.soundtrack)return;
    if(!audio.current){audio.current=new Audio(christmas.soundtrack);audio.current.loop=true;audio.current.volume=.3;}
    if(music){audio.current.pause();setMusic(false);}else{try{await audio.current.play();setMusic(true);setAudioError(false);}catch{setAudioError(true);}}
  }
  return <main className={paused?'experience motion-paused':'experience'}>
    <Atmosphere paused={paused}/>
    <div className="experience-controls">
      {christmas.soundtrack&&<button onClick={toggleMusic} aria-label={music?'Mute music':'Play music'}>{music?<VolumeX size={14}/>:<Music2 size={14}/>}<span>{music?'SOUND ON':'SOUND OFF'}</span></button>}
      <button onClick={()=>setPaused(v=>!v)} aria-label={paused?'Resume animation':'Pause animation'}>{paused?<Play size={12}/>:<Pause size={12}/>}<span>{paused?'STILLNESS':'SLOWLY, SOFTLY'}</span></button>
      {audioError&&<span role="status" className="eyebrow">The soundtrack couldn't play.</span>}
    </div>
    <section className="opening" aria-labelledby="opening-title">
      <div className="opening-composition">
        <div className="opening-copy"><span className="eyebrow opening-kicker">A CHRISTMAS LOVE LETTER, JUST FOR YOU</span><h1 id="opening-title">Merry<br/>Christmas<span className="heading-period">.</span></h1><p>for {christmas.recipient}.</p><span className="opening-dedication eyebrow">FROM {christmas.sender.toUpperCase()}, WITH LOVE <span>♡</span></span></div>
        <div className="opening-tree"><ChristmasTree paused={paused}/></div>
      </div>
      <div className="opening-toad"><AsciiToad/><span className="eyebrow">EVEN THE LITTLE THINGS LOVE YOU.</span></div>
      <a className="scroll-cue" href="#us" aria-label="Scroll to our memories"><span>THERE’S A LITTLE MORE TO THIS STORY</span><ChevronDown size={15}/></a>
      <span className="opening-year eyebrow"> December 24, 2026 </span>
    </section>
    {christmas.gallery.length > 0 && <section className="memories-section" id="us" aria-labelledby="memories-title">
      <header className="section-heading reveal"><span className="eyebrow">01 / THE MOMENTS I KEEP</span><h2 id="memories-title">Us, in {christmas.year}.</h2><Divider/></header>
      <div className="reveal"><AsciiGallery/></div>
      <div className="particle-transition" aria-hidden="true">{Array.from({length:55},(_,i)=><span key={i} style={{left:`${(i*73)%100}%`,top:`${(i*37)%100}%`,animationDelay:`${-i*.37}s`}}>{'love.*'[i%6]}</span>)}</div>
    </section>}
    <section className="flower-section" aria-labelledby="flower-title" data-flower-scroll>
      <span className="eyebrow flower-kicker reveal">02 / SOMETHING THAT NEVER WILTS</span>
      <div className="single-flower"><TypographicTulip paused={paused}/></div>
      <div className="flower-caption reveal"><h2 id="flower-title">A flower for you.</h2><p className="eyebrow">EVERY LETTER, A LITTLE I LOVE YOU.</p></div>
    </section>
    <section className="letter-section" aria-label="My letter to you">
      <div className="letter-composition"><div className="reveal"><LoveLetter/></div><div className="letter-art"><FlowerBouquet paused={paused}/><div className="bouquet-toad"><AsciiToad/></div></div></div>
    </section>
    <section className="reunion-section" aria-labelledby="reunion-title">
      <header className="section-heading reveal"><span className="eyebrow">03 / THE BEST PART IS STILL TO COME</span><h2 id="reunion-title">Until I see you again.</h2><Divider/></header>
      <div className="reveal"><Countdown/><p className="reunion-date eyebrow">{new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${christmas.countdown.date}T12:00:00Z`)).toUpperCase()} · {christmas.countdown.timezone === 'America/New_York' ? 'EASTERN TIME' : christmas.countdown.timezone}</p></div>
      <div className="reunion-toads reveal"><AsciiToad pair/></div>
      <footer className="closing reveal"><p className="eyebrow">FOR MY FAVORITE GIRL.</p><h3>Merry Christmas, my love.</h3><p className="closing-signature">Love, {christmas.sender}.</p><span className="closing-heart" aria-hidden="true">♡</span></footer>
    </section>
  </main>;
}
