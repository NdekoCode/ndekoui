/*
 * Copies the sample portraits, covers, scenes and clips into `public/media` before a build. Their licence does not
 * clearly cover handing the files out, so they are not in this repository.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const MEDIA_HOST = 'https://rs.ndekocode.dev';

const MEDIA_FOLDER = 'public/media';

const STYLES = 'app/fetched-media.css';

const PATIENCE_MS = 15_000;

const TRIES = 4;

const CLIPS = ['balloon', 'city', 'coast', 'harbour', 'lesson', 'person'];

const SCENES = ['01', '02', '03', '05', '08'];

// The Rust site keeps its pictures one folder deeper.
function addressOf(file) {
  if (file.startsWith('videos/')) {
    return `${MEDIA_HOST}/${file}`;
  }
  return `${MEDIA_HOST}/images/${file}`;
}

async function filesToFetch() {
  const styles = await fs.readFile(STYLES, 'utf8');
  const matches = styles.matchAll(/\/media\/([\w/.-]+)/g);
  const pictures = Array.from(matches, (match) => match[1]);
  const clips = CLIPS.map((name) => `videos/${name}.mp4`);
  const scenes = SCENES.map((number) => `scenes/scene-${number}.svg`);
  return new Set([...pictures, ...clips, ...scenes]);
}

async function copyFile(file) {
  const address = addressOf(file);
  const response = await fetch(address, {
    signal: AbortSignal.timeout(PATIENCE_MS),
  });
  const type = response.headers.get('content-type') ?? '';
  const isMedia = /^(image|video)\//.test(type);
  const isUsable = response.ok && isMedia;
  if (!isUsable) {
    throw new Error(`${address} answered ${response.status} ${type}`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  const target = path.join(MEDIA_FOLDER, file);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, bytes);
}

async function copyWithRetry(file) {
  for (let attempt = 1; attempt < TRIES; attempt += 1) {
    try {
      await copyFile(file);
      return;
    } catch (error) {
      console.warn(`Try ${attempt} failed for ${file}: ${error.message}`);
    }
  }
  await copyFile(file);
}

const files = await filesToFetch();
const copies = Array.from(files, (file) => copyWithRetry(file));
await Promise.all(copies);
console.log(`${files.size} sample media files in ${MEDIA_FOLDER}`);
