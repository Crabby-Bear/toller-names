/**
 * fetch-images.js
 * Downloads Nova Scotia Duck Tolling Retriever photos from Unsplash and/or Pexels.
 * Usage: node scripts/fetch-images.js
 * Env vars: UNSPLASH_ACCESS_KEY, PEXELS_API_KEY
 */
import 'dotenv/config';
import { createWriteStream, writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import https from 'https';
import http from 'http';

const __dirname = dirname(fileURLToPath(import.meta.url));
const IMAGES_DIR = join(__dirname, '..', '..', 'images');
const ATTRIBUTIONS_PATH = join(__dirname, '..', '..', 'ATTRIBUTIONS.md');

mkdirSync(IMAGES_DIR, { recursive: true });

const attributions = [];

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    const file = createWriteStream(dest);
    protocol.get(url, response => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        file.close();
        return download(response.headers.location, dest).then(resolve).catch(reject);
      }
      response.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', err => {
      file.close();
      reject(err);
    });
  });
}

async function fetchJson(url, headers = {}) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    const opts = new URL(url);
    const options = {
      hostname: opts.hostname,
      path: opts.pathname + opts.search,
      headers: {
        'User-Agent': 'Toller Names Image Fetcher/1.0',
        ...headers,
      },
    };
    protocol.get(options, res => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

// --- Unsplash ---
async function fetchFromUnsplash(key, count = 10) {
  console.log('📷 Fetching from Unsplash...');
  const query = 'Nova Scotia Duck Tolling Retriever';
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=${count}&orientation=landscape`;
  const data = await fetchJson(url, { Authorization: `Client-ID ${key}` });

  if (!data.results) {
    console.error('Unsplash error:', JSON.stringify(data));
    return;
  }

  for (const photo of data.results) {
    const filename = `unsplash-${photo.id}.jpg`;
    const dest = join(IMAGES_DIR, filename);
    console.log(`  Downloading ${filename}...`);
    try {
      await download(photo.urls.regular, dest);
      attributions.push({
        filename,
        source: 'Unsplash',
        photographer: photo.user.name,
        photographer_url: photo.user.links.html,
        photo_url: photo.links.html,
        license: 'Unsplash License',
      });
    } catch (err) {
      console.error(`  Failed: ${err.message}`);
    }
  }
}

// --- Pexels ---
async function fetchFromPexels(key, count = 10) {
  console.log('📷 Fetching from Pexels...');
  const query = 'Nova Scotia Duck Tolling Retriever';
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=${count}&orientation=landscape`;
  const data = await fetchJson(url, { Authorization: key });

  if (!data.photos) {
    console.error('Pexels error:', JSON.stringify(data));
    return;
  }

  for (const photo of data.photos) {
    const filename = `pexels-${photo.id}.jpg`;
    const dest = join(IMAGES_DIR, filename);
    console.log(`  Downloading ${filename}...`);
    try {
      await download(photo.src.large, dest);
      attributions.push({
        filename,
        source: 'Pexels',
        photographer: photo.photographer,
        photographer_url: photo.photographer_url,
        photo_url: photo.url,
        license: 'Pexels License',
      });
    } catch (err) {
      console.error(`  Failed: ${err.message}`);
    }
  }
}

// --- Main ---
const UNSPLASH_KEY = process.env.UNSPLASH_ACCESS_KEY;
const PEXELS_KEY = process.env.PEXELS_API_KEY;

if (!UNSPLASH_KEY && !PEXELS_KEY) {
  console.error('❌ No API keys found. Set UNSPLASH_ACCESS_KEY and/or PEXELS_API_KEY in .env');
  process.exit(1);
}

if (UNSPLASH_KEY) await fetchFromUnsplash(UNSPLASH_KEY);
if (PEXELS_KEY) await fetchFromPexels(PEXELS_KEY);

// Write attributions
const lines = [
  '# Image Attributions',
  '',
  'Images in this gallery are sourced from third-party providers.',
  'Please respect their licenses.',
  '',
];
for (const a of attributions) {
  lines.push(`## ${a.filename}`);
  lines.push(`- **Source:** ${a.source}`);
  lines.push(`- **Photographer:** [${a.photographer}](${a.photographer_url})`);
  lines.push(`- **Photo URL:** ${a.photo_url}`);
  lines.push(`- **License:** ${a.license}`);
  lines.push('');
}
writeFileSync(ATTRIBUTIONS_PATH, lines.join('\n'));

console.log(`\n✅ Downloaded ${attributions.length} images to ${IMAGES_DIR}`);
console.log(`📝 Attributions written to ATTRIBUTIONS.md`);
