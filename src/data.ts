import { CategoryInfo, KuromiCompanionQuote, LoveLetterData, ReasonItem } from './types';

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'all',
    name: 'All 200 Reasons',
    icon: 'Sparkles',
    badgeColor: 'bg-pink-100 text-pink-700 border-pink-200',
    desc: 'All 200 reasons why I love Czairah'
  },
  {
    id: 'smile_glow',
    name: 'Her Smile & Glow',
    icon: 'SunMedium',
    badgeColor: 'bg-rose-100 text-rose-700 border-rose-200',
    desc: 'Your eyes, smile, beauty, and radiant presence'
  },
  {
    id: 'cute_quirks',
    name: 'Cute Quirks & Humor',
    icon: 'SmilePlus',
    badgeColor: 'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200',
    desc: 'Silly faces, random typos, chika, and funny jokes'
  },
  {
    id: 'warm_heart',
    name: 'Her Pure & Kind Heart',
    icon: 'HeartHandshake',
    badgeColor: 'bg-pink-100 text-pink-700 border-pink-200',
    desc: 'Patience, empathy, loyalty, and sweet comfort'
  },
  {
    id: 'our_world',
    name: 'Our Moments & Memories',
    icon: 'Coffee',
    badgeColor: 'bg-rose-100 text-rose-700 border-rose-200',
    desc: 'Late night talks, music on IG notes, and motorcycle rides'
  },
  {
    id: 'kuromi_vibe',
    name: 'Sassy & Sweet Vibe',
    icon: 'Flame',
    badgeColor: 'bg-purple-100 text-purple-700 border-purple-200',
    desc: 'Your witty comebacks, fierce spirit, and adorable attitude'
  },
  {
    id: 'forever_us',
    name: 'Forever & Always',
    icon: 'Infinity',
    badgeColor: 'bg-pink-100 text-pink-800 border-pink-300',
    desc: 'Trust, growth, and endless love beyond numbers'
  }
];

export const RAW_REASONS = [
  "i love the way you make me smile without even trying",
  "i love how patient you are with me",
  "i love how you're not easily giving up",
  "i love how genuine you are",
  "i love your eyes",
  "i love your voice",
  "i love how you respect my feelings",
  "i love how you make me feel special",
  "i love how you make me feel heard",
  "i love the way you smile",
  "i love how we bond together",
  "i love how we're comfortable to each other na",
  "i love how i can open up to you without a doubt",
  "i love how i can tell you what's happening in my life comfortably",
  "i love how you focus on your studies",
  "i love how you're honest",
  "i love the way you make silly faces",
  "i love the way you send me photos of yourself",
  "i love how you're always there for me no matter what",
  "i love how your presence is so comforting",
  "i love how you have a kind soul",
  "i love how you treat me right",
  "i love how you never compared me to others",
  "i love your sense of humor",
  "i love how you make me laugh",
  "i love how you make me blush",
  "i love your angry side",
  "i love your random jokes",
  "i love your reactions",
  "i love how you express your emotions",
  "i love how loyal you are",
  "i love your rants",
  "i love how you fell asleep when we're talking",
  "i love how you say aishhh",
  "i love how you give me updates",
  "i love how creative you are",
  "i love how you have so many things you're capable of",
  "i love your serious side",
  "i love your \"are you okay?\" texts",
  "i love your \"i love you\" texts",
  "i love your \"i miss you\" texts",
  "i love how competitive you are",
  "i love how optimistic you are",
  "i love how you like to explore things",
  "i love how caring you can be",
  "i love how you can be a keeper",
  "i love your random typos",
  "i love your personality",
  "i love how you love me",
  "i love when you tell me about your day",
  "i love when you tell me about friends",
  "i love how we wanna get to know each other more",
  "i love how you're with me",
  "i love how you're willing to do this with me while I'm trying to change myself",
  "i love you because you matter to me",
  "i love how you're strong",
  "i love how you're making me feel safe",
  "i love you because you never told me that mahirap akong mahalin",
  "i love how you put efforts",
  "i love your chikas",
  "i love the way you're being talkative",
  "i love the way na hindi hadlang yung meron tayo sa mga studies mo",
  "i love the way you remember small things",
  "i love how you can also be forgetful sometimes lol",
  "i love the way you're not being distant",
  "i love how real your feelings are",
  "i love how you story my pictures",
  "i love how we could make silly jokes together",
  "i love how we listen to music together",
  "i love how ni rerebatan mo mga banat ko sayo HAHAHAHAHAHA",
  "i love how you're being soft with me",
  "i love the way you understand me",
  "i love how naka pin ako sa mga messages mo",
  "i love how you put songs in your ig notes na para sakin",
  "i love the way you always remind me to pray before sleeping",
  "i love how you believe in God",
  "i love how you make my day better",
  "i love how we can stay up late at night talking to each other",
  "i love how you made the world fair",
  "i love how consistent you are",
  "i love how we can make memorable things",
  "i love how you accepted me",
  "i love how proud you are to me",
  "i love you because you're doing your best",
  "i love how you play online games with me",
  "i love how you listen to me",
  "i love the way you yap about something",
  "i love you because you don't get tired of us",
  "i love your music tastes",
  "i love how you hate hot and sweet drinks",
  "i love how we have similarities",
  "i love how you fixed me",
  "i love how you're always there to remind me",
  "i love how you're making my life better just by being in it",
  "i love how you make me want to keep choosing you",
  "i love how you make me feel loved without even saying it",
  "i love how you make me special in ways you don't even realize",
  "i love your confidence",
  "i love how you spend time with me",
  "i love how I'm sure with you",
  "i love how you're sure with me",
  "i love how you tell your friends about me",
  "i love the way you type",
  "i love your flaws",
  "i love getting to know you more",
  "i love how I'm almost eating your hair when we're riding on a motorcycle together lmaoaoa",
  "i love you because you're such a kind hearted person",
  "i love how you remind me to think positive",
  "i love how you make up nicknames for my name",
  "i love how I'm inlove with you",
  "i love our silly call signs",
  "i love the way you like blue because i liked that color too",
  "i like your random updates",
  "i like how we watched movies together",
  "i love how you're keeping me from overthinking",
  "i love your awareness",
  "i love how we're still exploring things and being better together",
  "i love your taste in music",
  "i love your creative ideas",
  "i love how empathetic you are",
  "i love your determination",
  "i love your cute reactions",
  "i love your ambitions",
  "i love how thoughtful you can be",
  "i love your confidence",
  "i love your mature side",
  "i love your goofy side",
  "i love how we match each other's humor",
  "i love how you make our conversations fun",
  "i love how you make me feel valued",
  "i love your good mornings",
  "i love your good nights",
  "i love how energetic you are",
  "i love your little messages",
  "i love how you find a reason to smile",
  "i love how you notice little things",
  "i love learning with you",
  "i love having you around",
  "i love sharing little moments with you",
  "i love sharing big moments with you",
  "i love being trusted by you",
  "i love trusting you",
  "i love when you notice small changes",
  "i love how your presence feels comforting",
  "i love when you share your thoughts",
  "i love when you ask if I'm okay",
  "i love when you care without being asked",
  "i love how you make me laugh",
  "i love your hard working side",
  "i love your efforts",
  "i love your perspective",
  "i love how you see good in people",
  "i love how you don't judge others",
  "i love how you remember special moments",
  "i love your generosity",
  "i love your humility",
  "i love your compassion",
  "i love your forgiveness",
  "i love how we don't argue",
  "i love your calmness",
  "i love your jokes",
  "i love your self respect",
  "i love your maturity when things get serious",
  "i love how you think before acting",
  "i love your courage during difficult moments",
  "i love that nobody can replace you",
  "i love how you don't remind me of someone",
  "i love how you don't compare yourself unnecessarily",
  "i love how you appreciate progress",
  "i love how we support each other's dreams",
  "i love how you listen and understand my side",
  "i love how you remember what matters to me",
  "i love how you don't judge me unfairly",
  "i love how you bring joy into my life",
  "i love how you're making me smile",
  "i love how trustworthy you are",
  "i love how you don't pretend to be someone else",
  "i love your confidence in your own style",
  "i love your personal taste",
  "i love your unexpected jokes",
  "i love your silly faces",
  "i love your mannerisms",
  "i love the way you talk",
  "i love how you stay when things arent perfect",
  "i love your willingness to communicate",
  "i love your emotional strength",
  "i love how you don't intentionally hurt people",
  "i love how you try to understand",
  "i love your positive influence",
  "i love your appreciation",
  "i love your gratitude",
  "i love how you offer comfort",
  "i love the advice you give",
  "i love how you remind me to believe in myself",
  "i love how you respect boundaries",
  "i love how you don't expect perfection",
  "i love how your messages can change my mood",
  "i love you on your difficult days",
  "i love you physically and mentally",
  "i love you because you are you"
];

// Helper to format title nicely
function formatTitle(text: string): string {
  let clean = text.trim();
  if (clean.toLowerCase() === "i love you because you are you") {
    return "Because You Are You";
  }
  if (clean.toLowerCase().startsWith("i love ")) {
    clean = clean.substring(7);
  } else if (clean.toLowerCase().startsWith("i like ")) {
    clean = clean.substring(7);
  }
  // Capitalize first letter
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

// Helper to assign categories and cute kuromi notes
function getDetailsForReason(index: number, text: string): { category: ReasonItem['category']; kuromiNote: string } {
  const t = text.toLowerCase();
  
  if (t.includes('smile') || t.includes('eyes') || t.includes('voice') || t.includes('physically') || t.includes('blush') || t.includes('photos of yourself')) {
    return {
      category: 'smile_glow',
      kuromiNote: 'So pretty and radiant! 💖'
    };
  }
  if (t.includes('joke') || t.includes('silly') || t.includes('laugh') || t.includes('aish') || t.includes('typos') || t.includes('chika') || t.includes('motorcycle') || t.includes('banat') || t.includes('yap') || t.includes('hair') || t.includes('faces') || t.includes('humor')) {
    return {
      category: 'cute_quirks',
      kuromiNote: 'Cute & chaotic energy! 😈✨'
    };
  }
  if (t.includes('patient') || t.includes('genuine') || t.includes('kind') || t.includes('safe') || t.includes('comfort') || t.includes('forgive') || t.includes('listen') || t.includes('pray') || t.includes('god') || t.includes('care') || t.includes('soft') || t.includes('understand') || t.includes('empathetic') || t.includes('humility') || t.includes('generosity')) {
    return {
      category: 'warm_heart',
      kuromiNote: 'The purest, warmest soul 🌸'
    };
  }
  if (t.includes('bond') || t.includes('comfortable') || t.includes('movies') || t.includes('music') || t.includes('notes') || t.includes('games') || t.includes('talk') || t.includes('stay up') || t.includes('updates') || t.includes('call signs') || t.includes('nicknames') || t.includes('stories') || t.includes('pin')) {
    return {
      category: 'our_world',
      kuromiNote: 'Our precious world together 🎀'
    };
  }
  if (t.includes('angry') || t.includes('rants') || t.includes('competitive') || t.includes('drinks') || t.includes('confidence') || t.includes('style') || t.includes('taste') || t.includes('mature') || t.includes('rebatan') || t.includes('studies')) {
    return {
      category: 'kuromi_vibe',
      kuromiNote: 'My favorite sassy girl 🖤'
    };
  }
  return {
    category: 'forever_us',
    kuromiNote: 'Forever and always yours ♡'
  };
}

export const REASONS_LIST: ReasonItem[] = RAW_REASONS.map((text, idx) => {
  const id = idx + 1;
  const { category, kuromiNote } = getDetailsForReason(idx, text);
  return {
    id,
    category,
    title: formatTitle(text),
    reason: text,
    kuromiNote: id === 200 ? 'Just as you are, you are my whole universe 👑💖' : kuromiNote
  };
});

export const KUROMI_QUOTES: KuromiCompanionQuote[] = [
  {
    id: 'k1',
    quote: 'Czairah is literally the prettiest girl to exist, and that is a pure fact! 🎀',
    mood: 'Sweet',
    stickerIndex: 0
  },
  {
    id: 'k2',
    quote: '200 reasons written down, but my love for you is infinite and beyond numbers! 💖',
    mood: 'Loving',
    stickerIndex: 1
  },
  {
    id: 'k3',
    quote: 'Did you drink your water today, Czairah? Your boyfriend asked me to check! 🧋✨',
    mood: 'Caring',
    stickerIndex: 2
  },
  {
    id: 'k4',
    quote: 'Pink ribbons, cute Kuromi vibes, and endless love for Czairah! 🌸🖤',
    mood: 'Aesthetic',
    stickerIndex: 0
  },
  {
    id: 'k5',
    quote: 'Remember: nobody compares to you, Czairah. You are one of a kind! 👑',
    mood: 'Encouraging',
    stickerIndex: 1
  }
];

export const LOVE_LETTER_CZAIRAH: LoveLetterData = {
  title: 'For MY BABY SIGH RAWRRR ~',
  date: 'September 2026',
  salutation: 'Hi my love, Czairah ♡',
  body: [
    'i saw these things on tiktok writing reasons why they love their partner and i figured why not na gawin ko rin hshshshs, and i don\'t think i have a "reason" to love you so yeah, I\'ll just write the things down that i love about you like there\'s so many lol, some might be funny and stupid and some of them you wouldn\'t even know you noticed about yourself lol ^^',
    'knowing i could write 1000 more of these but none of them truly explain it, i love you because i love you there\'s no reason why. My love for you isn\'t something that can be counted or measured, it\'s just eternal, i love you my love and i don\'t need 200 reasons to love you, but I\'d rather spend a lifetime showing you just how much you mean to me, without needing a single word to explain why.',
    'And if i get the chance to love you for a very very very long time, i hope i get to discovering you more :))'
  ],
  signature: 'Forever and always yours with all my love,\nChristian ♡',
  postscript: 'P.S. 200 reasons today, and a lifetime more to come! 🎀'
};
