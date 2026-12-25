import { wordsOf } from '@/registry/ndeko/lib/words';

export const MODELS = [
  { name: 'Alder Large', price: 9 },
  { name: 'Alder Small', price: 1.2 },
  { name: 'Birch Mini', price: 0.4 },
];

export type Prompt = {
  name: string;
  system: string;
  input: string;
};

export type Settings = {
  model: string;
  temperature: number;
  longest: number;
};

export type Run = {
  number: number;
  prompt: number;
  settings: Settings;
  text: string;
  isStopped: boolean;
};

const REPLIES = [
  {
    steady:
      'The parcel left on Tuesday and is now in Bergen. It should reach you tomorrow before noon. If it does not, answer this message and we send a new one the same day.',
    loose:
      'Good news from the road: your parcel slept in Bergen last night and travels again this morning. Expect it tomorrow before noon. If the door stays quiet, write to us and a second one leaves at once.',
  },
  {
    steady:
      'Decided: the show opens on the twelfth. To do: Mara sends the invitations, Jonas hangs the lights on the tenth. Left open: the music.',
    loose:
      'The show opens on the twelfth, that much is settled. Mara takes the invitations and Jonas the lights. The music waits for next week, when everyone has slept.',
  },
  {
    steady:
      'A stoneware mug that keeps coffee warm for the length of a meeting. Holds 30 centilitres, goes in the dishwasher, made in small batches in Oslo.',
    loose:
      'Heavy enough to feel like a friend, small enough for one hand. This mug is thrown in Oslo, thirty centilitres at a time, and forgives the dishwasher.',
  },
];

export const STARTING_PROMPTS: Prompt[] = [
  {
    name: 'Parcel reply',
    system: 'You answer customers of a small shop. Be brief and exact.',
    input: 'Where is my parcel? I ordered on Monday.',
  },
  {
    name: 'Meeting notes',
    system: 'Turn a transcript into decisions, actions and open points.',
    input:
      'We open on the twelfth. Mara sends the invitations, Jonas hangs the lights.',
  },
  {
    name: 'Product text',
    system: 'Describe products plainly. Two sentences at most.',
    input: 'Stoneware mug, 30 cl, made in Oslo.',
  },
];

export const STARTING_SETTINGS: Settings = {
  model: 'Alder Small',
  temperature: 0.4,
  longest: 40,
};

function fullReplyOf(prompt: number, temperature: number) {
  const reply = REPLIES[prompt];
  if (temperature > 0.9) {
    return wordsOf(reply.loose);
  }
  return wordsOf(reply.steady);
}

export function replyOf(prompt: number, settings: Settings) {
  const words = fullReplyOf(prompt, settings.temperature);
  return words.slice(0, settings.longest);
}

export function isCut(run: Run) {
  const words = wordsOf(run.text);
  const full = fullReplyOf(run.prompt, run.settings.temperature);
  return words.length < full.length;
}

export function costLabelOf(run: Run) {
  const model = MODELS.find((entry) => entry.name === run.settings.model);
  const price = model?.price ?? 0;
  const tokens = run.text.length / 4;
  const cost = (tokens * price) / 1_000_000;
  return `$${cost.toFixed(6)}`;
}

export function temperatureLabelOf(temperature: number) {
  return temperature.toFixed(1);
}
