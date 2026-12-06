// Нарезка фото из архива клиента (оригиналы 6720×4480) в WebP нескольких размеров.
// Браузер сам берёт нужный размер через srcset — на экранах с масштабом 125–200% фото остаются чёткими.
//   node photos.mjs          — нарезать только то, чего ещё нет
//   node photos.mjs --force  — перенарезать всё
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';

export const SIZES = { xs: 480, s: 800, m: 1200, '': 1600, l: 2400 }; // суффикс файла → ширина
const zip = '../55555.zip';
const out = 'site/assets/img/p';
const force = process.argv.includes('--force');
mkdirSync(out, { recursive: true });
const ids = ['004', '001', '007', '005', '012', '026', '053', '045', '051', '056', '064', '068', '128', '125', '136', '141', '123', '134', '107', '106', '055',
  '037', '038', '039', '021', '020', '022', '029', '028', '030', '018', '019', '042', '031', '032', '040', '035', '036', '088', '014', '086'];
const file = (id, suf) => `${out}/${id}${suf ? '-' + suf : ''}.webp`;
let done = 0;
for (const id of ids) {
  if (!force && Object.keys(SIZES).every((suf) => existsSync(file(id, suf)))) continue;
  const buf = execFileSync('unzip', ['-p', zip, `${id}001.JPG`], { maxBuffer: 64 * 1024 * 1024 });
  const base = sharp(buf).rotate();
  for (const [suf, w] of Object.entries(SIZES)) {
    await base.clone()
      .resize({ width: w, kernel: 'lanczos3' })
      .sharpen({ sigma: w <= 800 ? 0.6 : 0.45 })
      .webp({ quality: w >= 1600 ? 80 : 84, smartSubsample: true, effort: 5 })
      .toFile(file(id, suf));
  }
  done++;
  process.stdout.write(`${id} `);
}
console.log(`\nфото: ${ids.length}, нарезано заново: ${done}`);

// Кадр для первого экрана: 125 (Comfort Plus в полной комплектации), обрезан по кровати со стойками.
// Доли от ширины и высоты оригинала; соотношение ≈ 6:5, чтобы кровать помещалась целиком на любом экране.
const HERO = { id: '125', x: [0.06, 0.86], y: [0, 1], widths: [900, 1400, 2000] };
if (force || !HERO.widths.every((w) => existsSync(`${out}/hero-${w}.webp`))) {
  const buf = execFileSync('unzip', ['-p', zip, `${HERO.id}001.JPG`], { maxBuffer: 64 * 1024 * 1024 });
  const img = sharp(buf).rotate();
  const { width, height } = await img.metadata();
  const crop = { left: Math.round(width * HERO.x[0]), top: Math.round(height * HERO.y[0]), width: Math.round(width * (HERO.x[1] - HERO.x[0])), height: Math.round(height * (HERO.y[1] - HERO.y[0])) };
  for (const w of HERO.widths) {
    await img.clone().extract(crop).resize({ width: w, kernel: 'lanczos3' }).sharpen({ sigma: 0.45 })
      .webp({ quality: 82, smartSubsample: true, effort: 5 }).toFile(`${out}/hero-${w}.webp`);
  }
  console.log('первый экран:', HERO.widths.join(', '));
}

// Фото палаты: оригинал 1999×1499 извлечён из презентации клиента (слайд 15) → src/img/ward-original.jpg
const ward = 'src/img/ward-original.jpg', wout = 'site/assets/img';
if (force || !existsSync(`${wout}/ward-l.webp`)) {
  for (const [suf, w] of [['-m', 1000], ['', 1600], ['-l', 1999]]) {
    await sharp(ward).resize({ width: w }).sharpen({ sigma: w < 1999 ? 0.45 : 0.3 }).webp({ quality: 82, smartSubsample: true, effort: 5 }).toFile(`${wout}/ward${suf}.webp`);
  }
  await sharp(ward).resize({ width: 1000 }).sharpen({ sigma: 0.45 }).jpeg({ quality: 84, mozjpeg: true }).toFile(`${wout}/ward.jpg`);
  console.log('фото палаты: 1000, 1600, 1999');
}
