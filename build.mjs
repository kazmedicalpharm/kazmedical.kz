// Сборка демо-сайта Kaz Medical: статичные страницы в папку site/.
//   node build.mjs
// Cloudflare Pages: команда сборки не нужна, папка публикации — site.
import { writeFileSync, readFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { MODELS, OPTIONS } from './src/models.js';
import { FURNITURE, SUPPLY, GROUPS, icon } from './src/catalog.js';

const OUT = 'site';
mkdirSync(`${OUT}/assets`, { recursive: true });
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Фото нарезаны в нескольких размерах (photos.mjs). Браузер сам берёт размер под экран и его масштаб.
const PW = [['xs', 480], ['s', 800], ['m', 1200], ['', 1600], ['l', 2400]];
const pSrc = (id, suf = '') => `/assets/img/p/${id}${suf ? '-' + suf : ''}.webp`;
const pSet = (id) => PW.map(([suf, w]) => `${pSrc(id, suf)} ${w}w`).join(', ');
const SZ = {
  card: '(max-width: 760px) 92vw, (max-width: 1180px) 46vw, (max-width: 1440px) 420px, 24vw',
  model: '(max-width: 760px) 46vw, (max-width: 1180px) 30vw, (max-width: 1440px) 270px, 18vw',
  hero: '(max-width: 1000px) 100vw, (max-width: 1440px) 840px, 58vw',
  gallery: '(max-width: 1000px) 100vw, (max-width: 1440px) 820px, 50vw',
  fig: '(max-width: 760px) 100vw, (max-width: 1440px) 640px, 50vw',
  thumb: '140px',
};
const pic = (id, sizes, { alt = '', eager = false } = {}) =>
  `<img src="${pSrc(id, 's')}" srcset="${pSet(id)}" sizes="${sizes}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
const wardImg = (alt) => `<img src="/assets/img/ward.webp" srcset="/assets/img/ward-m.webp 1000w, /assets/img/ward.webp 1448w" sizes="(max-width: 1360px) 100vw, (max-width: 1440px) 1300px, 90vw" alt="${esc(alt)}" loading="lazy" decoding="async">`;
const thumbs = (ids) => `<div class="thumbs">${ids.map((p, j) => `<button data-src="${pSrc(p, 's')}" data-srcset="${pSet(p)}" aria-current="${j === 0}">${pic(p, SZ.thumb)}</button>`).join('')}</div>`;

// Размеры в px → rem (16px = 1rem): на широких экранах корневой шрифт растёт (src/wide.css), и весь сайт вместе с ним.
// Условия @media и линии до 2px остаются в px.
const n2rem = (n) => `${+(n / 16).toFixed(5)}rem`;
const toRem = (css) => css.replace(/@media[^{]*\{|(\d*\.?\d+)px\b/g, (m, n) => (n === undefined || +n <= 2 ? m : n2rem(n)));
const htmlRem = (html) => html
  .replace(/ style="[^"]*"/g, toRem)
  .replace(/<svg width="([\d.]+)" height="([\d.]+)"/g, (m, w, h) => `<svg width="${n2rem(w)}" height="${n2rem(h)}"`);

// ---------- Данные ----------
const COMPANY = {
  legal: 'ТОО «Kaz Medical Pharm Group»', bin: '220540005866', address: 'г. Алматы, ул. Розыбакиева, 37Б',
  office: 'г. Алматы, Жетысуский район, ул. Талант', phone: '8 771 687 65 23', phoneHref: '+77716876523',
  phone2: '8 707 199 79 77', phone3: '8 747 546 90 27', email: 'kazmedical@list.ru', hours: 'Пн–Пт 9:00–19:00',
};
const RENDERS = { light: 'light', basic: 'basic', comfort: 'comfort', active: 'active', elite: 'elite' };
const imgOf = (m) => (m.photos && m.photos.length ? { src: pSrc(m.photos[0], 'xs'), pid: m.photos[0], render: false } : { src: `/assets/img/r/${RENDERS[m.id]}.webp`, render: true });
const tierOf = { light: 'Базовая', basic: 'Двухсекционная', comfort: 'Санитарное оснащение', active: 'Электропривод', elite: 'Премиум' };

const ACCESSORIES = [
  { id: 'kolesa', slug: 'kolesa-s-tormoznymi-fiksatorami', opt: 'wheels', name: 'Колёса с тормозными фиксаторами', photos: ['037', '038', '039'], lead: 'Колёсные опоры для кроватей Kaz Medical. Позволяют перемещать кровать по отделению и надёжно фиксировать её на месте.' },
  { id: 'ograzhdeniya', slug: 'bokovye-zashchitnye-ograzhdeniya', opt: 'rails', name: 'Боковые защитные ограждения', photos: ['021', '020', '022'], lead: 'Алюминиевые ограждения устанавливаются по бокам ложа и защищают пациента от падения с кровати.' },
  { id: 'stolik', slug: 'stolik-dlya-kormleniya', opt: 'table', name: 'Столик для кормления', photos: ['029', '028', '030'], lead: 'Столик устанавливается над кроватью: для кормления, приёма лекарств и личных вещей пациента.' },
  { id: 'infuzionnaya', slug: 'infuzionnaya-stoyka', opt: 'iv', name: 'Инфузионная стойка', photos: ['042'], lead: 'Стойка для размещения систем внутривенного введения препаратов. Крепится к кровати.' },
  { id: 'stoyka', slug: 'stoyka-dlya-podtyagivaniya', opt: 'trapeze', name: 'Стойка для подтягивания', photos: ['064'], lead: 'Дуга с ручкой над кроватью помогает пациенту самостоятельно менять положение тела.' },
  { id: 'matras', slug: 'matras-meditsinskiy', opt: 'mattress', name: 'Матрас медицинский', photos: ['018', '019'], lead: 'Секционный матрас в фирменном чехле Kaz Medical. Входит в комплект всех моделей кроватей.' },
];
const CARE = [
  { id: 'sudno', slug: 'sudno-podkladnoe', name: 'Судно подкладное', photos: ['031', '032', '040'], lead: 'Подкладное судно для ухода за лежачими пациентами.' },
  { id: 'utka', slug: 'utka-mochepriemnik', name: 'Утка-мочеприёмник', photos: ['035', '036'], lead: 'Мочеприёмник для лежачих пациентов.' },
];
const DOCS = [
  ...MODELS.map((m) => ({ type: 'ru', title: `Регистрационное удостоверение — ${m.name}`, note: 'Медицинское изделие' })),
  ...MODELS.map((m) => ({ type: 'manual', title: `Руководство по эксплуатации — ${m.name}`, note: 'Инструкция для персонала' })),
  { type: 'cert', title: 'Сертификат соответствия на продукцию', note: 'Кровати медицинские' },
  { type: 'cert', title: 'Справка о государственной регистрации', note: COMPANY.legal },
  { type: 'catalog', title: 'Каталог продукции Kaz Medical 2026', note: 'Модели, характеристики, оснащение' },
];
const DOC_TYPES = [['all', 'Все'], ['ru', 'Регистрационные удостоверения'], ['cert', 'Сертификаты'], ['manual', 'Инструкции'], ['catalog', 'Каталоги']];

// Фото поставляемых товаров — белый фон (tools/supply-photos.mjs); без фото — заглушка с иконкой раздела
const xSrc = (slug) => `/assets/img/x/${slug}.webp`;
const NOPHOTO = '/assets/img/x/nophoto.svg';

// Разделы каталога: у каждого своя страница
const SECTIONS = [
  { id: 'bed', group: 'made', name: 'Медицинские кровати', slug: 'krovati-meditsinskie', icon: 'bed', cover: { pid: '004' } },
  { id: 'acc', group: 'made', name: 'Аксессуары к кроватям', slug: 'aksessuary', icon: 'wheel', cover: { pid: '021' } },
  { id: FURNITURE.id, group: 'made', name: FURNITURE.name, slug: FURNITURE.slug, icon: FURNITURE.icon, lead: FURNITURE.lead },
  ...SUPPLY.map((s) => ({ id: s.id, group: s.group, name: s.name, slug: s.slug, icon: s.icon, lead: s.lead })),
];
const secOf = (id) => SECTIONS.find((x) => x.id === id);
// Обложки разделов — самые крупные и чёткие фото раздела
const COVERS = { kolyaski: 'elektricheskaya-kolyaska-vysokaya-spinka', khodunki: 'khodunki-s-vyemkoy', peremeshchenie: 'lestnichnyy-podemnik', ukhod: 'kreslo-tualet', kislorod: 'longfian-jay-5bw', pribory: 'khirurgicheskiy-otsasyvatel', stomatologiya: 'radioviziograf-xpectvision', kosmetologiya: 'gidropiling' };

// Все товары каталога: карточки, поиск, корзина. kind — раздел товара.
const PRODUCTS = [
  ...MODELS.map((m) => ({ id: m.id, kind: 'bed', href: `/${m.slug}`, name: m.name, sub: m.kind, img: imgOf(m), made: true, note: 'зависит от комплектации',
    specs: [['Секции', String(m.sections)], ['Регулировка', m.drive], ['Санитарное оснащение', m.included.includes('sanitary') ? 'есть' : 'нет']],
    f: { sections: m.sections, drive: m.included.includes('motor') ? 'electric' : m.sections === 1 ? 'none' : 'manual', sanitary: m.included.includes('sanitary'), wheels: m.included.includes('wheels') } })),
  ...ACCESSORIES.map((a) => ({ id: a.id, kind: 'acc', href: `/${a.slug}`, name: a.name, sub: 'Аксессуар к кроватям Kaz Medical', img: { src: pSrc(a.photos[0], 'xs'), pid: a.photos[0] }, made: true, note: 'зависит от комплектации',
    specs: [['Совместимость', compat(a.opt).filter(([, v]) => v !== '—').map(([n]) => n.replace('Kaz Medical ', '')).join(', ')]], f: {} })),
  ...FURNITURE.items.map((it) => ({ id: it.id, kind: 'mebel', href: `/${it.slug}`, name: it.name, sub: 'Медицинская мебель под заказ', img: { src: NOPHOTO, none: it.icon }, made: true, note: 'расчёт по вашему заданию', lead: it.lead, kinds: it.kinds,
    specs: [['Изготовление', 'по вашим размерам']], f: {} })),
  ...CARE.map((c) => ({ id: c.id, kind: 'ukhod', href: `/${c.slug}`, name: c.name, sub: 'Средства ухода', img: { src: pSrc(c.photos[0], 'xs'), pid: c.photos[0] }, photos: c.photos, made: false, note: 'наличие уточняйте', lead: c.lead,
    specs: [], f: {} })),
  ...SUPPLY.flatMap((s) => s.items.map((it) => ({ id: it.slug, kind: s.id, href: `/${it.slug}`, name: it.name, sub: s.name, img: it.photo ? { src: xSrc(it.slug), x: true } : { src: NOPHOTO, none: s.icon }, made: false, note: 'наличие уточняйте', lead: it.lead,
    specs: [], f: {} }))),
];
const inSec = (id) => PRODUCTS.filter((p) => p.kind === id);
// Обложка раздела: студийное фото, фото товара на белом или иконка
SECTIONS.forEach((sec) => {
  if (sec.cover) return;
  sec.cover = COVERS[sec.id] ? { x: xSrc(COVERS[sec.id]) } : sec.id === 'mebel' ? { icons: FURNITURE.items.slice(0, 4).map((it) => it.icon) } : { none: sec.icon };
});

// Дерево разделов: боковое меню, мега-меню, мобильное меню
const TREE = GROUPS.map((g) => ({ id: g.id, name: g.name, made: g.id === 'made',
  items: SECTIONS.filter((sec) => sec.group === g.id).map((sec) => ({ id: sec.id, name: sec.name, href: `/${sec.slug}`, count: inSec(sec.id).length, links: inSec(sec.id).map((p) => [p.name, p.href]) })) }));
function compat(opt) {
  return MODELS.map((m) => [m.name, m.included.includes(opt) ? 'в комплекте' : m.options.includes(opt) ? 'дополнительно' : '—']);
}

// ---------- Общие части страниц ----------
const NAV = [['/o-kompanii', 'О компании'], ['/proizvodstvo', 'Производство'], ['/goszakupki', 'Госзакупкам'], ['/dokumenty', 'Документы'], ['/proekty', 'Проекты'], ['/dileram', 'Дилерам'], ['/kontakty', 'Контакты']];
const svgCart = '<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h3.5l2.6 13.2a2 2 0 0 0 2 1.6h9.6a2 2 0 0 0 2-1.6L23.5 8H6.6"/><circle cx="10.5" cy="22" r="1.6"/><circle cx="19.5" cy="22" r="1.6"/></svg>';
const svgGrid = (s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><rect x="1" y="1" width="7" height="7" rx="1.5"/><rect x="10" y="1" width="7" height="7" rx="1.5"/><rect x="1" y="10" width="7" height="7" rx="1.5"/><rect x="10" y="10" width="7" height="7" rx="1.5"/></svg>`;
const svgSearch = (s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="9" cy="9" r="6.5"/><path d="m14 14 4.5 4.5"/></svg>`;
const svgPin = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 21.5s-7-6.3-7-12a7 7 0 0 1 14 0c0 5.7-7 12-7 12Z"/><circle cx="12" cy="9.5" r="2.4"/></svg>';
const svgGlobe = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.4 2.5 3.7 5.5 3.7 9s-1.3 6.5-3.7 9c-2.4-2.5-3.7-5.5-3.7-9S9.6 5.5 12 3Z"/></svg>';
const svgChev = '<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m2 3.5 3 3 3-3"/></svg>';
const svgCheck = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m2.5 7.5 3 3 6-7"/></svg>';
const svgWa = '<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.6c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6Zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.6.7.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.4.2-1.5l-.6-.4Z"/></svg>';
const svgFlag = '<svg width="22" height="15" viewBox="0 0 22 15" aria-hidden="true"><rect width="22" height="15" rx="2.5" fill="#00AFCA"/><circle cx="11.5" cy="6.6" r="2.7" fill="#FEC50C"/><path d="M7.6 11.2c1.2.7 2.5 1 3.9 1s2.7-.3 3.9-1" stroke="#FEC50C" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M3 2v11" stroke="#FEC50C" stroke-width="1.2" stroke-dasharray="1.2 1"/></svg>';
const svgClock = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
const svgPhone = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8Z"/></svg>';
const svgMail = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>';
const LANGS = [['kk', 'Қазақша'], ['ru', 'Русский'], ['en', 'English'], ['zh', '中文']];
const langs = `<div class="lang-dd" data-lang-dd>
    <button class="lang-btn" aria-haspopup="true" aria-expanded="false" aria-label="Язык сайта: русский">${svgGlobe}<span>Рус</span>${svgChev}</button>
    <ul class="lang-menu" hidden>${LANGS.map(([k, n]) => k === 'ru'
      ? `<li><button aria-current="true">${n}${svgCheck}</button></li>`
      : `<li><button data-lang="${k}">${n}<small>скоро</small></button></li>`).join('')}</ul>
  </div>`;

function header(active) {
  return `
<div class="util"><div class="wrap">
  <a class="city" href="/kontakty">${svgPin}Алматы, ул. Талант</a>
  <span class="hours">${svgClock}${COMPANY.hours}</span>
  <nav aria-label="Разделы">${NAV.map(([h, n]) => `<a href="${h}"${active === h ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
  ${langs}
</div></div>
<header class="head">
  <div class="wrap row1">
    <a class="logo" href="/" aria-label="Kaz Medical, на главную"><img class="mark" src="/assets/img/logo-mark.png" alt=""><img class="word" src="/assets/img/logo-word.png" alt="Kaz Medical"></a>
    <button class="catalog-btn" id="catBtn" aria-expanded="false" aria-controls="mega">${svgGrid()}Каталог</button>
    <div class="search-wrap" data-search>
      <form class="search" role="search" onsubmit="return false"><input type="search" placeholder="Модель, товар или документ" aria-label="Поиск по сайту" autocomplete="off"><button aria-label="Найти">${svgSearch()}</button></form>
      <div class="suggest" hidden></div>
    </div>
    <div class="contact"><strong><a href="tel:${COMPANY.phoneHref}">${COMPANY.phone}</a></strong><div class="soc soc--head" data-soc data-only="wa,ig,2gis,gmaps" aria-label="Мы на связи"></div></div>
    <button class="burger" id="burger" aria-label="Меню"><svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><rect x="2" y="4" width="16" height="2" rx="1"/><rect x="2" y="9" width="16" height="2" rx="1"/><rect x="2" y="14" width="16" height="2" rx="1"/></svg></button>
    <a class="cart" href="/zayavka" aria-label="Корзина">${svgCart}<span class="badge" data-cart-count hidden>0</span><span class="lbl">Корзина</span></a>
  </div>
  <div class="mega" id="mega" hidden><div class="wrap mega-in" id="megaIn"></div></div>
  <div class="wrap mobile-only m-tools">
    <button class="catalog-btn" id="catBtnM">${svgGrid(16)}Каталог</button>
    <div class="search-wrap" data-search>
      <form class="search" role="search" onsubmit="return false"><input type="search" placeholder="Поиск по сайту" aria-label="Поиск по сайту" autocomplete="off"><button aria-label="Найти">${svgSearch(18)}</button></form>
      <div class="suggest" hidden></div>
    </div>
  </div>
</header>
<div class="drawer" id="drawer" hidden><div class="drawer-in" id="drawerIn"></div></div>`;
}

// Подвал: полоса «связаться» (кроме страниц с формой), 4 колонки, реквизиты под спойлером
function footer(band = true) {
  const sections = ['bed', 'mebel', 'acc', 'kolyaski', 'khodunki', 'peremeshchenie', 'ukhod', 'kislorod'];
  return `${band ? `
<section class="cta-band">
  <div class="wrap">
    <h2>Подберём оснащение под вашу задачу</h2>
    <p>Палата, отделение или уход на дому — расскажите, что нужно, и менеджер подготовит предложение. Быстрее всего — в WhatsApp.</p>
    <div class="cta-actions">
      <a class="cta-wa" href="https://wa.me/${COMPANY.phoneHref.slice(1)}" target="_blank" rel="noopener" data-wa>${svgWa}Написать в WhatsApp</a>
      <a class="cta-line" href="tel:${COMPANY.phoneHref}">${svgPhone}${COMPANY.phone}</a>
      <a class="cta-line" href="mailto:${COMPANY.email}">${svgMail}${COMPANY.email}</a>
    </div>
  </div>
</section>` : ''}
<footer id="foot">
  <div class="wrap fgrid">
    <div class="f-brand">
      <a class="logo-foot" href="/" aria-label="Kaz Medical, на главную"><img class="mark" src="/assets/img/logo-mark.png" alt=""><b>Kaz Medical</b></a>
      <p>Медицинские кровати и мебель собственного производства в Алматы. Всё для реабилитации и ухода — для клиник, реабилитационных центров и дома.</p>
      <p class="f-made">${svgFlag}Сделано в Казахстане</p>
      <div class="soc soc--foot" data-soc data-only="wa,ig,2gis,gmaps" aria-label="Мы на связи"></div>
    </div>
    <nav class="f-col" aria-label="Каталог">
      <h3>Каталог</h3>
      <ul>${sections.map((id) => `<li><a href="/${secOf(id).slug}">${secOf(id).name}</a></li>`).join('')}<li><a href="/katalog"><b>Весь каталог</b></a></li></ul>
    </nav>
    <nav class="f-col" aria-label="Компания">
      <h3>Компания</h3>
      <ul><li><a href="/konstruktor">Конструктор кровати</a></li><li><a href="/goszakupki">Госзакупкам</a></li><li><a href="/dileram">Дилерам</a></li><li><a href="/o-kompanii">О компании</a></li><li><a href="/proizvodstvo">Производство</a></li><li><a href="/dokumenty">Документы</a></li><li><a href="/proekty">Проекты</a></li><li><a href="/kontakty">Контакты</a></li></ul>
    </nav>
    <div class="f-col">
      <h3>Связаться</h3>
      <ul class="f-contacts">
        <li><a href="https://wa.me/${COMPANY.phoneHref.slice(1)}" target="_blank" rel="noopener" data-wa>${svgWa}WhatsApp</a></li>
        ${[[COMPANY.phone, COMPANY.phoneHref], [COMPANY.phone2, '+77071997977'], [COMPANY.phone3, '+77475469027']].map(([n, h]) => `<li><a href="tel:${h}">${svgPhone}${n}</a></li>`).join('')}
        <li><a href="mailto:${COMPANY.email}">${svgMail}${COMPANY.email}</a></li>
        <li class="f-note">${svgClock}${COMPANY.hours}</li>
        <li class="f-note">${svgPin}${COMPANY.office}</li>
      </ul>
    </div>
  </div>
  <div class="wrap f-legal">
    <details class="f-req"><summary>Реквизиты компании</summary><dl><dt>Наименование</dt><dd>${COMPANY.legal}</dd><dt>БИН</dt><dd>${COMPANY.bin}</dd><dt>Юридический адрес</dt><dd>${COMPANY.address}</dd></dl></details>
    <p>© 2026 Kaz Medical. Все права защищены. Правообладатель — ${COMPANY.legal}.</p>
    <p class="f-dev">Разработано компанией <b>DELAMAIN WEB AGENCY</b></p>
  </div>
</footer>
<button class="helper-btn" id="helperBtn" aria-expanded="false" aria-controls="helper"><span class="av"><img src="/assets/img/logo-mark.png" alt=""></span>Помощник</button>
<section class="helper" id="helper" hidden aria-label="Помощник Kaz Medical">
  <header class="h-head"><span class="av"><img src="/assets/img/logo-mark.png" alt=""></span><div><strong>Помощник Kaz Medical</strong><small>подбор кровати и заявки</small></div><button class="x" id="hClose" aria-label="Закрыть помощника">×</button></header>
  <div class="h-body" id="hBody"></div>
  <form class="h-form" id="hForm"><input id="hInput" placeholder="Вопрос или номер телефона" aria-label="Сообщение помощнику"><button aria-label="Отправить"><svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2.5 2.8 18 10 2.5 17.2l1.6-6.2L12 10 4.1 9z"/></svg></button></form>
  <p class="h-note">Помощник отвечает по готовым сценариям, сложные вопросы передаёт менеджеру</p>
</section>
<div class="toast" id="toast" role="status"></div>`;
}

function page({ path, title, desc, active, body, hero = '', cfg = false, band = true }) {
  const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="/assets/img/logo-mark.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@400..800&display=swap">
<link rel="stylesheet" href="/assets/styles.css">
<script>window.__errors=[];addEventListener('error',function(e){__errors.push(e.message)});</script>
</head>
<body>
<div class="quick"><div class="wrap"><a class="q-tel" href="tel:${COMPANY.phoneHref}" aria-label="Позвонить: ${COMPANY.phone}">${svgPhone}${COMPANY.phone}</a><a class="q-wa" href="https://wa.me/${COMPANY.phoneHref.slice(1)}" target="_blank" rel="noopener" data-wa>${svgWa}WhatsApp</a></div></div>
${hero ? `<div class="top">${header(active)}${hero}</div>` : header(active)}
${body}
${footer(band)}
<script src="/assets/data.js"></script>
<script src="/assets/app.js"></script>
${cfg ? '<script type="module" src="/assets/cfg.js"></script>' : ''}
</body>
</html>`;
  const file = path === '/' ? 'index.html' : `${path.slice(1)}.html`;
  writeFileSync(`${OUT}/${file}`, htmlRem(html));
  return file;
}

const crumbs = (list) => `<nav class="crumbs" aria-label="Навигация"><a href="/">Главная</a>${list.map(([h, n]) => `<span aria-hidden="true">/</span>${h ? `<a href="${h}">${n}</a>` : `<span>${n}</span>`}`).join('')}</nav>`;

function sidebar(activeHref) {
  return `<aside class="side" aria-label="Каталог">
    <nav class="tree">
      ${TREE.map((g, gi) => `${gi ? '<div class="sep"></div>' : ''}<h2${g.made ? ' class="made"' : ''}>${g.name}</h2>
      <ul>${g.items.map((it) => activeHref === it.href
        ? `<li class="open"><a href="${it.href}" aria-current="page">${it.name} <span>${it.count}</span></a><ul>${it.links.map(([n, h]) => `<li><a href="${h}">${n}</a></li>`).join('')}</ul></li>`
        : `<li><a href="${it.href}">${it.name} <span>${it.count}</span></a></li>`).join('')}</ul>`).join('')}
    </nav>
    <div class="docs-mini">
      <h3>Документы</h3>
      ${DOC_TYPES.slice(1).map(([id, n]) => `<a href="/dokumenty#${id}"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 1.5h5.5L13 5v9.5H4z"/><path d="M9.5 1.5V5H13"/></svg>${n}</a>`).join('')}
    </div>
    <div class="equip">
      <h3>Оснащаете отделение?</h3>
      <p>Подберём кровати и оснащение под количество мест, подготовим коммерческое предложение и документы для закупки.</p>
      <button data-open-helper="equip">Подобрать с помощником</button>
    </div>
  </aside>`;
}

// Картинка товара: студийное фото (srcset), визуализация, фото на белом или заглушка с иконкой раздела
function phImg(img, sizes, alt, made, eager = false) {
  if (img.render) return `<img class="render" src="${img.src}" alt="${esc(alt)}"${eager ? '' : ' loading="lazy"'}>`;
  if (img.x) return `<img class="xph" src="${img.src}" alt="${esc(alt)}"${eager ? '' : ' loading="lazy" decoding="async"'}>`;
  if (img.none) return `<span class="nophoto">${icon(img.none, 46)}<small>${made ? 'Фото после съёмки' : 'Фото уточняется'}</small></span>`;
  return pic(img.pid, sizes, { alt, eager });
}

// Подборка товаров: 3 в ряд, на широких экранах — 4 (добавочные карточки с классом w4 видны только там)
const wideCards = (list, base) => list.map((p, i) => (i < base ? card(p) : card(p).replace('class="card', 'class="w4 card'))).join('');
function card(p) {
  return `<article class="card" data-kind="${p.kind}" data-sections="${p.f.sections || ''}" data-drive="${p.f.drive || ''}" data-sanitary="${p.f.sanitary ? 1 : 0}" data-wheels="${p.f.wheels ? 1 : 0}">
    <a class="ph${p.img.x || p.img.none ? ' ph--w' : ''}" href="${p.href}">${phImg(p.img, SZ.card, p.name, p.made)}${p.made ? '<span class="made-tag">Сделано в Казахстане</span>' : ''}</a>
    <div class="body">
      <a class="title" href="${p.href}"><h3>${esc(p.name)}</h3></a>
      <ul class="specs">${p.specs.map(([k, v]) => `<li><span>${k}</span><span>${esc(v)}</span></li>`).join('')}</ul>
      <div class="buy">
        <div class="price"><strong>Цена по запросу</strong><span>${p.note}</span></div>
        <button class="add" data-add="${p.id}">В корзину</button>
      </div>
    </div>
  </article>`;
}

function modelCard(m) {
  const im = imgOf(m);
  return `<a class="model" href="/${m.slug}">
    <div class="pic">${im.render ? `<img class="render" src="${im.src}" alt="${esc(m.name)}" loading="lazy">` : pic(im.pid, SZ.model, { alt: m.name })}<span class="tier">${tierOf[m.id]}</span></div>
    <div class="body"><h3>${m.name}</h3><p class="kind">${m.kind}</p>
      <ul><li><span>Секции</span><span>${m.sections}</span></li><li><span>Регулировка</span><span>${m.included.includes('motor') ? 'электро' : m.sections === 1 ? '—' : 'ручная'}</span></li><li><span>Санитарное</span><span>${m.included.includes('sanitary') ? 'есть' : 'нет'}</span></li></ul>
      <span class="go">Подробнее о модели</span></div>
  </a>`;
}

const cfgBlock = (model = 'basic', models) => `<section class="cfg" data-configurator data-model="${model}"${models ? ` data-models="${models}"` : ''}>
  <div class="cfg-stage"><div class="cfg-canvas"></div><span class="cfg-tag">Визуализация комплектации</span><div class="cfg-view" role="group" aria-label="Вид"><button type="button" data-room="1" aria-pressed="true">В палате</button><button type="button" data-room="0" aria-pressed="false">Без фона</button></div><p class="cfg-hint"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 8a6 6 0 0 1 10.5-4M14 8a6 6 0 0 1-10.5 4M12 1v3.5H8.5M4 15v-3.5h3.5"/></svg>Поверните кровать мышью или пальцем</p></div>
  <div class="cfg-panel">
    <div class="cfg-models" role="tablist" aria-label="Модель"></div>
    <div><h3 class="cfg-title"></h3><p class="cfg-kind"></p></div>
    <div class="cfg-group"><p>В комплекте</p><ul class="cfg-incl"></ul></div>
    <div class="cfg-group"><p>Дополнительное оснащение</p><div class="cfg-opts"></div></div>
    <label class="cfg-angle">Наклон спинки <input type="range" min="0" max="70" value="35"></label>
    <p class="cfg-summary"></p>
    <div class="cfg-actions"><button class="btn btn-main" data-cfg-request>Запросить КП на эту комплектацию</button></div>
    <p class="cfg-note">Комплектация уйдёт менеджеру вместе с заявкой. Цена зависит от оснащения и количества.</p>
  </div>
</section>`;

const reqBlock = `<div class="req"><h3>Реквизиты</h3><dl>
  <div><dt>Наименование</dt><dd>${COMPANY.legal}</dd></div>
  <div><dt>БИН</dt><dd>${COMPANY.bin}</dd></div>
  <div><dt>Юридический адрес</dt><dd>${COMPANY.address}</dd></div>
  <div><dt>Телефон</dt><dd>${COMPANY.phone}</dd></div>
  <div><dt>Эл. почта</dt><dd>${COMPANY.email}</dd></div>
</dl></div>`;

const leadForm = (title, btn, extra = '') => `<form class="form" data-form>
  <h3 style="font-size:21px">${title}</h3>
  ${extra}
  <div class="row2"><label>Организация<input name="org" placeholder="Название учреждения или компании"></label><label>Контактное лицо<input name="name" required placeholder="Имя и фамилия"></label></div>
  <div class="row2"><label>Телефон<input name="phone" type="tel" required placeholder="+7"></label><label>Город<input name="city" placeholder="Город поставки"></label></div>
  <label>Комментарий<textarea name="msg" placeholder="Количество кроватей, модели, сроки"></textarea></label>
  <label class="consent"><input type="checkbox" required checked>Согласен на обработку персональных данных</label>
  <button class="btn btn-main" type="submit">${btn}</button>
</form>`;

const STAGES = [['Металлокаркас', 'Раскрой и подготовка профиля'], ['Сварка', 'Сварка рамы и секций ложа'], ['Покраска', 'Порошково-полимерное покрытие'], ['Сборка', 'Механизмы, спинки, ложе'], ['Комплектация', 'Матрас и выбранное оснащение'], ['Сервис', 'Сопровождение после поставки']];

// Первый экран главной: шапка и баннер на одном фоне. Картинка на белом растворяется в фоне (mix-blend-mode).
// Под текстом — разделы каталога от крупного к мелкому: «от кровати до мелочей».
const RANGE = ['bed', 'mebel', 'acc', 'kolyaski', 'peremeshchenie', 'khodunki', 'ukhod', 'kislorod', 'pribory'];
function heroBlock() {
  return `<section class="hero">
  <div class="wrap hero-in">
    <div class="hero-text">
      <span class="kz-tag">${svgFlag}Отечественный производитель</span>
      <h1><span class="accent">${nb('Всё для реабилитации')}</span> ${nb('и ухода — от кровати до мелочей')}</h1>
      <p class="sub">${nb(`Медицинские кровати и мебель производим сами в Алматы. Коляски, ходунки, противопролежневые матрасы, кислородные концентраторы и средства ухода — поставляем. Палата, отделение или уход на дому — у одного поставщика.`)}</p>
      <div class="actions"><a class="btn btn-main" href="/katalog">Перейти в каталог</a><a class="btn btn-line" href="/zayavka">Запросить КП</a></div>
    </div>
    <div class="hero-img">
      <picture><img src="/assets/img/hero/set-1300.webp" srcset="/assets/img/hero/set-900.webp 900w, /assets/img/hero/set-1300.webp 1300w, /assets/img/hero/set-1752.webp 1752w" sizes="(max-width: 1100px) 100vw, (max-width: 1440px) 760px, 50vw" width="1752" height="897" alt="Медицинская кровать Kaz Medical с аксессуарами: ограждения, столик, спинки, колёса, стойки" fetchpriority="high"></picture>
      <div class="stamp" aria-hidden="true"><img src="/assets/img/logo-mark.png" alt=""><b>Сделано<br>в Казахстане</b><small>Алматы · с 2022</small></div>
    </div>
  </div>
  <div class="wrap">
    <nav class="range" aria-label="Разделы каталога: от кровати до мелочей">
      ${RANGE.map((id) => { const sec = secOf(id); return `<a href="/${sec.slug}"><span class="ri">${icon(sec.icon, 28)}</span><b>${nb(sec.name)}</b><small>${inSec(id).length}</small></a>`; }).join('')}
      <a class="range-all" href="/katalog"><b>Весь каталог</b><small>${PRODUCTS.length} ${plural(PRODUCTS.length, 'позиция', 'позиции', 'позиций')}</small><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg></a>
    </nav>
  </div>
</section>`;
}
// Неразрывный пробел после коротких слов: «и ухода», «к кроватям» не остаются в конце строки
const nb = (t) => String(t).replace(/(^| )(и|к|в|с|у|о|от|до|для|на|по|из) /gi, '$1$2 ');
const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many);

// ---------- Страницы ----------
const pages = [];

// Главная
pages.push(page({
  path: '/', title: 'Kaz Medical — всё для реабилитации и ухода от отечественного производителя', desc: 'Kaz Medical — отечественный производитель медицинских кроватей и мебели в Алматы. Коляски, ходунки, противопролежневые матрасы, кислородные концентраторы и средства ухода — в одном каталоге.',
  cfg: true,
  hero: heroBlock(),
  body: `<div class="wrap main">
  ${sidebar('')}
  <main>
    <div class="bar"><h2>Линейка кроватей</h2><div class="right"><a class="link" style="margin:0" href="/krovati-meditsinskie#sravnenie">Сравнить модели</a></div></div>
    <div class="line">${MODELS.map(modelCard).join('')}</div>
    <div class="bar"><h2>Аксессуары и оснащение</h2><div class="right"><a class="link" style="margin:0" href="/aksessuary">Все аксессуары</a></div></div>
    <div class="grid grid--4">${wideCards(PRODUCTS.filter((p) => p.kind === 'acc').slice(0, 4), 3)}</div>
    <div class="bar"><h2>Реабилитация и уход</h2><div class="right"><a class="link" style="margin:0" href="/katalog#rehab">Все разделы</a></div></div>
    <div class="grid grid--4">${wideCards(['elektricheskaya-kolyaska-vysokaya-spinka', 'podemnik-dlya-peremeshcheniya', 'khodunki-s-vyemkoy', 'kreslo-tualet', 'matras-protivoprolezhnevyy-yacheistyy', 'longfian-jay-5bw', 'rollator', 'lestnichnyy-podemnik'].map((id) => PRODUCTS.find((p) => p.id === id)), 6)}</div>
  </main>
</div>
<section class="sec sec--soft" id="konstruktor">
  <div class="wrap">
    <div class="sec-top"><div><h2>Соберите комплектацию кровати</h2><p class="lead">Выберите модель и оснащение — опции сразу появятся на кровати. Готовую комплектацию отправьте на расчёт.</p></div><a class="link" href="/konstruktor">Открыть на весь экран</a></div>
    ${cfgBlock('basic')}
  </div>
</section>
<section class="sec">
  <div class="wrap">
    <div class="sec-top"><div><h2>Собственное производство в Алматы</h2><p class="lead">Полный цикл: от металлического каркаса до сборки и комплектации. Поэтому модели можно адаптировать под требования заказчика.</p></div><a class="link" href="/proizvodstvo">О производстве</a></div>
    <ol class="steps">${STAGES.map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('')}</ol>
    <div class="details" style="margin-top:20px">
      <figure>${pic('107', SZ.fig)}<figcaption>Усиленный металлический каркас</figcaption></figure>
      <figure>${pic('055', SZ.fig)}<figcaption>Механическая регулировка</figcaption></figure>
      <figure>${pic('123', SZ.fig)}<figcaption>Санитарное оснащение</figcaption></figure>
    </div>
  </div>
</section>
<section class="sec sec--ink" id="gos">
  <div class="wrap gov">
    <div>
      <h2>Для государственных закупок и тендеров</h2>
      <p class="lead" style="margin-top:14px;font-size:16.5px">Работаем с государственными медицинскими учреждениями, частными клиниками и дилерами.</p>
      <ul>
        <li>Отечественное производство: кровати выпускаются в Казахстане</li>
        <li>Коммерческое предложение на партию и техническая спецификация модели</li>
        <li>Регистрационные удостоверения, сертификаты и инструкции к моделям</li>
        <li>Поставка, сборка и сервисное сопровождение по договору</li>
      </ul>
      <div class="actions" style="margin-top:26px"><a class="btn" style="background:var(--cyan);color:var(--ink)" href="/goszakupki">Порядок работы с закупками</a><a class="btn btn-line" style="color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.4)" href="/dokumenty">Документы</a></div>
    </div>
    ${reqBlock}
  </div>
</section>
<section class="sec">
  <div class="wrap">
    <div class="sec-top"><div><h2>Медицинская мебель собственного производства</h2><p class="lead">Кроме кроватей производим в Алматы медицинскую мебель — по размерам и техническому заданию заказчика.</p></div><a class="link" href="/${FURNITURE.slug}">Вся мебель</a></div>
    <div class="cats">${FURNITURE.items.map((it) => `<a class="cat" href="/${it.slug}"><span class="ico">${icon(it.icon)}</span><h3>${it.name}</h3><p>${it.lead}</p></a>`).join('')}</div>
  </div>
</section>
<section class="sec sec--soft proj" id="proj">
  <div class="wrap">
    <div class="sec-top"><div><h2>Кровати Kaz Medical в клиниках</h2><p class="lead">Отделения, которые уже работают на нашем оборудовании.</p></div><a class="link" href="/proekty">Все проекты</a></div>
    <figure style="margin:0">${wardImg('Приёмное отделение, оснащённое кроватями Kaz Medical')}<figcaption><strong>Приёмное отделение</strong><span>Кровати Kaz Medical с туалетным устройством, столиками и стойками</span></figcaption></figure>
  </div>
</section>`,
}));

// Каталог: разделы по группам, ниже — все товары с фильтрами
const secTile = (sec) => `<a class="sect" href="/${sec.slug}">
  <span class="sect-ph${sec.cover.pid ? '' : ' ph--w'}">${sec.cover.pid ? pic(sec.cover.pid, '(max-width: 760px) 46vw, 300px', { alt: '' }) : sec.cover.x ? `<img class="xph" src="${sec.cover.x}" alt="" loading="lazy">` : sec.cover.icons ? `<span class="icons4">${sec.cover.icons.map((k) => icon(k, 54)).join('')}</span>` : `<span class="nophoto">${icon(sec.cover.none, 46)}</span>`}${sec.group === 'made' ? '<span class="made-tag">Сделано в Казахстане</span>' : ''}</span>
  <span class="sect-body"><b>${nb(sec.name)}</b><small>${inSec(sec.id).length} ${plural(inSec(sec.id).length, 'позиция', 'позиции', 'позиций')}</small></span>
</a>`;
pages.push(page({
  path: '/katalog', title: 'Каталог — всё для реабилитации и ухода | Kaz Medical', desc: 'Каталог Kaz Medical: медицинские кровати и мебель собственного производства, коляски, ходунки, подъёмники, средства ухода, кислородные концентраторы и медицинские приборы.', active: '',
  body: `<div class="wrap">${crumbs([[null, 'Каталог']])}<div class="page-head"><h1>Каталог</h1><p class="lead">Всё для реабилитации и ухода — от медицинской кровати до мелочей. Кровати и мебель производим сами в Алматы, остальное поставляем. Цены по запросу: зависят от комплектации и количества.</p></div>
  ${TREE.map((g) => `<section class="sect-group" id="${g.id}"><h2${g.made ? ' class="made"' : ''}>${g.name}</h2><div class="sects">${g.items.map((it) => secTile(secOf(it.id))).join('')}</div></section>`).join('')}
</div>
<div class="wrap"><div class="bar" style="margin-top:48px"><h2>Все товары</h2></div></div>
<div class="wrap catalog">
  <aside>
    <form class="filters" data-filters>
      <h3>Подбор</h3>
      ${TREE.map((g) => `<fieldset><legend>${g.name}</legend>${g.items.map((it) => `<label><input type="checkbox" name="kind" value="${it.id}">${it.name}</label>`).join('')}</fieldset>`).join('')}
      <fieldset><legend>Кровати: секции ложа</legend><label><input type="checkbox" name="sections" value="1">1 секция</label><label><input type="checkbox" name="sections" value="2">2 секции</label><label><input type="checkbox" name="sections" value="4">4 секции</label></fieldset>
      <fieldset><legend>Кровати: регулировка</legend><label><input type="checkbox" name="drive" value="manual">Механическая</label><label><input type="checkbox" name="drive" value="electric">Электропривод</label></fieldset>
      <fieldset><legend>Кровати: оснащение</legend><label><input type="checkbox" name="sanitary" value="1">Санитарное оснащение</label><label><input type="checkbox" name="wheels" value="1">Колёса в комплекте</label></fieldset>
      <button type="reset">Сбросить фильтры</button>
    </form>
  </aside>
  <main>
    <div class="bar" style="margin-top:0"><span class="found" data-found></span><div class="right"><div class="view" role="group" aria-label="Вид"><button aria-pressed="true" data-view="grid" aria-label="Плиткой">${svgGrid(16)}</button><button aria-pressed="false" data-view="list" aria-label="Списком"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="1" y="2" width="14" height="2.4" rx="1"/><rect x="1" y="6.8" width="14" height="2.4" rx="1"/><rect x="1" y="11.6" width="14" height="2.4" rx="1"/></svg></button></div></div></div>
    <div class="grid" data-grid>${PRODUCTS.map(card).join('')}</div>
    <p class="empty" data-empty hidden>По выбранным фильтрам ничего не нашлось. Сбросьте фильтры или спросите помощника.</p>
  </main>
</div>`,
}));

// Кровати: линейка и сравнение
pages.push(page({
  path: '/krovati-meditsinskie', title: 'Медицинские кровати Kaz Medical — 5 моделей от производителя', desc: 'Медицинские кровати Kaz Medical: Light, Basic, Comfort Plus, Active, Elite. Сравнение моделей, характеристики, комплектация.',
  cfg: true,
  body: `<div class="wrap">${crumbs([['/katalog', 'Каталог'], [null, 'Кровати медицинские']])}
  <div class="page-head"><h1>Медицинские кровати</h1><p class="lead">Пять моделей собственного производства: от односекционной кровати для пансионатов до многофункциональной кровати с электроприводом и поворотом пациента. Все модели — с матрасом в комплекте и производятся в Казахстане.</p></div>
  <div class="line">${MODELS.map(modelCard).join('')}</div>
</div>
<section class="sec" id="sravnenie"><div class="wrap">
  <div class="sec-top"><div><h2>Сравнение моделей</h2><p class="lead">Основные отличия линейки. Полные характеристики — на странице каждой модели.</p></div></div>
  <div class="compare-wrap"><table class="compare">
    <thead><tr><th></th>${MODELS.map((m) => `<th><a href="/${m.slug}">${m.name.replace('Kaz Medical ', '')}</a><small>${tierOf[m.id]}</small></th>`).join('')}</tr></thead>
    <tbody>
      <tr><th>Габариты</th>${MODELS.map((m) => `<td>${m.specs[0][1]}</td>`).join('')}</tr>
      <tr><th>Секции ложа</th>${MODELS.map((m) => `<td>${m.sections}</td>`).join('')}</tr>
      <tr><th>Регулировка</th>${MODELS.map((m) => `<td>${m.drive}</td>`).join('')}</tr>
      ${['sanitary', 'wheels', 'rails', 'table', 'iv', 'trapeze'].map((k) => `<tr><th>${OPTIONS[k].name}</th>${MODELS.map((m) => `<td>${m.included.includes(k) ? '<span class="yes">в комплекте</span>' : m.options.includes(k) ? 'дополнительно' : '<span class="no">—</span>'}</td>`).join('')}</tr>`).join('')}
      <tr><th>Регулировка высоты</th>${MODELS.map((m) => `<td>${m.id === 'elite' ? '<span class="yes">электрическая</span>' : '<span class="no">—</span>'}</td>`).join('')}</tr>
      <tr><th>Поворот пациента на бок</th>${MODELS.map((m) => `<td>${m.id === 'elite' ? '<span class="yes">есть</span>' : '<span class="no">—</span>'}</td>`).join('')}</tr>
      <tr><th>Матрас</th>${MODELS.map(() => '<td><span class="yes">в комплекте</span></td>').join('')}</tr>
    </tbody>
  </table></div>
</div></section>
<section class="sec sec--soft"><div class="wrap"><div class="sec-top"><div><h2>Соберите комплектацию</h2><p class="lead">Включайте опции — они появятся на кровати.</p></div></div>${cfgBlock('comfort')}</div></section>`,
}));

// Страницы моделей
MODELS.forEach((m, i) => {
  const photos = m.photos.length ? m.photos : [];
  const others = MODELS.filter((x) => x.id !== m.id);
  const gallery = photos.length
    ? `<div class="gallery" data-gallery><div class="g-main">${pic(photos[0], SZ.gallery, { alt: m.title, eager: true })}</div>${thumbs(photos)}</div>`
    : `<div class="gallery"><div class="g-main"><img class="render" src="/assets/img/r/${m.id}.webp" alt="${esc(m.title)}"><span class="vis">Визуализация модели. Фото появятся после съёмки</span></div></div>`;
  pages.push(page({
    path: `/${m.slug}`, title: `${m.title} — купить от производителя | Kaz Medical`, desc: `${m.lead} Габариты ${m.specs[0][1]}. Производство: Казахстан.`,
    cfg: true,
    body: `<div class="wrap">${crumbs([['/katalog', 'Каталог'], ['/krovati-meditsinskie', 'Кровати медицинские'], [null, m.name]])}
  <div class="product">
    ${gallery}
    <div class="info">
      <div class="badges"><span class="pbadge">Сделано в Казахстане</span><span class="pbadge">Матрас в комплекте</span></div>
      <h1>${m.title}</h1>
      <p class="kind">${m.kind}</p>
      <p class="lead">${m.lead}</p>
      <ul class="keyspecs">${m.specs.slice(0, 5).map(([k, v]) => `<li><span>${k}</span><span>${v}</span></li>`).join('')}</ul>
      <div class="pricebox">
        <strong>Цена по запросу</strong>
        <p>Стоимость зависит от комплектации и количества. Для закупок подготовим коммерческое предложение и документы.</p>
        <div class="actions"><button class="btn btn-main" data-add="${m.id}">В корзину</button><a class="btn btn-line" href="#komplektatsiya">Собрать комплектацию</a><a class="btn btn-wa" href="https://wa.me/${COMPANY.phoneHref.slice(1)}" target="_blank" rel="noopener" data-wa>WhatsApp</a></div>
      </div>
    </div>
  </div>
  <nav class="tabs-nav" aria-label="Разделы страницы"><a href="#opisanie">Описание</a><a href="#harakteristiki">Характеристики</a><a href="#komplektatsiya">Комплектация и конструктор</a><a href="#dokumenty">Документы</a><a href="#dostavka">Доставка и сборка</a></nav>
  <section class="pblock" id="opisanie"><h2>Описание</h2><div class="prose"><p>${m.lead}</p><p>${m.text}</p><h3>Область применения</h3><p>${m.apply}</p></div></section>
  <section class="pblock" id="harakteristiki"><h2>Характеристики</h2><table class="spec-table"><tbody>${m.specs.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</tbody></table></section>
  <section class="pblock" id="komplektatsiya"><h2>Комплектация</h2>
    <div class="kit" style="margin-bottom:30px"><div><h3>В комплекте</h3><ul>${[...m.included.map((k) => OPTIONS[k].name), ...(m.kit || []).filter((n) => !/Матрас|Инфузионная|Столик/.test(n))].map((n) => `<li>${n}</li>`).join('')}</ul></div>
    <div class="opt"><h3>Дополнительное оснащение</h3><ul>${m.options.map((k) => `<li>${OPTIONS[k].name} — ${OPTIONS[k].note.toLowerCase()}</li>`).join('')}</ul></div></div>
    ${cfgBlock(m.id, m.id)}
  </section>
  <section class="pblock" id="dokumenty"><h2>Документы</h2><div class="doc-rows">
    ${[`Регистрационное удостоверение — ${m.name}`, `Руководство по эксплуатации — ${m.name}`, 'Сертификат соответствия на продукцию'].map((t) => `<a href="/dokumenty"><span class="ico">PDF</span><span class="t">${t}<small>Будет доступен для скачивания</small></span><span class="st">загружается</span><span class="d">В раздел документов</span></a>`).join('')}
  </div></section>
  <section class="pblock" id="dostavka" style="border-bottom:0"><h2>Доставка и сборка</h2><div class="prose"><p>Условия доставки и сборки обсуждаются индивидуально: зависят от количества кроватей, города и сроков. Менеджер назовёт их вместе с коммерческим предложением.</p></div></section>
</div>
<section class="sec sec--soft"><div class="wrap"><div class="sec-top"><div><h2>Другие модели линейки</h2></div><a class="link" href="/krovati-meditsinskie#sravnenie">Сравнить все модели</a></div><div class="line" style="grid-template-columns:repeat(4,minmax(0,1fr))">${others.map(modelCard).join('')}</div></div></section>`,
  }));
});

// Разделы: у каждого своя страница со списком товаров
const ORDER_STEPS = `<ol class="steps steps--5"><li><b>Задание</b><span>Ваше ТЗ или техническая спецификация закупки</span></li><li><b>Расчёт</b><span>Стоимость, сроки, материалы</span></li><li><b>Договор</b><span>Согласование и подписание</span></li><li><b>Производство</b><span>Изготовление в Алматы</span></li><li><b>Поставка</b><span>Доставка, сборка, документы</span></li></ol>`;
const secPage = (sec, lead, extra = '') => page({
  path: `/${sec.slug}`, title: `${sec.name} — ${sec.group === 'made' ? 'от производителя в Казахстане' : 'купить в Алматы'} | Kaz Medical`, desc: lead,
  body: `<div class="wrap">${crumbs([['/katalog', 'Каталог'], [null, sec.name]])}<div class="page-head">${sec.group === 'made' ? '<span class="pbadge" style="margin-bottom:14px">Сделано в Казахстане</span>' : ''}<h1>${sec.name}</h1><p class="lead">${lead}</p></div></div>
<div class="wrap main">${sidebar(`/${sec.slug}`)}<main><div class="bar" style="margin-top:0"><span class="found">${inSec(sec.id).length} ${plural(inSec(sec.id).length, 'позиция', 'позиции', 'позиций')}</span></div><div class="grid">${inSec(sec.id).map(card).join('')}</div>${extra}</main></div>`,
});
pages.push(secPage(secOf('acc'), 'Оснащение для кроватей Kaz Medical собственного производства: колёса, ограждения, столики, стойки и матрасы. Совместимость с моделями указана в карточке.'));
pages.push(secPage(secOf('mebel'), FURNITURE.lead, `<div class="pblock" style="border-bottom:0"><h2>Как мы работаем с заказом</h2>${ORDER_STEPS}</div>`));
SUPPLY.forEach((sup) => pages.push(secPage(secOf(sup.id), `${sup.lead}${sup.group === 'rehab' ? ' Поставляем вместе с кроватями и мебелью собственного производства.' : ''}`)));

// Страница товара: аксессуар, средство ухода или поставляемый товар
const related = (p) => { const list = inSec(p.kind).filter((x) => x.id !== p.id).slice(0, 4); return list.length ? `<section class="sec sec--soft"><div class="wrap"><div class="sec-top"><div><h2>Ещё в разделе «${secOf(p.kind).name}»</h2></div><a class="link" href="/${secOf(p.kind).slug}">Весь раздел</a></div><div class="grid grid--4">${wideCards(list, 3)}</div></div></section>` : ''; };
[...ACCESSORIES.map((a) => ({ ...PRODUCTS.find((p) => p.id === a.id), photos: a.photos, opt: a.opt, lead: a.lead })), ...PRODUCTS.filter((p) => !['bed', 'acc', 'mebel'].includes(p.kind))].forEach((p) => {
  const sec = secOf(p.kind), isAcc = p.kind === 'acc';
  const gallery = p.photos
    ? `<div class="gallery" data-gallery><div class="g-main">${pic(p.photos[0], SZ.gallery, { alt: p.name, eager: true })}</div>${p.photos.length > 1 ? thumbs(p.photos) : ''}</div>`
    : `<div class="gallery"><div class="g-main g-main--w">${phImg(p.img, SZ.gallery, p.name, false, true)}</div></div>`;
  pages.push(page({
    path: p.href, title: `${p.name} — купить в Алматы | Kaz Medical`, desc: `${p.lead} Цена и наличие — по запросу.`,
    body: `<div class="wrap">${crumbs([['/katalog', 'Каталог'], [`/${sec.slug}`, sec.name], [null, p.name]])}
  <div class="product">
    ${gallery}
    <div class="info">
      <div class="badges">${isAcc ? '<span class="pbadge">Сделано в Казахстане</span>' : `<span class="pbadge">${sec.name}</span>`}</div>
      <h1>${p.name}</h1>
      <p class="lead">${p.lead}</p>
      ${isAcc ? `<h3 style="margin-top:24px;font-size:17px">Совместимость с моделями</h3><ul class="keyspecs">${compat(p.opt).map(([n, v]) => `<li><span>${n}</span><span>${v}</span></li>`).join('')}</ul>` : ''}
      <div class="pricebox"><strong>Цена по запросу</strong><p>${isAcc ? 'Поставляется отдельно или вместе с кроватями.' : 'Характеристики, наличие и сроки поставки уточнит менеджер. Можно заказать вместе с кроватями и мебелью нашего производства.'}</p><div class="actions"><button class="btn btn-main" data-add="${p.id}">В корзину</button><a class="btn btn-wa" href="https://wa.me/${COMPANY.phoneHref.slice(1)}" target="_blank" rel="noopener" data-wa>WhatsApp</a></div></div>
    </div>
  </div>
</div>
${related(p)}`,
  }));
});

// Медицинская мебель: страница каждого изделия
FURNITURE.items.forEach((it) => {
  const p = PRODUCTS.find((x) => x.id === it.id);
  const others = FURNITURE.items.filter((x) => x.id !== it.id);
  pages.push(page({
    path: p.href, title: `${it.name} от производителя в Алматы — Kaz Medical`, desc: `${it.lead} Изготовление в Алматы по размерам и техническому заданию заказчика.`,
    body: `<div class="wrap">${crumbs([['/katalog', 'Каталог'], [`/${FURNITURE.slug}`, FURNITURE.name], [null, it.name]])}
  <div class="product">
    <div class="gallery"><div class="g-main g-main--w"><span class="nophoto nophoto--big">${icon(it.icon, 120)}<small>Фото изделий появятся после съёмки производства</small></span></div></div>
    <div class="info">
      <div class="badges"><span class="pbadge">Сделано в Казахстане</span><span class="pbadge">Под заказ</span></div>
      <h1>${it.name}</h1>
      <p class="lead">${it.lead}</p>
      ${it.kinds ? `<h3 style="margin-top:24px;font-size:17px">Исполнение</h3><ul class="keyspecs">${it.kinds.map((k) => `<li><span>${k}</span><span>по размерам заказчика</span></li>`).join('')}</ul>` : ''}
      <div class="pricebox"><strong>Цена — после расчёта</strong><p>Изготавливаем в Алматы по вашим размерам или технической спецификации закупки. Пришлите задание — назовём стоимость и сроки.</p><div class="actions"><a class="btn btn-main" href="#raschet">Запросить расчёт</a><button class="btn btn-line" data-add="${it.id}">В корзину</button><a class="btn btn-wa" href="https://wa.me/${COMPANY.phoneHref.slice(1)}" target="_blank" rel="noopener" data-wa>WhatsApp</a></div></div>
    </div>
  </div>
  <section class="pblock" style="border-bottom:0"><h2>Как мы работаем с заказом</h2>${ORDER_STEPS}</section>
</div>
<section class="sec sec--soft" id="raschet"><div class="wrap gov"><div><h2>Запросить расчёт</h2><p class="lead" style="margin-top:12px">Опишите изделие — размеры, количество, требования — или приложите техническую спецификацию. Подготовим расчёт и сроки.</p></div><div class="panel">${leadForm(`Расчёт: ${it.name.toLowerCase()}`, 'Отправить заявку')}</div></div></section>
<section class="sec"><div class="wrap"><div class="sec-top"><div><h2>Другая медицинская мебель</h2></div><a class="link" href="/${FURNITURE.slug}">Вся мебель</a></div><div class="cats">${others.slice(0, 4).map((x) => `<a class="cat" href="/${x.slug}"><span class="ico">${icon(x.icon)}</span><h3>${x.name}</h3><p>${x.lead}</p></a>`).join('')}</div></div></section>`,
  }));
});
// Старый адрес раздела мебели ведёт на новый
writeFileSync(`${OUT}/izgotovlenie-pod-zakaz.html`, `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Медицинская мебель — Kaz Medical</title><meta http-equiv="refresh" content="0; url=/${FURNITURE.slug}"><link rel="canonical" href="/${FURNITURE.slug}"><a href="/${FURNITURE.slug}">Медицинская мебель</a>`);

// Конструктор
pages.push(page({
  path: '/konstruktor', title: 'Конструктор медицинской кровати — Kaz Medical', desc: 'Соберите комплектацию медицинской кровати Kaz Medical: модель, колёса, ограждения, столик, стойки.',
  cfg: true,
  body: `<div class="wrap">${crumbs([[null, 'Конструктор кровати']])}<div class="page-head"><h1>Конструктор кровати</h1><p class="lead">Выберите модель и дополнительное оснащение. Опции появляются на кровати, а готовую комплектацию можно отправить на расчёт одной кнопкой.</p></div>${cfgBlock('basic')}<div style="height:64px"></div></div>`,
}));

// Корзина-заявка
pages.push(page({
  band: false, path: '/zayavka', title: 'Корзина — запрос коммерческого предложения | Kaz Medical', desc: 'Соберите товары и комплектации и отправьте запрос коммерческого предложения.',
  body: `<div class="wrap">${crumbs([[null, 'Корзина']])}<div class="page-head"><h1>Корзина</h1><p class="lead">Соберите модели и оснащение, укажите количество и отправьте запрос. Менеджер подготовит коммерческое предложение и документы.</p></div>
<div class="cart-page">
  <div><div class="cart-list" data-cart-list></div><p class="empty" data-cart-empty hidden>Корзина пока пуста. <a class="link" href="/katalog" style="margin:0">Перейти в каталог</a> или <a class="link" href="/konstruktor" style="margin:0">собрать кровать в конструкторе</a>.</p></div>
  <div class="panel">${leadForm('Запрос коммерческого предложения', 'Отправить запрос', '<div class="seg" role="radiogroup" aria-label="Тип заказчика"><label><input type="radio" name="type" value="gov" checked>Госучреждение</label><label><input type="radio" name="type" value="biz">Компания</label><label><input type="radio" name="type" value="person">Частное лицо</label></div>')}</div>
</div></div>`,
}));

// О компании
pages.push(page({
  path: '/o-kompanii', title: 'О компании Kaz Medical Pharm Group', desc: 'Kaz Medical Pharm Group — казахстанский производитель медицинских кроватей и поставщик медицинского оборудования с 2022 года.', active: '/o-kompanii',
  body: `<div class="wrap">${crumbs([[null, 'О компании']])}<div class="page-head"><h1>Kaz Medical Pharm Group</h1><p class="lead">Отечественный производитель медицинских кроватей и поставщик медицинского и реабилитационного оборудования для государственных и частных медицинских учреждений.</p></div></div>
<section class="sec" style="padding-top:10px"><div class="wrap gov">
  <div class="prose">
    <p>Компания основана в 2022 году и развивается семейной командой. Наша цель — развивать отечественное производство и показывать, что казахстанский продукт может быть надёжнее импортных аналогов.</p>
    <p>Мы выпускаем медицинские кровати по цене ниже среднерыночной и не экономим на качестве: металл увеличенной толщины, прочный металлический каркас и надёжные комплектующие.</p>
    <h3>Миссия</h3>
    <p>Заменить устаревшее оборудование в медицинских учреждениях современными функциональными кроватями отечественного производства и повысить качество медицинской помощи в Казахстане.</p>
    <h3>Для кого мы работаем</h3>
    <p>Больницы и поликлиники, частные клиники, реабилитационные центры, дома престарелых, а также семьи, которые ухаживают за маломобильными пациентами дома.</p>
  </div>
  ${reqBlock}
</div></section>
<section class="sec sec--soft"><div class="wrap"><div class="sec-top"><div><h2>Что для нас важно</h2></div></div>
  <div class="feat"><div><b>Доступная цена</b><span>Собственное производство без наценки импортёра</span></div><div><b>Прочность</b><span>Усиленный каркас и порошково-полимерное покрытие</span></div><div><b>Качество</b><span>Контроль на каждом этапе — от каркаса до комплектации</span></div></div>
</div></section>
<section class="sec proj"><div class="wrap"><figure style="margin:0">${wardImg('')}<figcaption><strong>Наши кровати в работе</strong><span>Приёмное отделение, оснащённое кроватями Kaz Medical</span></figcaption></figure></div></section>`,
}));

// Производство
pages.push(page({
  path: '/proizvodstvo', title: 'Производство медицинских кроватей в Алматы — Kaz Medical', desc: 'Собственное производство медицинских кроватей Kaz Medical в Алматы: металлокаркас, сварка, покраска, сборка, комплектация, сервис.', active: '/proizvodstvo',
  body: `<div class="wrap">${crumbs([[null, 'Производство']])}<div class="page-head"><h1>Производство в Алматы</h1><p class="lead">Полный цикл изготовления медицинских кроватей — от металлического каркаса до комплектации и сервиса. Собственная производственная и складская база.</p></div>
  <ol class="steps">${STAGES.map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('')}</ol>
</div>
<section class="sec"><div class="wrap prod" style="background:none"><div class="details" style="grid-template-rows:260px 260px">
  <figure>${pic('107', SZ.fig)}<figcaption>Рама и секции ложа</figcaption></figure>
  <figure>${pic('055', SZ.fig)}<figcaption>Механическая регулировка</figcaption></figure>
  <figure>${pic('134', SZ.fig)}<figcaption>Рукоятки регулировки секций</figcaption></figure>
</div><p class="muted" style="margin-top:12px;font-size:14px">Фото и видео цеха появятся после съёмки производства.</p></div></section>
<section class="sec sec--soft"><div class="wrap"><div class="sec-top"><div><h2>Преимущества собственного производства</h2></div></div>
  <div class="feat">
    <div><b>Производственная и складская база</b><span>Изготовление и хранение продукции в Алматы</span></div>
    <div><b>Адаптация под заказчика</b><span>Быстро дорабатываем модели под требования учреждения</span></div>
    <div><b>Масштабирование</b><span>Возможность увеличить выпуск под крупные поставки</span></div>
    <div><b>Себестоимость ниже импорта</b><span>Нет затрат на ввоз и наценки посредников</span></div>
    <div><b>Сервисное сопровождение</b><span>Обслуживание после поставки</span></div>
    <div><b>Развитие технологий</b><span>Изучаем опыт ведущих производителей и внедряем современные методы сборки</span></div>
  </div>
</div></section>`,
}));

// Госзакупкам
pages.push(page({
  path: '/goszakupki', title: 'Для госзакупок и тендеров — Kaz Medical', desc: 'Медицинские кровати отечественного производства для государственных закупок: коммерческие предложения, техническая спецификация, документы, поставка.', active: '/goszakupki',
  body: `<div class="wrap">${crumbs([[null, 'Госзакупкам']])}<div class="page-head"><h1>Для государственных закупок и тендеров</h1><p class="lead">Поставляем медицинские кровати отечественного производства государственным медицинским учреждениям. Готовим коммерческие предложения, технические характеристики и документы для закупки.</p></div></div>
<section class="sec" style="padding-top:10px"><div class="wrap"><div class="sec-top"><div><h2>Порядок работы</h2></div></div>
  <ol class="steps steps--5"><li><b>Запрос</b><span>Количество, модели и сроки поставки</span></li><li><b>КП и документы</b><span>Коммерческое предложение, характеристики, удостоверения</span></li><li><b>Закупка</b><span>Участие в закупке или договор</span></li><li><b>Поставка</b><span>Доставка и сборка в учреждении</span></li><li><b>Сервис</b><span>Сопровождение после поставки</span></li></ol>
</div></section>
<section class="sec sec--soft"><div class="wrap"><div class="sec-top"><div><h2>Что мы предоставляем</h2></div></div>
  <div class="feat">
    <div><b>Отечественное производство</b><span>Кровати выпускаются в Казахстане, в Алматы</span></div>
    <div><b>Технические характеристики</b><span>Габариты, секции, регулировка и оснащение каждой модели</span></div>
    <div><b>Документы на продукцию</b><span>Регистрационные удостоверения, сертификаты, инструкции</span></div>
    <div><b>Коммерческое предложение</b><span>На партию, с учётом комплектации и доставки</span></div>
    <div><b>Комплектация под задание</b><span>Опции подбираются под требования закупки</span></div>
    <div><b>Реквизиты и договор</b><span>Работаем по договору с юридическими лицами</span></div>
  </div>
</div></section>
<section class="sec"><div class="wrap gov"><div><h2>Запросить документы для закупки</h2><p class="lead" style="margin-top:12px">Укажите модели и количество — пришлём коммерческое предложение и документы.</p><div style="margin-top:26px">${reqBlock}</div></div><div class="panel">${leadForm('Запрос для закупки', 'Отправить запрос')}</div></div></section>`,
}));

// Документы
pages.push(page({
  path: '/dokumenty', title: 'Документы — Kaz Medical', desc: 'Регистрационные удостоверения, сертификаты, инструкции и каталоги Kaz Medical.', active: '/dokumenty',
  body: `<div class="wrap">${crumbs([[null, 'Документы']])}<div class="page-head"><h1>Документы</h1><p class="lead">Регистрационные удостоверения, сертификаты, инструкции и каталоги. Документы для закупки также отправим по запросу.</p></div>
  <div class="docs-filter" data-docs-filter>${DOC_TYPES.map(([id, n], i) => `<button aria-pressed="${i === 0}" data-type="${id}">${n}</button>`).join('')}</div>
  <div class="doc-rows" data-docs>${DOCS.map((d) => `<a href="#" data-type="${d.type}"><span class="ico">PDF</span><span class="t">${d.title}<small>${d.note}</small></span><span class="st">загружается</span><span class="d">Скачать</span></a>`).join('')}</div>
  <div style="height:64px"></div>
</div>`,
}));

// Проекты
pages.push(page({
  path: '/proekty', title: 'Проекты — Kaz Medical', desc: 'Медицинские учреждения, оснащённые кроватями Kaz Medical.', active: '/proekty',
  body: `<div class="wrap">${crumbs([[null, 'Проекты']])}<div class="page-head"><h1>Проекты</h1><p class="lead">Медицинские учреждения, которые работают на кроватях Kaz Medical.</p></div></div>
<section class="sec proj" style="padding-top:0"><div class="wrap"><figure style="margin:0">${wardImg('Приёмное отделение, оснащённое кроватями Kaz Medical')}<figcaption><strong>Приёмное отделение</strong><span>Кровати с туалетным устройством, столиками для кормления, стойками для подтягивания и инфузионными стойками</span></figcaption></figure>
<p class="muted" style="margin-top:14px">Новые проекты добавляются после согласования с учреждениями.</p></div></section>`,
}));

// Дилерам
pages.push(page({
  path: '/dileram', title: 'Дилерам — Kaz Medical', desc: 'Сотрудничество с дилерами: продукция отечественного производства, документы, материалы для продаж.', active: '/dileram',
  body: `<div class="wrap">${crumbs([[null, 'Дилерам']])}<div class="page-head"><h1>Дилерам и партнёрам</h1><p class="lead">Приглашаем к сотрудничеству дилеров медицинского оборудования в регионах Казахстана и за его пределами.</p></div></div>
<section class="sec sec--soft"><div class="wrap"><div class="feat">
  <div><b>Цены производителя</b><span>Работаете напрямую с производством, без посредников</span></div>
  <div><b>Склад в Алматы</b><span>Отгрузка продукции со склада производителя</span></div>
  <div><b>Документы на продукцию</b><span>Удостоверения, сертификаты и инструкции к моделям</span></div>
  <div><b>Материалы для продаж</b><span>Фото моделей, каталог и описания на трёх языках</span></div>
  <div><b>Комплектация под клиента</b><span>Опции и изготовление под заказ</span></div>
  <div><b>Изготовление под заказ</b><span>Медицинская мебель по техническому заданию</span></div>
</div><p class="muted" style="margin-top:14px">Условия сотрудничества обсуждаются индивидуально.</p></div></section>
<section class="sec"><div class="wrap gov"><div><h2>Стать дилером</h2><p class="lead" style="margin-top:12px">Оставьте контакты — менеджер расскажет об условиях.</p></div><div class="panel">${leadForm('Заявка дилера', 'Отправить заявку')}</div></div></section>`,
}));

// Контакты
pages.push(page({
  band: false, path: '/kontakty', title: 'Контакты — Kaz Medical', desc: `Kaz Medical: ${COMPANY.phone}, ${COMPANY.email}. Алматы.`, active: '/kontakty',
  body: `<div class="wrap">${crumbs([[null, 'Контакты']])}<div class="page-head"><h1>Контакты</h1></div>
<div class="contacts">
  <div class="c-list">
    <div><span>Отдел продаж, звонки и WhatsApp</span><strong>${COMPANY.phone}</strong><strong>${COMPANY.phone2}</strong></div>
    <div><span>Дополнительный телефон</span><strong>${COMPANY.phone3}</strong></div>
    <div><span>Электронная почта</span><strong>${COMPANY.email}</strong></div>
    <div><span>Режим работы</span><strong>${COMPANY.hours}</strong></div>
    <div><span>Адрес</span><strong>${COMPANY.office}</strong></div>
    <div class="soc" data-soc></div>
  </div>
  <div class="map" role="img" aria-label="Карта: Алматы, улица Талант">
    <svg class="pin" viewBox="0 0 44 56" aria-hidden="true"><path d="M22 2C11 2 3 10 3 21c0 14 19 33 19 33s19-19 19-33C41 10 33 2 22 2Z" fill="#12263A"/><circle cx="22" cy="21" r="7" fill="#12B5E5"/></svg>
    <div class="bar"><div><b>Kaz Medical</b><small>${COMPANY.office}</small></div><div class="soc" data-soc></div></div>
  </div>
</div></div>
<section class="sec"><div class="wrap gov"><div>${reqBlock}</div><div class="panel">${leadForm('Написать нам', 'Отправить')}</div></div></section>`,
}));

// 404
pages.push(page({ band: false, path: '/404', title: 'Страница не найдена — Kaz Medical', desc: '', body: `<div class="wrap" style="padding:80px 0 120px"><h1 style="font-size:40px">Страница не найдена</h1><p class="lead" style="margin-top:14px">Возможно, адрес изменился. Перейдите в <a class="link" style="margin:0" href="/katalog">каталог</a> или на <a class="link" style="margin:0" href="/">главную</a>.</p></div>` }));

// ---------- Данные для скриптов, стили, robots ----------
const SEARCH = [
  ...PRODUCTS.map((p) => ({ t: 'p', name: p.name, sub: p.sub, href: p.href, img: p.img.src, render: !!(p.img.render || p.img.x || p.img.none) })),
  ...TREE.flatMap((g) => g.items.map((it) => ({ t: 'c', name: it.name, sub: g.name, href: it.href, count: it.count }))),
  ...DOCS.map((d) => ({ t: 'd', name: d.title, sub: d.note, href: '/dokumenty' })),
  ...[['/goszakupki', 'Госзакупкам', 'Порядок работы с закупками'], ['/konstruktor', 'Конструктор кровати', 'Соберите комплектацию'], ['/kontakty', 'Контакты', COMPANY.phone], ['/proizvodstvo', 'Производство', 'Производство в Алматы']].map(([href, name, sub]) => ({ t: 's', name, sub, href })),
];
writeFileSync(`${OUT}/assets/data.js`, `window.KM=${JSON.stringify({
  company: COMPANY,
  products: PRODUCTS.map(({ id, kind, href, name, sub, img }) => ({ id, kind, href, name, sub, img: img.src, render: !!(img.render || img.x || img.none) })),
  models: MODELS.map((m) => ({ id: m.id, name: m.name, kind: m.kind, href: `/${m.slug}`, sections: m.sections, included: m.included, options: m.options, img: imgOf(m).src, render: imgOf(m).render })),
  options: OPTIONS,
  tree: TREE,
  search: SEARCH,
})};`);
writeFileSync(`${OUT}/assets/styles.css`, toRem(readFileSync('src/base.css', 'utf8') + readFileSync('src/site.css', 'utf8')) + readFileSync('src/wide.css', 'utf8'));
writeFileSync(`${OUT}/robots.txt`, 'User-agent: *\nDisallow: /\n');
execFileSync(process.execPath, ['node_modules/esbuild/bin/esbuild', 'src/app.js', '--bundle', '--minify', '--outfile=site/assets/app.js'], { stdio: 'inherit' });
execFileSync(process.execPath, ['node_modules/esbuild/bin/esbuild', 'src/configurator.js', '--bundle', '--minify', '--format=esm', '--outfile=site/assets/cfg.js'], { stdio: 'inherit' });
console.log('страниц:', pages.length);
