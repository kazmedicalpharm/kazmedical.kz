// Ретушь фото приёмного отделения: убирает выдуманную подпись «HOSPITAL NETWORK» под «KAZ Medical» на матрасах.
// Исходник (как прислал пользователь) — src/img/ward-src.png, результат — src/img/ward.png, дальше его режет photos.mjs.
//   node tools/retouch-ward.mjs [--preview]   (--preview — увеличенные фрагменты до/после в shots/retouch-*.png)
// Каждая подпись задана осевой линией a→b (по ней идёт текст), полувысотой h и запасом m по длине.
// Внутри полосы светлые пиксели букв (красный канал заметно выше, чем у бирюзовой ткани) заполняются
// диффузией от соседней ткани — буквы тонкие, ткань гладкая, поэтому заплатка не видна.
import sharp from 'sharp';

const SRC = 'src/img/ward-src.png', OUT = 'src/img/ward.png';
const AREAS = [
  { a: [96, 629], b: [185, 609], h: 8, m: 3 },     // кровать 2, спинная секция
  { a: [1291, 612], b: [1377, 633.5], h: 7.5, m: 3 },    // кровать 1, спинная секция
  { a: [417, 734], b: [483, 734], h: 3.6, m: 1 },      // кровать 2, ножная секция
  { a: [991, 737], b: [1056, 737], h: 3.6, m: 1 },     // кровать 1, ножная секция
  { a: [1148, 545], b: [1210, 560], h: 5.5, m: 3 },  // кровать 6
  { a: [279, 557.5], b: [331, 546], h: 5.5, m: 3 },  // кровать 3
];

const img = sharp(SRC);
const { width: W, height: H } = await img.metadata();
const px = await img.removeAlpha().raw().toBuffer();
const before = Buffer.from(px);
const idx = (x, y) => (y * W + x) * 3;

for (const { a, b, h, m } of AREAS) {
  const len = b[0] - a[0], x0 = Math.floor(a[0] - m), x1 = Math.ceil(b[0] + m);
  const inside = (x, y) => { const t = (x - a[0]) / len; return Math.abs(y - (a[1] + t * (b[1] - a[1]))) <= h; };
  const pts = [];
  for (let x = x0; x <= x1; x++) for (let y = Math.floor(Math.min(a[1], b[1]) - h - 2); y <= Math.ceil(Math.max(a[1], b[1]) + h + 2); y++) if (inside(x, y)) pts.push([x, y]);
  // фон — медиана красного канала по полосе (букв меньше, чем ткани)
  const reds = pts.map(([x, y]) => px[idx(x, y)]).sort((p, q) => p - q);
  const bgR = reds[Math.floor(reds.length * 0.4)];
  const mask = new Set();
  for (const [x, y] of pts) if (px[idx(x, y)] > bgR + 12) for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) if (inside(x + dx, y + dy)) mask.add((y + dy) * W + (x + dx));
  // диффузия: каждая точка маски = среднее соседей, границы (ткань) неподвижны
  const list = [...mask];
  for (const k of list) { const i = k * 3; px[i] = bgR; }
  for (let it = 0; it < 400; it++) for (const k of list) {
    const x = k % W, y = (k / W) | 0, s = [0, 0, 0];
    let n = 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const j = idx(x + dx, y + dy);
      s[0] += px[j]; s[1] += px[j + 1]; s[2] += px[j + 2]; n++;
    }
    const i = k * 3;
    px[i] = s[0] / n; px[i + 1] = s[1] / n; px[i + 2] = s[2] / n;
  }
  // лёгкое зерно, как у остальной ткани на фото
  for (const k of list) for (let c = 0; c < 3; c++) { const i = k * 3 + c; px[i] = Math.max(0, Math.min(255, px[i] + (Math.random() - 0.5) * 3)); }
  console.log(`подпись ${a.join(',')}: закрашено ${list.length} px`);
}

await sharp(px, { raw: { width: W, height: H, channels: 3 } }).png({ compressionLevel: 9 }).toFile(OUT);
console.log(OUT);

if (process.argv.includes('--preview')) {
  const K = 5, tiles = [];
  for (const [i, { a, b, h }] of AREAS.entries()) {
    const l = Math.max(0, Math.floor(a[0] - 16)), t = Math.max(0, Math.floor(Math.min(a[1], b[1]) - h - 26)), w = Math.ceil(b[0] - a[0] + 32), hh = Math.ceil(Math.abs(b[1] - a[1]) + 2 * h + 40);
    for (const [name, buf] of [['до', before], ['после', px]]) {
      const tile = await sharp(buf, { raw: { width: W, height: H, channels: 3 } }).extract({ left: l, top: t, width: w, height: hh }).resize({ width: w * K, kernel: 'lanczos3' }).png().toBuffer();
      tiles.push({ i, name, tile });
    }
  }
  for (const [i] of AREAS.entries()) {
    const [p, q] = tiles.filter((x) => x.i === i);
    const mp = await sharp(p.tile).metadata();
    await sharp({ create: { width: mp.width * 2 + 10, height: mp.height, channels: 3, background: '#fff' } })
      .composite([{ input: p.tile, left: 0, top: 0 }, { input: q.tile, left: mp.width + 10, top: 0 }]).png().toFile(`shots/retouch-${i + 1}.png`);
  }
}
