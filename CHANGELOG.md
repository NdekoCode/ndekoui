# Changelog

Every release of ndekoui. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the version follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html). The counts of a release are the ones it shipped with; the current counts are in the [README](https://github.com/NdekoCode/ndekoui/blob/main/README.md).

## Unreleased

What reached the main branch since 1.0.0, last updated on 2027-01-02. The site and the registry serve the main branch, so these items can be installed now.

### New items

- **335 component variants**, with new families for sidebars, user menus, workspace switchers, data grids, kanban boards, colour pickers, command palettes, editors, audio and video players, payments, trading, crypto and an AI studio.
- **35 blocks**: app shells, sign-in flows, settings, trading, crypto and AI studio.
- **24 templates**: twenty applications and four complete sign-in flows.
- **30 primitives**.

### New on the site

- Guides for theming, dark mode, rendered Markdown, the CLI, `components.json`, package imports, monorepos and the registry.
- `typeset`, a text style for rendered Markdown, installed on its own.
- A skill for AI editors: `npx skills add NdekoCode/ndekoui`.
- A new home page, and one layout for every page.

### Changed addresses

- The 75 motion components left `/docs` for their category under `/components`, with the same examples, installation and props. The old `/docs/<name>` addresses are gone. The names of the items did not change, so the install commands are the same.

### Changed props

- `CarouselProgress` of `motion-carousel` no longer takes `type`. The time left before the next slide is now a ring around `CarouselAutoplayToggle`, so remove `type='autoplay'` when you update the file.

### Fixed items

- `animated-size` no longer stops a smooth scroll when it first measures itself.
- `motion-number` keeps its digits left to right in a right-to-left page.
- Avatar stacks count the members they hide.

## 1.0.0 - 2026-11-16

The first public release.

### What the library contains

- **842 component variants across 49 families**, numbered inside each family (`button-01` to `button-66`): inputs, selects, date pickers, tables, charts, notifications, comments, agents, prompts and more.
- **75 motion effects**: text effects, scroll animations, marquees, device frames and more.
- **150 blocks**: whole sections of a product, from app shells, boards and dashboards to settings, pricing, heroes and agent operations.
- **21 templates**: complete pages in 14 kinds, from sign in and settings to dashboards, agent workspaces and docs.
- **90 primitives** on Base UI, each with its code and its install command at [/kit](https://ui.ndekocode.dev/kit).
- **9 colour themes** on top of the base theme, measured for contrast in light and dark, and a generator that writes a theme from a hue.
- 13 hooks and 14 helper libraries, installed with the items that use them.

Everything is MIT licensed, built on Base UI, motion and Tailwind CSS 4, and animates its changes of state.

### Install

- `npx shadcn@latest add @ndeko/<name>` installs any item: shadcn lists `@ndeko` in its registry directory, so `components.json` needs no entry.
- `npx shadcn@latest add https://ui.ndekocode.dev/r/<name>.json` does the same with an older shadcn CLI.
- The MCP server at `https://ui.ndekocode.dev/mcp` lets Claude, Codex, Cursor and other editors search the catalogue, read an item and install it.

### Added

- Every count on the site, in llms.txt and in the README comes from the registry index, so they always agree. `pnpm stats:readme` rewrites the README counts and `pnpm stats:about` prints the GitHub About line.
- The site wraps every page in `MotionConfig reducedMotion='user'`, and the installation page shows how to do the same in an app.
- Every catalogue page and every full-page preview has its own share card for LinkedIn and X.
- The footer names the author, Arick Bulakali, with links to his profiles.
