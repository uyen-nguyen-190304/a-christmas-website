import { christmas } from '@/config/christmas';
export function LoveLetter() {
  return <article className="love-letter"><span className="eyebrow letter-kicker">A LITTLE LETTER, JUST FOR YOU</span><h2>my tipsy típpy típ,</h2>{christmas.letter.map((p,i)=><p key={i}>{p}</p>)}<div className="signature"><span>with all my love,</span><span>your slenderman</span></div><div className="star-divider" aria-hidden="true"><span>✧</span></div></article>;
}
