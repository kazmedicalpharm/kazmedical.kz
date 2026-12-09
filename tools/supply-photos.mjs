// Фото поставляемых товаров из списка клиента (Excel «发哈萨克斯坦产品清单.xlsx», лежит в ../materials-2026-12)
// и картинка для первого экрана.
//   node tools/supply-photos.mjs
//
// Исходники — src/img/x/<slug>.(jpg|png): картинки, вынутые из Excel. Здесь они только приводятся к одному виду:
// белый фон, товар по центру с полями, не больше 900 px. Фото с чужими водяными знаками и слишком мелкие
// в src/img/x не кладём — на сайте вместо них аккуратная заглушка «Фото скоро».
// Первый экран: src/img/hero-set.webp (кровать с оснащением, присланная картинка) → site/assets/img/hero/.
import sharp from 'sharp';
import { readdirSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const SRC = 'src/img/x', OUT = 'site/assets/img/x', HERO = 'site/assets/img/hero';
mkdirSync(OUT, { recursive: true });
mkdirSync(HERO, { recursive: true });

// Обрезка краёв (px исходника): у подъёмника внизу надпись маркетплейса, у кресла-туалета серая линия сверху
const CUT = { 'podemnik-dlya-peremeshcheniya': { bottom: 34 }, 'kreslo-tualet': { top: 3 } };

for (const f of readdirSync(SRC)) {
  const slug = f.replace(/\.(jpe?g|png|webp)$/i, '');
  let img = sharp(path.join(SRC, f)).rotate().flatten({ background: '#ffffff' });
  const meta = await sharp(path.join(SRC, f)).metadata();
  const cut = { top: 0, bottom: 0, ...CUT[slug] };
  if (CUT[slug]) img = img.extract({ left: 0, top: cut.top, width: meta.width, height: meta.height - cut.top - cut.bottom });
  // Срезаем белые поля и добавляем ровные — товар стоит по центру одинаково во всех карточках
  const trimmed = await img.png().toBuffer().then((b) => sharp(b).trim({ background: '#ffffff', threshold: 18 }).toBuffer({ resolveWithObject: true }));
  const { width: w, height: h } = trimmed.info;
  const pad = Math.round(Math.max(w, h) * 0.06);
  await sharp(trimmed.data)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: '#ffffff' })
    .resize({ width: 900, height: 900, fit: 'inside', withoutEnlargement: true, kernel: 'lanczos3' })
    .webp({ quality: 84, smartSubsample: true, effort: 5 })
    .toFile(path.join(OUT, `${slug}.webp`));
  process.stdout.write(`${slug} `);
}

// Первый экран: белый фон картинки растворяется в фоне блока (mix-blend-mode: multiply в стилях)
for (const w of [900, 1300, 1752]) {
  await sharp('src/img/hero-set.webp').resize({ width: w, kernel: 'lanczos3' }).webp({ quality: w > 1300 ? 82 : 84, smartSubsample: true, effort: 5 }).toFile(`${HERO}/set-${w}.webp`);
}
console.log('\nготово');
