/** The long samples of the page: MDX takes two spaces off each line of a sample written in it. */
export const CHANGED_COLOUR = `:root {
  --primary: hsl(262 80% 50%);
}

.dark {
  --primary: hsl(262 80% 60%);
}`;

export const NEW_TOKEN = `:root {
  --highlight: hsl(48 96% 80%);
}

.dark {
  --highlight: hsl(48 60% 30%);
}

@theme inline {
  --color-highlight: var(--highlight);
}`;
