export function AsciiToad({
  pair = false,
  variant = 'classic',
}: {
  pair?: boolean;
  variant?: 'classic' | 'landing';
}) {
  const toad = '       .--.   .--.\n      ( o  \\_/  o )\n       /  .---.  \\\n    _ /  /     \\  \\ _\n   ( (  (  ___  )  ) )\n    \\ \\_/     \\_/ /\n     `--"       "--´';

  const landingFrog = [
    '⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣀⡤⠤⢶⢒⣚⣛⡛⠓⠲⢤⡀⠀⠀⠀⠀⠀⠀⠀',
    '⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⣴⣿⣛⣲⠶⠤⣤⡤⠖⠋⠉⣀⡤⠖⠋⠉⠉⠉⠉⠉⠉⠙⠶⡀⠙⣆⠀⠀⠀⠀⠀⠀',
    '⠀⠀⠀⠀⠀⠀⠀⢀⣼⣿⣿⣿⣿⣿⢽⡆⠀⠀⣠⡴⠛⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠙⣆⠸⡆⠀⠀⠀⠀⠀',
    '⠀⠀⠀⠀⠀⠀⠀⣾⣿⣹⣿⣿⣿⣟⡾⠁⣠⠞⠉⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⡆⣇⠀⠀⠀⠀⠀',
    '⠀⠀⠀⠀⠀⠀⠀⣿⠂⠙⠦⠼⠛⠋⠀⣾⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⡷⡟⠀⠀⠀⠀⠀',
    '⠀⠀⠀⠀⠀⠀⢠⡟⠀⠀⠀⠀⠀⠀⠀⢿⡄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⡇⡇⠀⠀⠀⠀⠀',
    '⠀⠀⠀⠀⠀⢠⡟⠀⠀⠀⠀⠀⠀⠀⠀⠀⠹⣦⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⡾⠁⢿⠀⠀⠀⠀⠀',
    '⠀⠀⠀⠀⣠⡟⠀⠀⢠⣄⡀⠀⠀⠀⠀⠀⠀⠈⠙⠲⢤⣀⣀⣀⠀⠀⠀⣀⣀⣠⠶⠛⠁⠀⡟⠀⠀⠀⠀⠀',
    '⠀⠀⠀⣰⠿⠀⠀⣰⣾⠇⠉⠳⣄⠀⠀⠀⠀⠀⠀⠀⠉⠉⠉⠉⠉⠉⠁⠀⠀⠀⠀⣼⢁⣤⣦⡀⠀⠀',
    '⠀⠀⣰⠃⠀⠀⠐⠿⢿⣄⣀⠀⠈⠇⠀⠀⠀⠀⠀⢀⣀⡤⠤⠶⠒⠒⠒⠲⠤⣄⣸⡿⠋⢛⣿⣷⠀⠀',
    '⠀⣸⠃⠀⠀⠀⠀⠀⠀⠀⠈⠙⠀⠀⠀⠀⠀⢀⣠⠴⠚⠉⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠻⣧⠴⠚⠉⠁⠀⠀',
    '⣸⠃⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⡴⠋⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠘⢦⡀⠀⠀⠀⠀',
    '⠇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣴⠋⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠹⡄⠀⠀⠀',
    '⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣼⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠸⡄⠀⠀',
    '⣇⠀⠀⠀⠀⠀⠋⠉⠉⠉⠓⠦⣞⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⠀⠀',
    '⠘⣇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⢳⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣸⠀⠀',
    '⠀⠈⢷⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢳⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢠⡟⠋⠉',
    '⠀⠀⠀⠉⠳⣄⠀⠀⠀⠀⠀⠀⠀⠀⠈⠧⣤⣀⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣶⣋⣀⣀⡤',
    '⠀⠀⠀⠀⠀⠀⠙⠒⠦⣄⣀⡀⠀⠀⠀⠀⢠⣿⡛⠒⠲⠦⠤⠤⠤⠤⠤⠤⠶⠒⠒⠒⠊⠉⠁⠀⠀⠀⠀⠀⠀',
    '⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠉⠉⠉⠉⠉⠉⠉⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
  ].join('\n');

  // The original Braille artwork for the pair.
  const pairedToad = [
    '⠀⠀⠀⠀⠀⣠⣴⣶⢦⣦⣄⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⡾⠟⠛⠛⠛⠿⣦⡀⠀⠀⠀⠀⠀⠀⠀⠀',
    '⠀⠀⠀⠀⣼⠋⠀⠀⠀⠈⠻⣷⣄⠀⠀⠀⠀⠀⢀⢸⡏⠀⠀⢀⣀⣀⠀⠘⣷⠀⠀⠀⠀⠀⠀⠀⠀',
    '⠀⠀⠀⢸⡏⠀⠀⣠⣴⣦⡀⠸⣿⡷⠶⠾⠻⠛⠛⠃⠀⠀⡿⣿⣿⣿⠀⠀⣿⠀⠀⠀⠀⠀⠀⠀⠀',
    '⠀⠀⠀⣼⡇⠀⢸⣿⣿⣿⣿⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠿⠿⠛⠀⠀⠙⢷⡀⠀⠀⠀⠀⠀',
    '⠀⠀⠀⢽⡇⠀⠀⠉⠛⠛⠉⠀⠀⠀⠀⠰⣤⣤⠞⠀⠀⠀⠀⢀⢤⢤⠤⣄⠀⠀⢸⡇⠀⠀⠀⠀⠀',
    '⠀⠀⠀⢸⡇⠀⠀⢀⡴⢶⠲⡄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠳⢵⣁⡧⠃⠀⠀⣿⠃⠀⠀⠀⠀',
    '⠀⠀⠀⢸⣿⠀⠀⢯⣊⡧⠽⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢰⡇⠀⠀⠀⠀',
    '⠀⠀⠀⠐⣿⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣴⡏⠀⠀⠀⠀',
    '⠀⢀⣠⣤⣿⠁⠀⠀⠀⠀⠀⠀⠀⠀⢀⣀⣀⣀⣀⣀⣀⠀⠀⠀⠀⠀⠀⠀⠉⠉⠀⠙⠶⣄⠀⠀⠀',
    '⠀⣾⡏⠀⠸⡄⠀⠀⠀⠀⠀⠀⣰⠋⠁⠀⠀⠀⠀⠀⠀⠉⠳⣄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠹⡄⠀',
    '⠰⣿⠀⠀⠀⠁⠀⠀⠀⠀⠀⢰⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠿⡄⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⠀',
    '⠘⣿⠀⠀⠀⠀⠀⠀⠀⠀⠀⣇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠘⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⠁',
    '⠀⢻⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠊⠆⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⡞⠁⠀⢠⠀⠀⠀⠀⠀⠀⠀⡟⠀',
    '⠀⠈⣿⡆⠀⠀⠀⠀⠘⢆⠀⠀⠀⢸⣆⠀⠀⠀⠀⠀⠀⠀⢀⣾⠀⠀⠀⣿⠀⠀⠀⠀⠀⠀⡼⠀⠀',
    '⠀⠀⠈⠻⣦⣀⠀⢀⠀⠈⣇⡄⠀⠀⠿⡆⠀⠀⠀⠀⠀⠀⣸⡇⠀⠀⠀⣿⠀⠀⠈⣶⡾⠟⠀⠀⠀',
    '⠀⠀⠀⠀⠈⢛⣻⡿⠀⠀⠈⣷⡀⠀⠀⢻⡦⠤⠤⠤⠤⠄⡇⠀⠀⠀⢸⡇⠀⠀⣾⣅⠀⠀⠀⠀⠀',
    '⠀⠀⠀⠀⠀⠸⣯⣦⣤⣤⣴⣼⣇⠀⠀⠀⣷⡀⠀⠀⠀⣸⡏⠀⢠⠀⢸⣷⣤⣤⣾⠏⠀⠀⠀⠀⠀',
    '⠀⠀⠀⠀⠀⠀⠈⠉⠉⠉⠉⠀⢹⣆⣷⣴⣾⡇⠀⠀⠀⢸⡇⢀⣼⠼⠾⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
    '⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠙⠿⠛⠃⠀⠀⠀⠀⠀⠀⠱⠟⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
  ].join('\n');

  // Mirror the Braille artwork itself, rather than applying another CSS flip.
  // Each character's left and right dot columns must also be exchanged.
  const pairRows = pairedToad.split('\n');
  const pairWidth = Math.max(...pairRows.map((row) => row.length));
  const alignedRows = pairRows.map((row) => row.padEnd(pairWidth, '\u2800'));
  const leftToad = alignedRows.join('\n');
  const rightToad = alignedRows
    .map((row) =>
      Array.from(row)
        .reverse()
        .map((char) => {
          const dots = char.charCodeAt(0) - 0x2800;
          if (dots < 0 || dots > 0xff) return char;
          const mirroredDots =
            ((dots & 0x07) << 3) |
            ((dots & 0x38) >> 3) |
            ((dots & 0x40) << 1) |
            ((dots & 0x80) >> 1);
          return String.fromCharCode(0x2800 + mirroredDots);
        })
        .join(''),
    )
    .join('\n');

  const isLandingFrog = variant === 'landing' && !pair;

  // Keep the new, wider Braille artwork readable without bold strokes.
  // Only applies in the paired version; other variants keep their CSS.
  const pairStyle = {
    fontSize: 'clamp(3px, 0.65vw, 6px)',
    fontWeight: 400,
    lineHeight: 1.05,
    whiteSpace: 'pre',
    color: 'var(--art-sage)',
    textShadow: 'none',
  } as const;

  return (
    <div
      className={`toad-scene ${pair ? 'pair' : ''} ${isLandingFrog ? 'landing-frog' : ''}`}
      role="img"
      aria-label={
        pair
          ? 'Two little toads sitting together with a heart between them'
          : isLandingFrog
            ? 'A large sage-green ASCII frog with a floating heart'
            : 'A tiny friendly ASCII toad with a floating heart'
      }
    >
      <span className="toad-heart" aria-hidden="true">♡</span>

      <pre aria-hidden="true" style={pair ? pairStyle : undefined}>
        {pair ? leftToad : isLandingFrog ? landingFrog : toad}
      </pre>

      {pair && (
        <pre
          className="second-toad"
          aria-hidden="true"
          style={{ ...pairStyle, transform: 'none', scale: '1 1' }}
        >
          {rightToad}
        </pre>
      )}

      {pair && (
        <div className="toad-flowers" aria-hidden="true">
          {Array.from({ length: 19 }, (_, i) => (
            <span
              key={i}
              style={{
                transform: `translateY(${Math.sin(i * 2) * 18}px) rotate(${i * 17}deg)`,
              }}
            >
              ✳<small>· : ·</small>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
