import { FILES, PROJECTS } from './data';
import { countLabelOf, firstSentenceOf, wordCountOf } from './format';
import type { Block } from './model';

const STEPS_TITLE = 'Next steps';

type Request = {
  prompt: string;
  quote: string | null;
  files: number[];
  project: number;
  blocks: Block[];
};

type Answer = {
  text: string;
  blocks?: Block[];
};

function hasAny(prompt: string, words: string[]) {
  return words.some((word) => prompt.includes(word));
}

export function answerTo(request: Request): Answer {
  const prompt = request.prompt.toLowerCase();
  if (request.quote !== null) {
    return tightened(request, request.quote);
  }
  if (hasAny(prompt, ['short', 'cut', 'trim'])) {
    return shortened(request);
  }
  if (hasAny(prompt, ['checklist', 'steps', 'list'])) {
    return withSteps(request);
  }
  if (hasAny(prompt, ['title', 'headline'])) {
    return retitled(request);
  }
  return described(request);
}

function tightened(request: Request, quote: string): Answer {
  const shorter = firstSentenceOf(quote);
  if (shorter === quote) {
    return {
      text: 'That passage is a single sentence already, so I left it as it is. Tell me which word bothers you and I will change it.',
    };
  }
  const blocks = request.blocks.map((block) => {
    if (block.text !== quote) {
      return block;
    }
    return { ...block, text: shorter };
  });
  return {
    text: 'I tightened the passage you picked and kept its first sentence. The rest of the page is untouched.',
    blocks,
  };
}

function shortened(request: Request): Answer {
  const before = wordCountOf(request.blocks);
  const blocks = request.blocks.map((block) => {
    if (block.kind !== 'text') {
      return block;
    }
    return { ...block, text: firstSentenceOf(block.text) };
  });
  const after = wordCountOf(blocks);
  if (after === before) {
    return {
      text: `The page holds ${before} words and every paragraph is one sentence. Cutting more would lose a fact, so I stopped.`,
    };
  }
  return {
    text: `I went from ${before} to ${after} words. Each paragraph keeps its first sentence. If a detail is missed, step back one version in the canvas.`,
    blocks,
  };
}

function withSteps(request: Request): Answer {
  const hasSteps = request.blocks.some((block) => block.text === STEPS_TITLE);
  if (hasSteps) {
    return {
      text: 'The checklist is at the end of the page already. Edit a line there, or tell me what to add.',
    };
  }
  const title: Block = { kind: 'heading', text: STEPS_TITLE };
  const points = PROJECTS[request.project].steps.map((step): Block => ({
    kind: 'point',
    text: step,
  }));
  return {
    text: 'I added three steps at the end of the page. They follow the order of the work, and none has an owner yet.',
    blocks: [...request.blocks, title, ...points],
  };
}

function retitled(request: Request): Answer {
  const title = PROJECTS[request.project].otherTitle;
  const [first, ...rest] = request.blocks;
  if (first.text === title) {
    return {
      text: 'This is the title I would keep. Give me a tone or a length and I will try others.',
    };
  }
  return {
    text: `I changed the title to "${title}". The old one is one version back.`,
    blocks: [{ ...first, text: title }, ...rest],
  };
}

function described(request: Request): Answer {
  const words = wordCountOf(request.blocks);
  const headings = request.blocks.filter((block) => block.kind === 'heading');
  const sections = countLabelOf(headings.length, 'section', 'sections');
  const read = readLabelOf(request.files);
  return {
    text: `${read} The page has ${sections} and ${words} words. I can shorten it, add a checklist of next steps or look for another title. You can also pick a passage in the canvas and ask about that one.`,
  };
}

function readLabelOf(files: number[]) {
  const known = FILES.filter((file) => files.includes(file.id));
  if (known.length === 0) {
    return 'I looked at the page in the canvas, no file was attached.';
  }
  const names = known.map((file) => file.name).join(' and ');
  return `I looked at ${names} next to the page.`;
}
