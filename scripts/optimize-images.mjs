// usage: npm i -D sharp && node scripts/optimize-images.mjs
// converts every png/jpg in assets/ to webp (same name), quality 75, never upscales
// lab.* is sized 287w, plus a 207w variant (lab-207w.webp) for the mobile srcset
import sharp from 'sharp';
import { readdir, stat } from 'node:fs/promises';
import { extname, basename, join } from 'node:path';

const dir = 'assets';
const max_width = 640;
for (const file of await readdir(dir)) {
  const ext = extname(file).toLowerCase();
  if (!['.png', '.jpg', '.jpeg'].includes(ext)) continue;
  const out = join(dir, basename(file, ext) + '.webp');
  const name = basename(file, ext);
  const width = name === 'lab' ? 287 : max_width;
  if (name === 'lab') {
    await sharp(join(dir, file)).resize({ width: 207, withoutEnlargement: true }).webp({ quality: 75, effort: 6 }).toFile(join(dir, 'lab-207w.webp'));
  }
  const info = await sharp(join(dir, file))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 75, effort: 6 })
    .toFile(out);
  const before = (await stat(join(dir, file))).size;
  console.log(`${file} ${(before / 1024).toFixed(1)} KiB -> ${out} ${(info.size / 1024).toFixed(1)} KiB (${info.width}x${info.height})`);
}
