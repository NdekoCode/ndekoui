export type Emoji = {
  glyph: string;
  name: string;
  words?: string;
  hasTone?: boolean;
};

export type Section = {
  name: string;
  emojis: readonly Emoji[];
};

const SMILEYS: readonly Emoji[] = [
  { glyph: '😀', name: 'grinning face' },
  { glyph: '😃', name: 'smiling open mouth' },
  { glyph: '😄', name: 'smiling open mouth and smiling eyes' },
  { glyph: '😁', name: 'grinning smiling eyes' },
  { glyph: '😅', name: 'smiling open mouth and cold sweat' },
  { glyph: '😂', name: 'with tears of joy', words: 'laugh lol' },
  { glyph: '🙂', name: 'slightly smiling face' },
  { glyph: '🙃', name: 'upside down face' },
  { glyph: '😉', name: 'winking face' },
  { glyph: '😊', name: 'smiling smiling eyes' },
  { glyph: '😍', name: 'smiling heart shaped eyes', words: 'love' },
  { glyph: '😘', name: 'throwing a kiss' },
  { glyph: '😋', name: 'savouring delicious food' },
  { glyph: '😎', name: 'smiling sunglasses' },
  { glyph: '🤓', name: 'nerd face' },
  { glyph: '🤔', name: 'thinking face', words: 'hmm' },
  { glyph: '🤨', name: 'with one eyebrow raised' },
  { glyph: '😐', name: 'neutral face' },
  { glyph: '😴', name: 'sleeping face' },
  { glyph: '😌', name: 'relieved face' },
  { glyph: '😔', name: 'pensive face' },
  { glyph: '😢', name: 'crying face', words: 'sad' },
  { glyph: '😭', name: 'loudly crying face', words: 'sad' },
  { glyph: '😤', name: 'with look of triumph' },
  { glyph: '😡', name: 'pouting face', words: 'mad angry' },
  { glyph: '😱', name: 'screaming in fear' },
  { glyph: '🥳', name: 'with party horn and party hat', words: 'party' },
  { glyph: '🤯', name: 'shocked exploding head' },
  { glyph: '🤗', name: 'hugging face' },
  { glyph: '🫠', name: 'melting face' },
  { glyph: '😬', name: 'grimacing face' },
  { glyph: '🤒', name: 'with thermometer' },
];

const PEOPLE: readonly Emoji[] = [
  { glyph: '👋', name: 'waving hand', hasTone: true },
  { glyph: '✋', name: 'raised hand', hasTone: true },
  { glyph: '👌', name: 'ok hand', hasTone: true },
  { glyph: '🤟', name: 'i love you hand', hasTone: true },
  {
    glyph: '🤞',
    name: 'hand with index and middle fingers crossed',
    hasTone: true,
  },
  { glyph: '👍', name: 'thumbs up', words: 'yes agree like', hasTone: true },
  { glyph: '👎', name: 'thumbs down', words: 'no disagree', hasTone: true },
  { glyph: '✊', name: 'raised fist', hasTone: true },
  { glyph: '👏', name: 'clapping hands', words: 'clap bravo', hasTone: true },
  {
    glyph: '🙌',
    name: 'person raising both hands in celebration',
    hasTone: true,
  },
  {
    glyph: '🙏',
    name: 'person with folded hands',
    words: 'please thanks',
    hasTone: true,
  },
  { glyph: '💪', name: 'flexed biceps', hasTone: true },
  { glyph: '👀', name: 'eyes', words: 'look watching' },
  { glyph: '🧠', name: 'brain' },
  { glyph: '👶', name: 'baby', hasTone: true },
  { glyph: '🧑', name: 'adult', hasTone: true },
  { glyph: '👩', name: 'woman', hasTone: true },
  { glyph: '👨', name: 'man', hasTone: true },
  { glyph: '🧓', name: 'older adult', hasTone: true },
  { glyph: '💁', name: 'information desk person', hasTone: true },
  { glyph: '🙋', name: 'happy person raising one hand', hasTone: true },
  { glyph: '🤷', name: 'shrug', hasTone: true },
  { glyph: '🏃', name: 'runner', hasTone: true },
  { glyph: '💃', name: 'dancer', hasTone: true },
];

const NATURE: readonly Emoji[] = [
  { glyph: '🐶', name: 'dog face', words: 'dog' },
  { glyph: '🐱', name: 'cat face', words: 'cat' },
  { glyph: '🐭', name: 'mouse face' },
  { glyph: '🦊', name: 'fox face' },
  { glyph: '🐻', name: 'bear face' },
  { glyph: '🐼', name: 'panda face' },
  { glyph: '🐸', name: 'frog face' },
  { glyph: '🐵', name: 'monkey face' },
  { glyph: '🐔', name: 'chicken' },
  { glyph: '🐧', name: 'penguin' },
  { glyph: '🦉', name: 'owl' },
  { glyph: '🐝', name: 'honeybee' },
  { glyph: '🦋', name: 'butterfly' },
  { glyph: '🐢', name: 'turtle' },
  { glyph: '🐙', name: 'octopus' },
  { glyph: '🐳', name: 'spouting whale' },
  { glyph: '🌵', name: 'cactus' },
  { glyph: '🌲', name: 'evergreen tree' },
  { glyph: '🌱', name: 'seedling', words: 'plant grow' },
  { glyph: '🍀', name: 'four leaf clover' },
  { glyph: '🌻', name: 'sunflower' },
  { glyph: '🌙', name: 'crescent moon' },
  { glyph: '🌈', name: 'rainbow' },
  { glyph: '🔥', name: 'fire', words: 'hot lit' },
];

const FOOD: readonly Emoji[] = [
  { glyph: '🍎', name: 'red apple' },
  { glyph: '🍌', name: 'banana' },
  { glyph: '🍇', name: 'grapes' },
  { glyph: '🍓', name: 'strawberry' },
  { glyph: '🍒', name: 'cherries' },
  { glyph: '🍑', name: 'peach' },
  { glyph: '🥑', name: 'avocado' },
  { glyph: '🥕', name: 'carrot' },
  { glyph: '🌽', name: 'ear of maize' },
  { glyph: '🍞', name: 'bread' },
  { glyph: '🧀', name: 'cheese wedge' },
  { glyph: '🍳', name: 'cooking' },
  { glyph: '🍔', name: 'hamburger' },
  { glyph: '🍕', name: 'slice of pizza' },
  { glyph: '🌮', name: 'taco' },
  { glyph: '🍜', name: 'steaming bowl' },
  { glyph: '🍣', name: 'sushi' },
  { glyph: '🍪', name: 'cookie' },
  { glyph: '🎂', name: 'birthday cake', words: 'cake' },
  { glyph: '🍫', name: 'chocolate bar' },
  { glyph: '☕', name: 'hot beverage', words: 'coffee tea' },
  { glyph: '🍵', name: 'teacup without handle' },
  { glyph: '🍷', name: 'wine glass' },
  { glyph: '🧂', name: 'salt shaker' },
];

const ACTIVITIES: readonly Emoji[] = [
  { glyph: '⚽', name: 'soccer ball' },
  { glyph: '🏀', name: 'basketball and hoop' },
  { glyph: '🎾', name: 'tennis racquet and ball' },
  { glyph: '🏐', name: 'volleyball' },
  { glyph: '🏆', name: 'trophy' },
  { glyph: '🎯', name: 'direct hit' },
  { glyph: '🎲', name: 'game die' },
  { glyph: '🎮', name: 'video game' },
  { glyph: '🎨', name: 'artist palette' },
  { glyph: '🎸', name: 'guitar' },
  { glyph: '🎹', name: 'musical keyboard' },
  { glyph: '🎧', name: 'headphone' },
  { glyph: '🎉', name: 'party popper', words: 'party tada celebrate' },
  { glyph: '🎁', name: 'wrapped present' },
  { glyph: '🎈', name: 'balloon' },
  { glyph: '🧩', name: 'jigsaw puzzle piece' },
];

const TRAVEL: readonly Emoji[] = [
  { glyph: '🚗', name: 'automobile' },
  { glyph: '🚲', name: 'bicycle' },
  { glyph: '🚌', name: 'bus' },
  { glyph: '🚆', name: 'train' },
  { glyph: '🚀', name: 'rocket', words: 'ship launch' },
  { glyph: '🚢', name: 'ship' },
  { glyph: '🏠', name: 'house building' },
  { glyph: '🏢', name: 'office building' },
  { glyph: '⛺', name: 'tent' },
  { glyph: '🎡', name: 'ferris wheel' },
  { glyph: '🏝', name: 'desert island' },
  { glyph: '🌋', name: 'volcano' },
  { glyph: '🌍', name: 'earth globe europe africa' },
  { glyph: '🧭', name: 'compass' },
  { glyph: '⛵', name: 'sailboat' },
  { glyph: '🛸', name: 'flying saucer' },
];

const OBJECTS: readonly Emoji[] = [
  { glyph: '⌚', name: 'watch' },
  { glyph: '📱', name: 'mobile phone' },
  { glyph: '💻', name: 'personal computer' },
  { glyph: '📷', name: 'camera' },
  { glyph: '💡', name: 'electric light bulb', words: 'idea' },
  { glyph: '🔧', name: 'wrench' },
  { glyph: '🔨', name: 'hammer' },
  { glyph: '🧪', name: 'test tube' },
  { glyph: '📦', name: 'package' },
  { glyph: '📌', name: 'pushpin', words: 'pin' },
  { glyph: '📎', name: 'paperclip' },
  { glyph: '📝', name: 'memo' },
  { glyph: '📚', name: 'books' },
  { glyph: '📅', name: 'calendar' },
  { glyph: '🔒', name: 'lock' },
  { glyph: '🔑', name: 'key' },
  { glyph: '📣', name: 'cheering megaphone' },
  { glyph: '💬', name: 'speech balloon' },
  { glyph: '💰', name: 'money bag' },
  { glyph: '🧾', name: 'receipt' },
  { glyph: '🧲', name: 'magnet' },
  { glyph: '🪴', name: 'potted plant' },
  { glyph: '🔔', name: 'bell' },
  { glyph: '📁', name: 'file folder' },
];

const SYMBOLS: readonly Emoji[] = [
  { glyph: '✅', name: 'check', words: 'done ok' },
  { glyph: '❌', name: 'cross', words: 'no wrong' },
  { glyph: '❓', name: 'question' },
  { glyph: '❗', name: 'exclamation' },
  { glyph: '💯', name: 'hundred points', words: 'hundred perfect' },
  { glyph: '⭐', name: 'white medium star', words: 'favorite' },
  { glyph: '⚡', name: 'high voltage' },
  { glyph: '🔴', name: 'large red circle' },
  { glyph: '🟠', name: 'large orange circle' },
  { glyph: '🟡', name: 'large yellow circle' },
  { glyph: '🟢', name: 'large green circle' },
  { glyph: '🔵', name: 'large blue circle' },
  { glyph: '🟣', name: 'large purple circle' },
  { glyph: '🖤', name: 'black heart', words: 'love' },
  { glyph: '💚', name: 'green heart', words: 'love' },
  { glyph: '💙', name: 'blue heart', words: 'love' },
];

export const CATEGORIES: readonly Section[] = [
  { name: 'Smileys', emojis: SMILEYS },
  { name: 'People', emojis: PEOPLE },
  { name: 'Nature', emojis: NATURE },
  { name: 'Food', emojis: FOOD },
  { name: 'Activities', emojis: ACTIVITIES },
  { name: 'Travel', emojis: TRAVEL },
  { name: 'Objects', emojis: OBJECTS },
  { name: 'Symbols', emojis: SYMBOLS },
];
export const TONES = [
  { label: 'Default', modifier: '' },
  { label: 'Light', modifier: '\u{1F3FB}' },
  { label: 'Medium light', modifier: '\u{1F3FC}' },
  { label: 'Medium', modifier: '\u{1F3FD}' },
  { label: 'Medium dark', modifier: '\u{1F3FE}' },
  { label: 'Dark', modifier: '\u{1F3FF}' },
] as const;

const RECENTS_KEPT = 16;

export const ALL_EMOJIS = CATEGORIES.flatMap((category) => category.emojis);

export function emojiOf(glyph: string) {
  return ALL_EMOJIS.find((emoji) => emoji.glyph === glyph);
}

export function withoutTone(glyph: string) {
  return glyph.replace(/[\u{1F3FB}-\u{1F3FF}]/gu, '');
}

export function nameOf(glyph: string) {
  const base = withoutTone(glyph);
  return emojiOf(base)?.name ?? 'emoji';
}

export function toned(emoji: Emoji, tone: number) {
  if (!emoji.hasTone) {
    return emoji.glyph;
  }
  return `${emoji.glyph}${TONES[tone].modifier}`;
}

export function remembered(recents: readonly Emoji[], emoji: Emoji) {
  const others = recents.filter((kept) => kept.glyph !== emoji.glyph);
  const next = [emoji, ...others];
  return next.slice(0, RECENTS_KEPT);
}
