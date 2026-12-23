export type MemoryPhoto = {
  image: string;
  alt: string;
  caption: string;
  note: string;
  rotation: number;
  size: 'portrait' | 'landscape' | 'square';
};

export type StoryMoment = {
  date: string;
  title: string;
  description: string;
};

/**
 * All recipient-specific copy and media lives here.
 * Replace this one object to create a new Lumiere Signature experience.
 */
export const experience = {
  brand: 'Curated Lumiere',
  parentBrand: 'Elevated Web Solutions',
  recipient: 'Ananya',
  sender: 'Aarav',
  occasion: 'Anniversary',
  relationshipDuration: '3 Years',
  theme: 'romantic',
  tagline: 'Little moments. Beautifully remembered.',
  openingEyebrow: 'A little something, made just for you...',
  openingMessage: 'Ananya, someone has a surprise waiting.',
  openingButton: 'Open Your Letter',
  heroEyebrow: 'A story written in a thousand little moments',
  heroTitle: 'To My Favourite Person',
  heroMessage: 'Every beautiful story has a favourite chapter. Mine began with you.',
  heroScrollLabel: "There's more to our story",
  storyTitle: 'Three Years. A Million Little Moments.',
  storySubtitle: 'Some memories are too beautiful to fit into words.',
  galleryTitle: 'Little Pieces of Forever',
  gallerySubtitle: 'A few moments I wish I could fold up and keep in my pocket.',
  letterTitle: "Something I've Been Meaning to Say...",
  letterButton: 'Read Every Word',
  loveLetter: [
    'My dearest Ananya,',
    'Three years ago, I had no idea that one ordinary meeting would turn into something so extraordinary.',
    'Somehow, you became my favourite notification, my safest place, my happiest distraction and the person I want to tell everything to.',
    'I love the little things. The random conversations, the silly jokes, the unexpected memories and even the moments when we do absolutely nothing.',
    'If I could relive a thousand moments, I would still choose the ones that brought me closer to you.',
    'Thank you for being my favourite part of this story.',
    "And here's to all the chapters we haven't written yet.",
    'Forever yours,',
    'Aarav.',
  ],
  gardenTitle: 'A Little Love, Set Free',
  gardenSubtitle: 'Tap anywhere in the garden and send a little love into the universe.',
  gardenAfterMessage: 'Looks like someone has a lot of love to give.',
  tulipTitle: 'Pick a Tulip. Make It Yours.',
  tulipSubtitle: 'A little bouquet, gathered one flower at a time. Each tulip is a promise for a moment still to come.',
  tulipPrompt: 'Choose every flower to complete your bouquet and unlock the next chapter.',
  tulipProgress: 'Your bouquet is still growing. Find all five flowers to move on.',
  tulipComplete: 'A whole bouquet of little promises. The garden is waiting for you.',
  tulipContinue: 'Carry your bouquet into the garden',
  tulipFlowers: [
    { name: 'First hello', note: 'For the beginning', color: '#d9829a' },
    { name: 'Soft mornings', note: 'For the everyday magic', color: '#e8b2b8' },
    { name: 'Golden hours', note: 'For every adventure', color: '#d9ad70' },
    { name: 'Little forever', note: 'For choosing each other', color: '#b77b9f' },
    { name: 'Always', note: 'For all that is still to come', color: '#e7c9ae' },
  ],
  celebrationTitle: 'A Sky Full of Little Reasons',
  celebrationSubtitle: 'Send a little rocket skyward. Every burst brings a reason to smile.',
  celebrationMessages: [
    'You make ordinary days extraordinary.',
    "You're my favourite hello.",
    'Every moment with you is a memory.',
    'You make my world brighter.',
    'I still get butterflies.',
  ],
  finalEyebrow: 'For all the days still waiting for us',
  finalTitle: 'One Last Question...',
  finalQuestion: 'Will you keep making beautiful memories with me?',
  finalButtons: ['Always', 'No'],
  finalMessage: 'Then let this be the beginning of a thousand more beautiful tomorrows.',
  conversionTitle: 'Someone You Love Deserves Something Special.',
  conversionText: 'Create a little corner of the internet that belongs only to your story.',
  conversionButton: 'Create Your Own Website',
  startingPrice: 'Starting at just ₹143',
  footerLine: 'Made with love, just for you.',
  orderUrl: 'https://YOUR-ORDER-URL',
  musicUrl: '',
  timeline: [
    {
      date: 'The beginning',
      title: 'The Day We Met',
      description: 'One ordinary day quietly became the start of our favourite story.',
    },
    {
      date: 'A little later',
      title: 'Our First Conversation',
      description: 'A few words turned into hours. Somehow, there was always one more thing to say.',
    },
    {
      date: 'A favourite first',
      title: 'The First Date',
      description: 'A little nervous, a little magic, and a feeling that stayed long after goodbye.',
    },
    {
      date: 'The best detours',
      title: 'Our Favourite Adventure',
      description: 'The places were lovely. The best part was getting to see them beside you.',
    },
    {
      date: 'Right now',
      title: 'Today, Still Choosing You',
      description: 'Three years in, and you are still my favourite person to come home to.',
    },
  ] satisfies StoryMoment[],
  gallery: [
    {
      image: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1400&q=90',
      alt: 'A couple holding hands in golden-hour light',
      caption: 'A moment that felt like home.',
      note: 'Somewhere between hello and forever.',
      rotation: -3.2,
      size: 'portrait',
    },
    {
      image: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1400&q=90',
      alt: 'A couple walking together in a sunlit field',
      caption: 'Our kind of ordinary.',
      note: 'The little things are the big things.',
      rotation: 2.2,
      size: 'landscape',
    },
    {
      image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1400&q=90',
      alt: 'A softly lit romantic dinner table',
      caption: 'A night worth keeping.',
      note: 'And a thousand stories after.',
      rotation: -1.8,
      size: 'portrait',
    },
    {
      image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1400&q=90',
      alt: 'A peaceful mountain lake adventure',
      caption: 'A little adventure.',
      note: 'Anywhere is a favourite place with you.',
      rotation: 2.8,
      size: 'landscape',
    },
    {
      image: 'https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=1400&q=90',
      alt: 'A joyful candid celebration',
      caption: 'The happiest kind of chaos.',
      note: 'Would choose this, every time.',
      rotation: -2.4,
      size: 'portrait',
    },
    {
      image: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1400&q=90',
      alt: 'Soft pink flowers in warm evening light',
      caption: 'A little softness.',
      note: 'For all the beautiful things still to come.',
      rotation: 1.6,
      size: 'square',
    },
    {
      image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=90',
      alt: 'An intimate celebration with warm lights and flowers',
      caption: 'A reason to celebrate.',
      note: 'The best nights are the ones we keep talking about.',
      rotation: -2.1,
      size: 'landscape',
    },
    {
      image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1400&q=90',
      alt: 'A dreamy celebration filled with pastel balloons',
      caption: 'A sky full of wishes.',
      note: 'May there always be something lovely ahead.',
      rotation: 2.5,
      size: 'portrait',
    },
    {
      image: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=1400&q=90',
      alt: 'A couple sharing a tender moment outdoors',
      caption: 'Right where I belong.',
      note: 'No grand plan. Just being close to you.',
      rotation: -1.5,
      size: 'landscape',
    },
    {
      image: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=1400&q=90',
      alt: 'A delicate bouquet of flowers in soft light',
      caption: 'A thousand little tomorrows.',
      note: 'One more beautiful chapter, with you.',
      rotation: 1.9,
      size: 'portrait',
    },
  ] satisfies MemoryPhoto[],
  navigation: [
    { label: 'Beginning', href: '#beginning' },
    { label: 'Our Story', href: '#story' },
    { label: 'Memories', href: '#memories' },
    { label: 'Love Letter', href: '#letter' },
    { label: 'Pick a Tulip', href: '#tulips' },
    { label: 'Forever', href: '#forever' },
  ],
};
