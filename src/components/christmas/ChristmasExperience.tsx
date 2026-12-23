import { useEffect, useState } from 'react';
import { ChevronDown, Pause, Play } from 'lucide-react';
import { christmas } from '@/config/christmas';
import { GlowingLilies } from './GlowingLilies';
import { TypographicTulip } from './TypographicTulip';
import { ChristmasTree } from './ChristmasTree';
import { AsciiGallery } from './AsciiGallery';
import { AsciiToad } from './AsciiToad';
import { LoveLetter } from './LoveLetter';
import { Countdown } from './Countdown.tsx';
import { Atmosphere } from './Atmosphere';

function Divider() {return <div className="star-divider" aria-hidden="true"><span>✧</span></div>;}
export default function ChristmasExperience() {
  const [paused,setPaused]=useState(false);
  useEffect(()=> {
    const media=matchMedia('(prefers-reduced-motion: reduce)');setPaused(media.matches);
    const onChange=()=>setPaused(media.matches);media.addEventListener('change',onChange);
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)entry.target.classList.add('in-view');}),{threshold:.12});
    document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
    return()=>{media.removeEventListener('change',onChange);observer.disconnect();};
  },[]);
  return <main className={paused?'experience motion-paused':'experience'}>
    <Atmosphere paused={paused}/>
    <div className="experience-controls">
      <button onClick={()=>setPaused(v=>!v)} aria-label={paused?'Resume animation':'Pause animation'}>{paused?<Play size={12}/>:<Pause size={12}/>}<span>{paused?'STILLNESS':'SLOWLY, SOFTLY'}</span></button>
    </div>
    <section className="opening" aria-labelledby="opening-title">
      <div className="opening-composition">
        <div className="opening-copy"><span className="eyebrow opening-kicker">A CHRISTMAS LOVE LETTER, FOR MY LOVER GIRL </span><h1 id="opening-title">Merry<br/>Christmas<span className="heading-period">.</span></h1><p>to my favorite hooman.</p><span className="opening-dedication eyebrow">FROM THE BOOMER OLDIE, WITH EXTRA EXTRA LOVE <span>♡</span></span></div>
        <div className="opening-tree"><ChristmasTree paused={paused}/></div>
      </div>
      <div className="opening-toad"><AsciiToad variant="landing"/><span className="eyebrow">I LOVE FRAWG. I LOVE YOU.</span></div>
      <a className="scroll-cue" href="#us" aria-label="Scroll to our memories"><span> PERHAPS LET'S SCROLL DOWN :) </span><ChevronDown size={15}/></a>
      <span className="opening-year eyebrow"> December 24, 2026 </span>
    </section>
    {christmas.gallery.length > 0 && <section className="memories-section" id="us" aria-labelledby="memories-title">
      <header className="section-heading reveal"><span className="eyebrow">01 / THE MOMENTS I CHERISH</span><h2 id="memories-title">Us, in {christmas.year}.</h2><Divider/></header>
      <div className="reveal"><AsciiGallery/></div>
      <div className="particle-transition" aria-hidden="true">{Array.from({length:55},(_,i)=><span key={i} style={{left:`${(i*73)%100}%`,top:`${(i*37)%100}%`,animationDelay:`${-i*.37}s`}}>{'love.*'[i%6]}</span>)}</div>
    </section>}
    <section className="flower-section" aria-labelledby="flower-title" data-flower-scroll>
      <span className="eyebrow flower-kicker reveal">02 / SINCE I CAN'T GET YOU FLOWERS NOW </span>
      <div className="single-flower"><TypographicTulip paused={paused}/></div>
      <div className="flower-caption reveal"><h2 id="flower-title">A (virtual) flower for you.</h2><p className="eyebrow">EVERY LETTER, A LITTLE I LOVE YOU (UHMMM ZOOOOMMM INNNN).</p></div>
    </section>
    <section className="letter-section" aria-label="My letter to you">
      <div className="letter-composition"><div className="reveal"><LoveLetter/></div><div className="letter-art"><GlowingLilies paused={paused}/></div></div>
    </section>
    <section className="reunion-section" aria-labelledby="reunion-title">
      <header className="section-heading reveal"><span className="eyebrow">03 / NEVER HAVE I BEEN MORE AWARE OF TIME </span><h2 id="reunion-title">Until I can munch you again.</h2><Divider/></header>
      <div className="reveal"><Countdown/><p className="reunion-date eyebrow">{new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${christmas.countdown.date}T12:00:00Z`)).toUpperCase()} </p></div>
      <div className="reunion-toads reveal"><AsciiToad pair/></div>
      <footer className="closing reveal"><p className="eyebrow">FOR MY TIPSY TÍPPY TÍP,</p><h3>HAVE A LOVELY CHRISTMAS 🎄🎁</h3><p className="closing-signature">Chị yêu em nhiều (tehe :P)</p><span className="closing-heart" aria-hidden="true">♡</span></footer>
    </section>
  </main>;
}
