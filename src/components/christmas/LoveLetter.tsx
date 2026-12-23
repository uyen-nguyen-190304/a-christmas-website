import { christmas } from '@/config/christmas';
export function LoveLetter() {
  return <article className="love-letter"><span className="eyebrow letter-kicker">A LITTLE LETTER, JUST FOR YOU</span><h2>My dearest,</h2>{christmas.letter.map((p,i)=><p key={i}>{p}</p>)}<div className="signature"><span>With all my love,</span><span>{christmas.sender}</span></div><div className="star-divider" aria-hidden="true"><span>✧</span></div></article>;
}
