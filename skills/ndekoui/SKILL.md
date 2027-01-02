---
name: ndekoui
description: Finds, installs and composes ndekoui items (React components, blocks, templates, primitives and themes for Base UI, motion and Tailwind CSS 4) through the shadcn CLI or the ndekoui MCP server. Use when a React project has @ndeko items, when the user names ndekoui, or when they ask for a screen, a block or an animated component in a project set up with shadcn.
---

# ndekoui

ndekoui is a shadcn registry named `@ndeko`. An item is source code: the CLI copies it into the project with the items it needs, and the project owns it from then on.

## Before you install

1. Read `components.json`. Without it, run `npx shadcn@latest init` first, with the user's agreement.
2. Check that the project uses React 19 and Tailwind CSS 4.
3. Look at what is already there. An item that is installed is imported, never installed twice.

## Find an item

- With the ndekoui MCP server connected: `search_items`, then `get_item` to read the source.
- Without it: `npx shadcn@latest search @ndeko -q "pricing" -l 10`, then `npx shadcn@latest view @ndeko/<name>`.

Names follow the kind of item:

| Kind              | Name                   | Example                        |
| ----------------- | ---------------------- | ------------------------------ |
| Primitive         | its own name           | `button`, `dialog`, `select`   |
| Component         | family and number      | `button-01`, `input-42`        |
| Motion component  | `motion-` and its name | `motion-text-effect`           |
| Block or template | group and number       | `pricing-01`, `application-01` |
| Theme             | `theme-` and its name  | `theme-ocean`                  |
| Text style        | `typeset`              | `typeset`                      |

Never invent a name. Search first.

## Install it

```bash
npx shadcn@latest add @ndeko/<name> --dry-run
npx shadcn@latest add @ndeko/<name>
```

- `--dry-run` shows the files, the packages and the CSS before anything is written.
- `--overwrite` replaces files the project has already, such as `lib/utils.ts` and `components/ui/button.tsx`. Ask before you use it when those files were edited.
- The theme, the icons and the primitives come with the item. Do not add them by hand.

## Compose it

- Primitives are built on Base UI. Compose with `render`, never `asChild`: `<TooltipTrigger render={<Button variant="outline" size="icon" aria-label="Copy" />}>`.
- A link that looks like a button is `<Button render={<a href="/pricing" />} nativeButton={false}>`.
- `ToggleGroup`, `Accordion` and a multiple `Select` take arrays, such as `defaultValue={['a']}`.
- Import icons from the installed icons module, never from the icon package.

## Keep its look

- Use the tokens of the theme: `bg-card`, `text-muted-foreground`, `text-primary-ink` for brand text. No raw palette class and no hex value.
- Draw the outline of a surface with `hairline-ring ring-border`, and keep real borders for separators.
- Change colours in the theme, not in each component.
- Put rendered Markdown inside `class="typeset"`, from the `typeset` item.

## Keep its motion

- Animate `transform` and `opacity`. Keep exits faster than entrances.
- Read `usePrefersReducedMotion()` before anything moves, and keep only the fade when it is true.
- No motion on page load inside an application, nor on hover of something that cannot be clicked.

## Check your work

Run the project's own type check and linter, then open the page in light and dark.

Docs: https://ui.ndekocode.dev/docs. MCP server: https://ui.ndekocode.dev/mcp/connect.
