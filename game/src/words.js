export const WORDS = [
  { word: 'ISLAND', silentIndex: 1, soundsLike: 'EYE-land', note: 'The S stayed in the spelling after the word changed its sound.' },
  { word: 'CASTLE', silentIndex: 2, soundsLike: 'CASS-el', note: 'The T is quiet in this stone-walled word.' },
  { word: 'LISTEN', silentIndex: 2, soundsLike: 'LISS-en', note: 'The T hides between the two spoken syllables.' },
  { word: 'WHISTLE', silentIndex: 3, soundsLike: 'WISS-el', note: 'The T vanishes into the breathy middle.' },
  { word: 'MUSCLE', silentIndex: 3, soundsLike: 'MUSS-el', note: 'The C is written, but the S carries the sound.' },
  { word: 'KNEE', silentIndex: 0, soundsLike: 'NEE', note: 'The K is a fossil from an older pronunciation.' },
  { word: 'KNIFE', silentIndex: 0, soundsLike: 'NYFE', note: 'The opening K is silent before N.' },
  { word: 'KNOW', silentIndex: 0, soundsLike: 'NOH', note: 'The K remains from the word’s older sound.' },
  { word: 'WRIST', silentIndex: 0, soundsLike: 'RIST', note: 'The W falls quiet before R.' },
  { word: 'WRITE', silentIndex: 0, soundsLike: 'RYTE', note: 'The W is silent at the start.' },
  { word: 'WRONG', silentIndex: 0, soundsLike: 'RAWNG', note: 'The W does not join the sound.' },
  { word: 'GNOME', silentIndex: 0, soundsLike: 'NOHM', note: 'The G is quiet before N.' },
  { word: 'HONEST', silentIndex: 0, soundsLike: 'ON-est', note: 'The H drops out at the beginning.' },
  { word: 'HOUR', silentIndex: 0, soundsLike: 'OW-er', note: 'The first letter is silent; the clock still speaks.' },
  { word: 'DEBT', silentIndex: 2, soundsLike: 'DET', note: 'The B was added to echo the word’s Latin family.' },
  { word: 'DOUBT', silentIndex: 3, soundsLike: 'DOWT', note: 'The B is silent in this word for uncertainty.' },
  { word: 'SUBTLE', silentIndex: 2, soundsLike: 'SUT-el', note: 'The B is hidden in the middle.' },
  { word: 'COMB', silentIndex: 3, soundsLike: 'KOHM', note: 'The B is silent at the end.' },
  { word: 'LAMB', silentIndex: 2, soundsLike: 'LAM', note: 'The B is quiet after M.' },
  { word: 'ANSWER', silentIndex: 3, soundsLike: 'AN-ser', note: 'The W is tucked away in the middle.' },
  { word: 'SWORD', silentIndex: 1, soundsLike: 'SORD', note: 'The W stays quiet after S.' },
  { word: 'RECEIPT', silentIndex: 5, soundsLike: 'ree-SEET', note: 'The P is silent in this proof of purchase.' },
  { word: 'CUPBOARD', silentIndex: 2, soundsLike: 'CUB-erd', note: 'The P disappears when the two parts run together.' },
  { word: 'TALK', silentIndex: 2, soundsLike: 'TAWK', note: 'The L is silent before K.' },
  { word: 'WALK', silentIndex: 2, soundsLike: 'WAWK', note: 'The L is silent in this everyday action.' },
  { word: 'CALM', silentIndex: 2, soundsLike: 'KAHM', note: 'The L stays still before M.' },
  { word: 'PALM', silentIndex: 2, soundsLike: 'PAHM', note: 'The L is written but not spoken.' },
  { word: 'HALF', silentIndex: 2, soundsLike: 'HAF', note: 'The L disappears before F in common pronunciation.' },
  { word: 'SALMON', silentIndex: 2, soundsLike: 'SAM-en', note: 'The L is silent in the fish’s name.' },
  { word: 'COULD', silentIndex: 3, soundsLike: 'COOD', note: 'The L is silent in this helping verb.' },
  { word: 'SHOULD', silentIndex: 4, soundsLike: 'SHOOD', note: 'The L hides between the opening sound and D.' },
  { word: 'WOULD', silentIndex: 3, soundsLike: 'WOOD', note: 'The L is silent in this familiar verb.' },
  { word: 'YOLK', silentIndex: 2, soundsLike: 'YOHK', note: 'The L is silent in the center of an egg.' },
  { word: 'CHALK', silentIndex: 3, soundsLike: 'CHAWK', note: 'The L is quiet before K.' },
  { word: 'FOLK', silentIndex: 2, soundsLike: 'FOHK', note: 'The L is silent in this word for people.' },
];

function hashSeed(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function randomFrom(seed) {
  let state = seed || 1;
  return () => {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickRounds(seedText, count = 12) {
  const random = randomFrom(hashSeed(String(seedText)));
  const shuffled = WORDS.slice();
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const swap = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[swap]] = [shuffled[swap], shuffled[i]];
  }
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export function readSeed(search = globalThis.location.search) {
  const params = new URLSearchParams(search);
  return params.get('seed') ?? String(Date.now());
}
