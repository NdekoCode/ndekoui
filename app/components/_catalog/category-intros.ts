const GENERIC_INTRO =
  'Every variant is built on ndekoui primitives and its design language. Open the code of any of them to copy it or the command that installs it.';

const CATEGORY_INTROS: Record<string, string> = {
  'ai-studio':
    'Where a prompt becomes something you can trust: a playground with two answers side by side, a budget and its alerts, cases that pass or fail, and a log that writes itself while you read.',
  assistant:
    'The helper that sits beside the work: a panel that folds away, notes with their actions, a form filled from one sentence, and a clear question before it touches your calendar.',
  'audio-player':
    'Audio players: a compact card, a waveform to press, a queue to reorder, and lyrics that follow the song. A recorder, a sleep timer and an equaliser complete the set.',
  'auth-kit':
    'Everything between a stranger and their account: passwords, codes, passkeys, single sign-on, and the screens for when one of them fails. Each one runs its whole flow, with the wrong answers and the ways back.',
  'avatar-generator':
    'Avatar generators: faces, critters and patterns drawn from a name, built feature by feature and exported as SVG.',
  carousel:
    'One thing at a time, when the order or the picture matters. Swipe, press the arrows or use the keyboard.',
  cascader:
    'Cascaders: columns that open one another, search by path, several places at once and a single panel that loads.',
  'color-picker':
    'Color pickers: a field, a full panel, gradients, palettes and theme tokens, with contrast measured on the way.',
  'command-palette':
    'Command palettes: actions with shortcuts, nested pages, recent documents, previews, questions and search inside a page.',
  'context-menu':
    'Menus that open where you press: files to rename and move, a plan to zoom, a message to answer, a shift to swap. Right press, long press and Shift with F10 all open them.',
  crypto:
    'Wallets and tokens: a balance that hides on demand, a transfer that checks its address, and a swap that shows its cost. Each step that cannot be undone says so first.',
  'data-grid':
    'Data grids: sorting, resizing, pinned columns, cell editing, groups with totals, filters and very long lists.',
  'diff-viewer':
    'Diff viewers: side by side, one column, word by word and a list of files with comments.',
  dock: 'Docks: magnifying app tiles, drawing tools on a board, a tab bar for phones and running activities.',
  drawer:
    'Sheets that rise from the bottom and follow the finger. They stop at the heights that make sense, and close with a drag, a button or Escape.',
  editor:
    'Editors: rich text with a floating toolbar or a slash menu, Markdown, code, and comments, suggestions and mentions inside the text.',
  'emoji-picker':
    'Emoji pickers: search and skin tones, a quick reaction bar, reactions on messages and an icon for a page.',
  gantt:
    'Plans drawn on a calendar: what starts when, what waits for what, and what is late. Bars move and stretch by the day, with the pointer or the arrow keys.',
  kanban:
    'Work laid out in columns, moved by hand or from the keyboard. From a plain repair board to swimlanes, limits, filters and moves in groups.',
  menubar:
    'The row of menus at the top of a tool, where every command has a place and a shortcut. Each bar drives a working editor, table or player.',
  notes:
    'Notes: a searchable list, a board of sticky notes, an editor with checklists, and links, versions and sharing around them.',
  'number-field':
    'Numbers that are typed, stepped, held or dragged. The limits, the currency and the totals follow.',
  payment:
    'Everything around paying: a card that fills in as you type, a bill split to the cent, and a refund built line by line. Totals, taxes and credits are worked out for real.',
  'phone-input':
    'A number with its country, formatted while you type it. The picker finds a country by name, code or prefix.',
  'query-builder':
    'Query builders: nested rules, saved filters, a filter you read as a sentence and a segment with its size.',
  questionnaire:
    'Questionnaires: one question at a time, a scale, a matrix, a ranking, branching questions and a final review.',
  rating:
    'Marks given with one press, by halves when it matters, and read back without guessing. Every one works with the arrow keys.',
  resizable:
    'Panels that share the room and let you decide how much each one gets. Handles answer to the pointer and to the arrow keys, and side panels fold away.',
  scrollspy:
    'Scrollspies: a table of contents, reading progress, dots between sections and a side list for documentation.',
  sidebar:
    'Side navigation for an app: groups, trees, chats and channels, folded to icons or opened as a sheet when the room is short.',
  signature:
    'Signatures: drawn or typed, placed on a document, and initials on every part that needs them.',
  sortable:
    'Lists and grids put in order by hand. Drag with the pointer, or pick an item up with Space and move it with the arrows.',
  'tags-input':
    'Several short answers in one field: type, paste a list, or take a suggestion. Each entry is checked as it arrives.',
  'time-picker':
    'Hours chosen in columns or typed as you say them, on 12 or 24 hours. Clashes and closed hours are shown before you save.',
  tour: 'Product tours: a spotlight on each part, a first steps checklist, hint dots and a list of what is new.',
  trace:
    'Traces: a waterfall of spans, an agent run, a live log, status by day, an incident and two runs compared.',
  trading:
    'Screens for people who buy and sell: candles you can read with the arrow keys, an order that checks your cash, and a stop you drag on the chart. Prices are simulated, and every up or down has a sign as well as a color.',
  'user-menu':
    'The account button and what opens behind it: status, theme, other accounts, the plan and the way out.',
  'video-player':
    'Video players: full controls, chapters with a preview, captions you can set, and a trimmer with two handles. Reactions and comments sit on the timeline at the moment they were made.',
  'workspace-switcher':
    'Moving between workspaces, projects and environments: search, recent ones, invitations and a guard before production.',
  prompt:
    'Where people ask: composers that grow, a model and how hard it thinks, completions you take with Tab, rewrites shown as tracked changes, templates with their blanks and filters written in plain words.',
  answer:
    'Where the model answers: citations that light their sentence and source, thinking that folds once the answer starts, versions to switch between, models compared blind, and the artifact beside the chat.',
  agent:
    'Agents at work: the plan they follow and the person who approves it, lanes and graphs of who does what right now, hand-offs, trees of sub-agents, fleets, memory and the sources they search.',
  run: 'One run in detail: each tool call with its live timer and result, waterfalls of where the time went, the terminal it types in, how full the context is and what it all costs.',
  review:
    'What an agent asks a person to decide: approvals, permissions with their scope, how much it may do alone, diffs reviewed hunk by hunk, branches, extracted fields and the screen it drives.',
  voice:
    'Voice agents: an orb that listens, thinks and speaks, a voice note whose transcript follows the voice, and dictation into any field.',
  card: 'Cards that show what they hold: stacks and decks that turn, a ticket that adds up, figures that roll, a folder that fans out and a globe that draws its routes. Each one plays itself while it is on screen.',
  chart:
    'Charts that read themselves: a sentence that says what the chart shows, a hover that answers, a table behind every chart for screen readers, and data changes drawn as motion rather than a redraw.',
  illustration:
    'Living scenes for heroes, features and empty states. They play only while on screen and hold a still frame that still reads under reduced motion.',
  background:
    'Quiet fields to set behind a hero or a band, in one hue. They draw only while visible and stand still under reduced motion.',
  'text-effect':
    'Text that types, slices, lights up or forms out of characters, for marketing pages. The words stay readable to screen readers whatever the effect does.',
  effect:
    'Cards that fan out or lean with the pointer, cursors with a name, a light that runs once around a pill.',
  loading:
    'Skeletons that share one light and hand over to the content without moving the layout.',
  border:
    'Light that runs along an edge, or glows behind it, to point at one card.',
  number:
    'Figures that roll, count or slide to their new value, and stay readable while they do.',
  scroll:
    'Sections that answer the scroll: they stick, stack, appear or show how far you are.',
  marquee:
    'Rows of logos, cards or words that keep moving, and pause when a person looks closer.',
  image: 'Pictures that open, compare, follow the pointer or come closer.',
  cursor:
    'Things that answer the pointer: a cursor of your own, a pull, a light, a tilt.',
  device: 'Frames for a screen capture: two phones, a browser and a terminal.',
  transition:
    'Panels, groups and toolbars that change size or content without a jump.',
};

export function categoryIntroOf(slug: string) {
  return CATEGORY_INTROS[slug] ?? GENERIC_INTRO;
}
