// Нарезка фото из архива клиента: большие для галереи и маленькие для карточек, формат WebP
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
const zip = '../55555.zip';
const out = 'site/assets/img/p';
mkdirSync(out, { recursive: true });
const ids = ['004', '001', '007', '005', '012', '026', '053', '045', '051', '056', '064', '068', '128', '125', '136', '141', '123', '134', '107', '106', '055',
  '037', '038', '039', '021', '020', '022', '029', '028', '030', '018', '019', '042', '031', '032', '040', '035', '036', '088', '014', '086'];
for (const id of ids) {
  const big = `${out}/${id}.webp`, small = `${out}/${id}-s.webp`;
  if (existsSync(big) && existsSync(small)) continue;
  const buf = execFileSync('unzip', ['-p', zip, `${id}001.JPG`], { maxBuffer: 64 * 1024 * 1024 });
  const img = sharp(buf).rotate();
  await img.clone().resize({ width: 1600 }).webp({ quality: 78 }).toFile(big);
  await img.clone().resize({ width: 760 }).webp({ quality: 76 }).toFile(small);
}
console.log('photos', ids.length);
