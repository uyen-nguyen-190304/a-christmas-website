import { useEffect, useState } from 'react';
import { christmas } from '@/config/christmas';
import { remaining, zonedTarget } from './countdown.ts';
const target=zonedTarget(christmas.countdown.date,christmas.countdown.time,christmas.countdown.timezone);
export function Countdown() {
  const [now,setNow]=useState<number|null>(null);
  useEffect(()=> {setNow(Date.now());const id=window.setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(id);},[]);
  const value=remaining(target,now??target-1);
  if(value.arrived)return <p className="arrival" role="status">Today, I get to see my favorite person.</p>;
  return <div className="countdown" role="timer" aria-label="Time until our reunion">
    {(['days','hours','minutes','seconds'] as const).map((unit,i)=><div key={unit} className="countdown-unit"><div><span>{now===null?'—':String(value[unit]).padStart(2,'0')}</span>{i<3&&<span className="countdown-colon" aria-hidden="true">:</span>}</div><span className="eyebrow">{unit}</span></div>)}
  </div>;
}
