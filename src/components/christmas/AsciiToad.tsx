export function AsciiToad({ pair = false }: { pair?: boolean }) {
  const toad = '       .--.   .--.\n      ( o  \\_/  o )\n       /  .---.  \\\n    _ /  /     \\  \\ _\n   ( (  (  ___  )  ) )\n    \\ \\_/     \\_/ /\n     `--\"       \"--´';
  return <div className={`toad-scene ${pair ? 'pair' : ''}`} role="img" aria-label={pair ? 'Two little toads sitting together with a heart between them' : 'A tiny friendly ASCII toad with a floating heart'}>
    <span className="toad-heart" aria-hidden="true">♡</span>
    <pre aria-hidden="true">{toad}</pre>
    {pair && <pre className="second-toad" aria-hidden="true">{toad}</pre>}
    {pair && <div className="toad-flowers" aria-hidden="true">{Array.from({ length: 19 }, (_,i) => <span key={i} style={{ transform: `translateY(${Math.sin(i*2)*18}px) rotate(${i*17}deg)` }}>✳<small>· : ·</small></span>)}</div>}
  </div>;
}
