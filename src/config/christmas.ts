import winter from '@/assets/winter-walk.asset.json';
import cafe from '@/assets/cafe-memory.asset.json';
import sea from '@/assets/seaside-memory.asset.json';

/** All the personal details of this gift live here. Replace the sample memories and letter freely. */
export const christmas = {
  sender: 'Uyen',
  recipient: 'my favorite girl',
  year: 2026,
  letter: [
    'Another Christmas with you in my heart makes this season feel a little warmer, a little brighter, and a lot more special.',
    'Thank you for your kindness, your laughter, and the way you make ordinary days feel so meaningful. It’s the little things I keep coming back to — your smile, our quiet moments, and how being with you always feels like home.',
    'Even when there are miles between us, you are in everything beautiful I notice. In the first light of the morning, in a song I want to send you, in all the small moments I wish we could share.',
    'I’m so grateful for you, today, and for all the days still to come. Until I can hold you again, let this little world remind you: you are loved, more than these words can ever say.',
  ],
  gallery: [
    { src: winter.url, date: 'JANUARY, 2026', caption: 'The world was cold. We weren’t.', alt: 'Sample memory: two women walking together on a snowy street' },
    { src: cafe.url, date: 'APRIL, 2026', caption: 'My favorite place is beside you.', alt: 'Sample memory: two hands meeting over coffee in a quiet café' },
    { src: sea.url, date: 'AUGUST, 2026', caption: 'If I could keep a moment, this one.', alt: 'Sample memory: two women together beside the sea at sunset' },
    { src: winter.url, date: 'DECEMBER, 2026', caption: 'Another winter. Always you.', alt: 'Sample winter memory of walking together beneath Christmas lights' },
  ],
  // Local wall-clock date/time in the named zone. Eastern time automatically handles DST.
  countdown: { date: '2027-01-22', time: '00:00:00', timezone: 'America/New_York' },
  // Add a soundtrack URL or a public/ file path to show the opt-in music control.
  soundtrack: null as string | null,
};
