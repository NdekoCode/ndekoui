# Third-party notices

ndekoui includes or adapts work from the projects below. Each keeps its own licence and copyright notice.

## Motion Primitives

The motion components in `components/core`, their examples in `app/docs` and the original documentation site come from Motion Primitives (<https://github.com/ibelick/motion-primitives>).

```text
MIT License

Copyright (c) 2024 ibelick

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Origin UI

The compositions under `registry/ndeko/components` are redrawn from the Origin UI catalogue, as published under the MIT licence up to commit `921a9b2e` (2025-08-07) of <https://github.com/origin-space/originui> (the repository now lives at <https://github.com/cosscom/coss>). Later versions of that repository carry another licence and are not used.

```text
MIT License

Copyright (c) 2025 Origin UI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## prompt-kit

The chat primitives under `registry/ndeko/ui/chat-*` are adapted from prompt-kit at commit `5a94966` (2026-09-28) of <https://github.com/ibelick/prompt-kit>, redrawn on the ndekoui primitives, tokens and recipes.

```text
MIT License

Copyright (c) 2025 Julien Thibeaut

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Tailark

The bar of `registry/ndeko/components/navbar/_parts/mega-header.tsx` (its row, its menu button and the way it narrows on scroll) is adapted from the headers of Tailark Blocks at commit `81396981` (2026-07-29) of <https://github.com/tailark/blocks>, redrawn on the ndekoui primitives and tokens.

```text
MIT License

Copyright (c) 2025 Irung

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## React Spectrum

`hooks/usePreventScroll.tsx` is adapted from `usePreventScroll` in React Aria, part of React Spectrum (<https://github.com/adobe/react-spectrum>), Copyright 2020 Adobe. It is licensed under the Apache License, Version 2.0; the full text is in `LICENSES/Apache-2.0.txt`. The file was modified for ndekoui: types, formatting and lint fixes.

## Simple Icons

The brand marks in `registry/ndeko/lib/brand-logos.tsx`, the v0, Cursor and Claude marks of the site's Open in menu (`app/_site/open-in/tool-marks.tsx`), and the client marks of the MCP page (`app/mcp/_components/client-marks.tsx`), are SVG paths and colours taken from Simple Icons 16.33.0 (<https://github.com/simple-icons/simple-icons>), released under CC0 1.0 Universal. Every mark is a trademark of its owner. It is shown only to name the tool a block connects to, and its use stays subject to that brand's own guidelines. No brand endorses ndekoui.

## LobeHub Icons

The OpenAI (ChatGPT), Codex and Kiro marks in `app/_site/brand-marks.tsx`, and the OpenAI, xAI, Grok, Cohere, Groq, Qwen, GitHub Copilot and Codex marks in `registry/ndeko/lib/brand-logos.tsx`, are SVG paths from `@lobehub/icons-static-svg` 1.102.0 (<https://github.com/lobehub/lobe-icons>), declared MIT by its author, LobeHub. The Kiro ghost is cut out of the Kiro app icon of that set. Every mark is a trademark of its owner, shown only to name the tool, and no brand endorses ndekoui.

```text
MIT License

Copyright (c) LobeHub

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Iconify Logos

The coloured marks in `public/brands` (VS Code, Lovable, npm, pnpm, yarn and bun) come from `@iconify-json/logos` 1.2.19 (<https://github.com/gilbarbara/logos>, by Gil Barbara), released under CC0 1.0 Universal. The pnpm mark keeps its squares and leaves out its word, which cannot be read at icon size. Every mark is a trademark of its owner, shown only to name the tool, and no brand endorses ndekoui.

## dotted-map

The land grid in `components/core/dotted-map-points.ts` is generated once by `scripts/generate-dotted-map.ts` from the countries data that ships with dotted-map (<https://github.com/NTag/dotted-map>, MIT).

## Sounds and photographs of the examples

The recordings of `public/audio` are dedicated to the public domain under CC0 1.0 and were shortened: "Drops", "Parallel Universe" and "Road In The Forest" by Andrewkn, "Piano Minimalist" by nome_diva, "frozen fjords only guitar" by mareproduction and "Real Chill Beat" by Seth_Makes_Sounds, all from [Freesound](https://freesound.org). So are the two voice messages, "Woman Leaving a Phone Message" by Sample_Me and "a girl describing love tiredly" by buggly. The chapter of "Three Men in a Boat" by Jerome K. Jerome is read by Nick Bulka for [LibriVox](https://librivox.org), in the public domain.

Covers in `public/images/albums`, from [Wikimedia Commons](https://commons.wikimedia.org): `salt-road` by Z3lvs, `low-tide` by an unnamed author and `glasshouse-hours` by Nagarjunan A under CC0 1.0, `paper-lanterns` by the National Park Service in the public domain.

In `public/images/samples`, eight photographs come from [StockSnap](https://stocksnap.io) under CC0 1.0: `attic` by Breather, `bath` by Authentic Stock, `bedroom` by Mary Whitney, `kitchen` by Jordan Sanchez, `living` by Joshua Ness, `loft` by Jay Mantri, `studio` by Dan Gold and `terrace` by Tarren Bailey.

The others come from [Unsplash](https://unsplash.com) under the [Unsplash License](https://unsplash.com/license), not under the MIT License of this project: `barn` by Philipp Reiner, `boat` by Wes Carr, `cabin` by Alexander Shustov, `desk` by Craig Garner, `farmhouse` by Chris Adams, `ferry` by Fré Sonneveld, `fog` by Michal Kubicek, `hands` by Alejandro Escamilla, `hut` by Matteo Minelli, `lantern` by Matthew Skinner, `machines` by Florian Klauer, `marigold` by Rick Waalders, `orchard` by Rula Sibai, `rain` by Riley Briggs, `river` by Paul Jarvis, `road` by Alex Talmon, `snow` by Sylwia Bartyzel and `train` by Tiago Gerken. They illustrate the site only: no installed item contains them.

In `public/images/samples`, these photographs come from Unsplash under the same license: `typewriter` by Sergey Zolkin, `mug` by Shyamanta Baruah, `clock` by petradr, `watch` by Sonja Langford, `reader` by James Tarbotton, `scarf` by Eli DeFaria, `raincoat` by Jordan Sanchez, `backpack` by Steven Lewis, `berries` by Devin Rajaram, `canoe` by Roberto Nickson, `fern` by John French, `salt` by Roger Burkhard, `kiln` by Sebastian Boguszewicz and `slip` by Matthew Wiebe.

The scenes 04 and 06 of `public/images/scenes`, by Z3lvs under CC0 1.0, and the scene 07, by the National Park Service in the public domain, come from [Wikimedia Commons](https://commons.wikimedia.org).

The site also shows media that are not in this repository and are copied in when it is built: the clips of the video players, the other scenes, six album covers and most portraits come from [Mixkit](https://mixkit.co) under its [Stock Video Free License](https://mixkit.co/license/), and eight portraits come from [Unsplash](https://unsplash.com) under the [Unsplash License](https://unsplash.com/license), by Roksolana Zasiadko, Alexander Shustov, Benjamin Combs, hieu le, Lechon Kirb, Abigail Keenan, Gonzalo Poblete and Matthew Wiebe. The names and roles shown beside the portraits are invented.

The marks of `public/images/agents` belong to their owners and name the model a sample agent runs on.

## Dependencies

These are installed as packages and keep their own licences:

- MIT: Base UI (`@base-ui/react`), motion, Hugeicons (`@hugeicons/react`, `@hugeicons/core-free-icons`), clsx, tailwind-merge, cmdk, sonner, react-day-picker, date-fns, `@tanstack/react-table`, `@dnd-kit/*`, `@headless-tree/*`, `@origin-space/image-cropper`, react-payment-inputs, react-phone-number-input, use-mask-input, use-stick-to-bottom, react-markdown, remark-gfm, remark-breaks, marked, shiki, cobe, zod and, at build time only, dotted-map.
- Apache-2.0: class-variance-authority, react-aria, react-aria-components, `@internationalized/date`, mcp-handler and `@modelcontextprotocol/server`.
