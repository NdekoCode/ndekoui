import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import createMDX from '@next/mdx';

const MEDIA_FOLDER = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  'public/media'
);

const FETCHED_SCENES = '/images/scenes/:file(scene-0[12358].svg)';

/*
 * For `next dev` only: `public/_redirects` does the same online. Without the files of
 * `scripts/fetch-media.mjs`, the examples keep the drawings of this repository.
 */
function mediaRewrites() {
  if (!fs.existsSync(MEDIA_FOLDER)) {
    return [];
  }
  return [
    { source: '/videos/:file', destination: '/media/videos/:file' },
    { source: FETCHED_SCENES, destination: '/media/scenes/:file' },
  ];
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'md', 'mdx'],
  // The site is served as files by Cloudflare, see `host/`.
  output: 'export',
  images: { unoptimized: true },
  async rewrites() {
    return { beforeFiles: mediaRewrites() };
  },
};

const withMDX = createMDX({
  extension: /\.mdx?$/,
  options: {
    remarkPlugins: ['remark-gfm'],
  },
});

export default withMDX(nextConfig);
