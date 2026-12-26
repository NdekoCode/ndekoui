export type Ink = 'indigo' | 'amber' | 'rose' | 'night' | 'tint';

/** The dark ground of the night card, of a photo card and of a block of code. */
export const NIGHT =
  '[--night:color-mix(in_oklab,var(--primary)_14%,oklch(0.16_0_0))] dark:[--night:color-mix(in_oklab,var(--primary)_9%,oklch(0.13_0_0))] bg-(--night) text-white [--ink-muted:oklch(0.8_0.02_280)]';

export const ON_PHOTO = `${NIGHT} min-h-72 [--ink-muted:rgb(255_255_255/0.86)]`;

/** Each ink sets the ground, the title and, in `--ink-muted`, the line under it. */
export const INKS: Record<Ink, string> = {
  indigo:
    'bg-[color-mix(in_oklab,var(--primary)_80%,black)] text-white [--ink-muted:color-mix(in_oklab,white_86%,var(--primary))] dark:bg-[color-mix(in_oklab,var(--primary)_46%,black)]',
  amber:
    'bg-[oklch(0.835_0.139_78)] text-[oklch(0.2_0.03_78)] [--ink-muted:oklch(0.32_0.05_78)] dark:bg-[oklch(0.35_0.07_74)] dark:text-white dark:[--ink-muted:oklch(0.86_0.05_78)]',
  rose: '[--rose:oklch(0.656_0.241_354.308)] bg-[color-mix(in_oklab,var(--rose)_46%,white)] text-[oklch(0.2_0.05_354)] [--ink-muted:oklch(0.33_0.09_354)] dark:bg-[color-mix(in_oklab,var(--rose)_40%,black)] dark:text-white dark:[--ink-muted:oklch(0.86_0.05_354)]',
  night: NIGHT,
  tint: 'bg-foreground/5 [--ink-muted:var(--muted-foreground)]',
};

/** A piece of interface resting on a coloured card. */
export const SHEET =
  'bg-card text-card-foreground hairline-ring ring-black/[0.075] shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_28px_-18px_rgb(0_0_0/0.14)] dark:ring-white/[0.07] dark:shadow-[0_12px_28px_-18px_rgb(0_0_0/0.5)]';
