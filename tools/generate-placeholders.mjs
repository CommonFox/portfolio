import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const OUT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/assets/photos');
const COLORS = [
  '#3a3a3a', '#5c4b3a', '#2f4a3d', '#4a3a4f', '#3a4a5c', '#5c3a3a',
  '#4a4a2f', '#2f3a4a', '#4f3a4a', '#3a5c4b', '#4a3a3a', '#3a4a4a',
];

mkdirSync(OUT_DIR, { recursive: true });

for (const [index, color] of COLORS.entries()) {
  const num = String(index + 1).padStart(2, '0');
  const outPath = path.join(OUT_DIR, `placeholder-${num}.jpg`);
  await sharp({
    create: { width: 1200, height: 1200, channels: 3, background: color },
  })
    .jpeg({ quality: 80 })
    .toFile(outPath);
  console.log(`wrote ${outPath}`);
}
