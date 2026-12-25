export type Part = {
  id: string;
  title: string;
  text: string;
  steps: readonly string[];
};

export type Article = {
  id: string;
  section: string;
  title: string;
  lead: string;
  parts: readonly Part[];
};

export const SECTIONS = ['First day', 'Growing', 'When something goes wrong'];

export const ARTICLES: readonly Article[] = [
  {
    id: 'unbox',
    section: 'First day',
    title: 'Unbox the planter',
    lead: 'Four parts come out of the box. The lamp is wrapped inside the lid.',
    parts: [
      {
        id: 'unbox-parts',
        title: 'What is in the box',
        text: 'Keep the box for a week, in case a part has to travel back.',
        steps: [
          'The base with its water tank',
          'The lid with the lamp',
          'Twelve empty pods',
          'A power cord',
        ],
      },
      {
        id: 'unbox-place',
        title: 'Where to put it',
        text: 'A flat shelf away from a radiator works best. The lamp gives enough light, so a dark corner is fine.',
        steps: [],
      },
    ],
  },
  {
    id: 'first-water',
    section: 'First day',
    title: 'Fill the tank',
    lead: 'The tank holds two liters, which lasts about ten days.',
    parts: [
      {
        id: 'water-fill',
        title: 'Pour the water',
        text: 'Use water at room temperature and stop at the line.',
        steps: [
          'Lift the small cap at the front',
          'Pour until the float reaches the line',
          'Close the cap',
        ],
      },
      {
        id: 'water-light',
        title: 'Read the light',
        text: 'The ring turns off once the pump has water. It blinks when the tank is almost empty.',
        steps: [],
      },
    ],
  },
  {
    id: 'sow',
    section: 'First day',
    title: 'Sow the first pods',
    lead: 'Start with four pods. Basil and lettuce are the easiest.',
    parts: [
      {
        id: 'sow-seeds',
        title: 'Place the seeds',
        text: 'Two seeds in each pod are enough.',
        steps: [
          'Wet the pod',
          'Drop two seeds in the hole',
          'Cover the pod with its cap',
        ],
      },
      {
        id: 'sow-wait',
        title: 'Wait for the first leaves',
        text: 'Lettuce shows in four days, basil in eight. Remove the cap when the leaves touch it.',
        steps: [],
      },
    ],
  },
  {
    id: 'light',
    section: 'Growing',
    title: 'Set the lamp hours',
    lead: 'The lamp follows one schedule for the whole planter.',
    parts: [
      {
        id: 'light-hours',
        title: 'Choose the hours',
        text: 'Leaves like fourteen hours, tomatoes like sixteen.',
        steps: [
          'Hold the button until it glows',
          'Press once for each extra hour',
        ],
      },
      {
        id: 'light-night',
        title: 'Keep the nights dark',
        text: 'Plants need a night too. Leave at least six dark hours.',
        steps: [],
      },
    ],
  },
  {
    id: 'feed',
    section: 'Growing',
    title: 'Feed the plants',
    lead: 'One spoon of plant food at every refill is enough.',
    parts: [
      {
        id: 'feed-when',
        title: 'When to add it',
        text: 'Add it after the water, never on the dry roots.',
        steps: [],
      },
      {
        id: 'feed-too-much',
        title: 'Signs of too much',
        text: 'Brown leaf tips mean the water is too rich. Empty the tank and fill it with plain water.',
        steps: [],
      },
    ],
  },
  {
    id: 'harvest',
    section: 'Growing',
    title: 'Harvest without stopping the plant',
    lead: 'Take the outer leaves and leave the heart.',
    parts: [
      {
        id: 'harvest-cut',
        title: 'Where to cut',
        text: 'Cut one finger above the pod. Lettuce grows back three times.',
        steps: [
          'Pick the outer leaves',
          'Leave five leaves on the plant',
          'Wait a week',
        ],
      },
    ],
  },
  {
    id: 'pump',
    section: 'When something goes wrong',
    title: 'The pump is loud',
    lead: 'A loud pump almost always means there is air in it.',
    parts: [
      {
        id: 'pump-air',
        title: 'Let the air out',
        text: 'The noise stops within a minute.',
        steps: [
          'Unplug the planter',
          'Tilt the base to the left',
          'Plug it in again',
        ],
      },
    ],
  },
  {
    id: 'algae',
    section: 'When something goes wrong',
    title: 'Green water',
    lead: 'Algae grow when light reaches the tank. They do not harm the plants.',
    parts: [
      {
        id: 'algae-clean',
        title: 'Clean the tank',
        text: 'Empty it, wipe it and fill it again.',
        steps: [
          'Lift the lid with the pods',
          'Wipe the tank with a cloth',
          'Fill it to the line',
        ],
      },
      {
        id: 'algae-stop',
        title: 'Keep it away',
        text: 'Cover the empty holes with the caps that came with the pods.',
        steps: [],
      },
    ],
  },
];
