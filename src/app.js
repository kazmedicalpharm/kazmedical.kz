// Kaz Medical — поведение сайта: меню каталога, поиск, корзина-заявка, помощник, фильтры, формы.
// Данные — в window.KM (assets/data.js, собирается build.mjs).
const KM = window.KM;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- Уведомление ----------
let toastTimer;
function toast(text) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

// ---------- WhatsApp: сайт без сервера, поэтому заявка уходит сообщением менеджеру ----------
const waLink = (text) => `https://wa.me/${KM.company.phoneHref.slice(1)}${text ? '?text=' + encodeURIComponent(text) : ''}`;
const mailLink = (subject, text) => `mailto:${KM.company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
// Приветствие с кнопок WhatsApp: на странице товара подставляем его название
const waHello = () => {
  const h1 = $('.product h1');
  return `Здравствуйте! Пишу с сайта kazmedical.kz.${h1 ? ` Интересует: ${h1.textContent.trim()}.` : ''}`;
};

// ---------- Иконки связи (карты и Instagram добавим, когда клиент пришлёт ссылки) ----------
const SOC = [
  { k: 'wa', label: 'WhatsApp', svg: '<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.6c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6Zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.6.7.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.4.2-1.5l-.6-.4Z"/></svg>' },
  { k: 'tel', label: 'Позвонить', svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8Z"/></svg>' },
  { k: 'gmaps', label: 'Google Карты', svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 4.3a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4Z"/></svg>' },
  { k: '2gis', label: '2ГИС', svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="14.4" text-anchor="middle" font-family="Arial, sans-serif" font-size="7" font-weight="700" fill="currentColor">2ГИС</text></svg>' },
  { k: 'ig', label: 'Instagram', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="4.5" y="4.5" width="15" height="15" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.7" cy="7.3" r=".7" fill="currentColor" stroke="none"/></svg>' },
];
const socHTML = (labels, only) => SOC.filter((s) => !only || only.includes(s.k)).map((s) => labels
  ? `<a href="#" data-soc-link="${s.k}" title="${s.label}"><span class="soc-i soc-${s.k}">${s.svg}</span>${s.label}</a>`
  : `<a class="soc-i soc-${s.k}" href="#" data-soc-link="${s.k}" title="${s.label}" aria-label="${s.label}">${s.svg}</a>`).join('');
$$('[data-soc]').forEach((el) => { el.innerHTML = socHTML(el.hasAttribute('data-labels'), el.dataset.only && el.dataset.only.split(',')); });
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-soc-link], [data-wa]');
  if (!a) return;
  const k = a.dataset.socLink || 'wa';
  if (k === 'tel') { a.setAttribute('href', `tel:${KM.company.phoneHref}`); return; }
  if (k === 'wa') { a.href = waLink(waHello()); a.target = '_blank'; a.rel = 'noopener'; return; }
  e.preventDefault();
  toast('Ссылка появится в рабочей версии сайта');
});
$$('[data-lang]').forEach((b) => b.addEventListener('click', () => toast('Казахская, английская и китайская версии — на следующем этапе')));
// Выпадающий список языков в шапке
$$('[data-lang-dd]').forEach((dd) => {
  const btn = $('.lang-btn', dd), menu = $('.lang-menu', dd);
  const set = (open) => { menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', () => set(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('button')) set(false); });
  document.addEventListener('click', (e) => { if (!dd.contains(e.target)) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
});

// ---------- Меню каталога ----------
const mega = $('#mega'), megaIn = $('#megaIn'), catBtn = $('#catBtn');
// Разделы каталога по группам (дерево собирает build.mjs). У кроватей рядом с названием — тип модели.
const GROUPS = KM.tree.flatMap((g) => g.items.map((it) => ({ ...it, group: g.name,
  links: it.id === 'bed' ? KM.models.map((m) => [m.name, m.href, m.kind]) : it.links,
  all: [it.href, it.id === 'bed' ? 'Все кровати и сравнение' : 'Весь раздел'] })));
let megaGroup = 'bed';
function renderMega() {
  if (!megaIn) return;
  const g = GROUPS.find((x) => x.id === megaGroup);
  const btn = (x) => `<button role="tab" aria-selected="${x.id === megaGroup}" data-g="${x.id}">${x.name} <small>${x.count}</small></button>`;
  megaIn.innerHTML = `
    <div class="mega-groups" role="tablist" aria-label="Разделы каталога">
      ${KM.tree.map((t, i) => `${i ? '<hr>' : ''}<p class="${t.made ? 'made' : 'grp'}">${t.name}</p>${GROUPS.filter((x) => x.group === t.name).map(btn).join('')}`).join('')}
    </div>
    <div class="mega-sub"><h3>${g.name}</h3><div class="links">${g.links.map(([n, h, k]) => `<a href="${h}">${esc(n)}${k ? `<span>${esc(k.split(',')[0])}</span>` : ''}</a>`).join('')}</div><a class="all" href="${g.all[0]}">${g.all[1]}</a></div>
    <aside class="mega-card"><img src="/assets/img/ward.jpg" alt=""><div><h4>Оснащение отделения</h4><p>Подберём кровати и оснащение под количество мест и подготовим документы для закупки.</p><button data-open-helper="equip">Подобрать с помощником</button></div></aside>`;
}
const openMega = (g) => { if (g) megaGroup = g; renderMega(); mega.hidden = false; catBtn.setAttribute('aria-expanded', 'true'); };
const closeMega = () => { if (!mega) return; mega.hidden = true; catBtn.setAttribute('aria-expanded', 'false'); };
catBtn && catBtn.addEventListener('click', (e) => { e.stopPropagation(); mega.hidden ? openMega() : closeMega(); });
megaIn && megaIn.addEventListener('mouseover', (e) => { const b = e.target.closest('[data-g]'); if (b && b.dataset.g !== megaGroup) { megaGroup = b.dataset.g; renderMega(); } });
document.addEventListener('click', (e) => { if (mega && !mega.hidden && !e.target.closest('#mega')) closeMega(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMega(); });

// ---------- Поиск ----------
const POPULAR = ['Kaz Medical Elite', 'инвалидная коляска', 'ходунки', 'противопролежневый матрас', 'концентратор кислорода', 'госзакупки'];
const EN = "qwertyuiop[]asdfghjkl;'zxcvbnm,.`", RU = 'йцукенгшщзхъфывапролджэячсмитьбюё';
const fixLayout = (s) => s.toLowerCase().split('').map((ch) => { const i = EN.indexOf(ch); return i >= 0 ? RU[i] : ch; }).join('');
const variants = (w) => [w, w.length > 4 ? w.slice(0, -1) : null, w.length > 5 ? w.slice(0, -2) : null].filter(Boolean);
const INDEX = KM.search.map((it) => ({ ...it, keys: `${it.name} ${it.sub}`.toLowerCase() }));
function find(q) {
  const words = q.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return [];
  return INDEX.map((it) => { const hits = words.map((w) => variants(w).find((v) => it.keys.includes(v))); return hits.every(Boolean) ? { ...it, hits } : null; }).filter(Boolean);
}
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const mark = (text, hits) => hits.reduce((acc, h) => acc.replace(new RegExp(`(${reEsc(h)})`, 'i'), '<mark>$1</mark>'), esc(text));
const ico = { c: '<span class="s-ico"><svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><rect x="1" y="1" width="7" height="7" rx="1.5"/><rect x="10" y="1" width="7" height="7" rx="1.5"/><rect x="1" y="10" width="7" height="7" rx="1.5"/><rect x="10" y="10" width="7" height="7" rx="1.5"/></svg></span>', d: '<span class="s-ico">PDF</span>', s: '<span class="s-ico"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 9h12M10 4l5 5-5 5"/></svg></span>' };
function renderSuggest(box, q) {
  const raw = q.trim();
  if (!raw) {
    box.innerHTML = `<div class="s-group"><p class="s-title">Часто ищут</p><div class="s-chips">${POPULAR.map((p) => `<button type="button" data-q="${p}">${p}</button>`).join('')}</div></div>
      <div class="s-group"><p class="s-title">Модели кроватей</p>${KM.models.slice(0, 3).map((m) => `<a class="s-item" href="${m.href}"><img src="${m.img}" alt=""><span class="s-name">${m.name}<small>${m.kind}</small></span><span class="s-price">по запросу</span></a>`).join('')}</div>
      <div class="s-foot"><span>Ищем по моделям, товарам, разделам и документам</span></div>`;
    return;
  }
  let res = find(raw), fixed = '';
  if (!res.length && /[a-z\[\];',.`]/i.test(raw)) { const alt = fixLayout(raw); const r2 = find(alt); if (r2.length) { res = r2; fixed = alt; } }
  if (!res.length) {
    box.innerHTML = `<div class="s-empty">Не нашли «${esc(raw)}». Попробуйте «кровать», «колёса» или «документы», либо спросите помощника.<br><button type="button" data-open-helper="start">Спросить помощника</button></div>`;
    return;
  }
  const grp = (t, title, n) => { const list = res.filter((r) => r.t === t).slice(0, n); return list.length ? `<div class="s-group"><p class="s-title">${title}</p>${list.map((r) => `<a class="s-item" href="${r.href}">${r.img ? `<img src="${r.img}" alt="">` : ico[r.t]}<span class="s-name">${mark(r.name, r.hits)}<small>${esc(r.sub)}${r.count ? `, ${r.count}` : ''}</small></span>${r.t === 'p' ? '<span class="s-price">по запросу</span>' : ''}</a>`).join('')}</div>` : ''; };
  box.innerHTML = `${fixed ? `<div class="s-fix">Исправили раскладку: показываем результаты по запросу «${esc(fixed)}»</div>` : ''}${grp('p', 'Товары', 4)}${grp('c', 'Разделы каталога', 3)}${grp('d', 'Документы', 2)}${grp('s', 'Страницы', 2)}<div class="s-foot"><span>Стрелки — выбрать, Enter — открыть</span><b>Найдено: ${res.length}</b></div>`;
}
$$('[data-search]').forEach((wrap) => {
  const input = $('input', wrap), box = $('.suggest', wrap);
  let active = -1;
  const show = () => { renderSuggest(box, input.value); box.hidden = false; active = -1; };
  input.addEventListener('focus', show);
  input.addEventListener('input', show);
  input.addEventListener('keydown', (e) => {
    const items = $$('.s-item', box);
    if (e.key === 'Escape') { box.hidden = true; return; }
    if (e.key === 'Enter') { e.preventDefault(); const target = items[Math.max(active, 0)]; if (target) location.href = target.getAttribute('href'); return; }
    if (!items.length || !['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items.forEach((it, i) => it.classList.toggle('active', i === active));
  });
  box.addEventListener('click', (e) => { const chip = e.target.closest('[data-q]'); if (chip) { input.value = chip.dataset.q; show(); input.focus(); } });
  document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) box.hidden = true; });
});

// ---------- Меню на телефоне ----------
const drawer = $('#drawer');
if (drawer) {
  $('#drawerIn').innerHTML = `
    <div class="drawer-top"><a class="logo" href="/"><img class="mark" src="/assets/img/logo-mark.png" alt=""><img class="word" src="/assets/img/logo-word.png" alt="Kaz Medical"></a><button class="x" data-close-drawer aria-label="Закрыть меню">×</button></div>
    ${KM.tree.map((t) => `<p class="d-grp">${t.name}</p>${GROUPS.filter((g) => g.group === t.name).map((g) => `<details><summary>${g.name}</summary><div>${g.links.map(([n, h]) => `<a href="${h}">${esc(n)}</a>`).join('')}<a href="${g.all[0]}"><b>${g.all[1]}</b></a></div></details>`).join('')}`).join('')}
    <a class="d-all" href="/katalog">Весь каталог</a>
    <nav class="d-nav" aria-label="Разделы"><a href="/konstruktor">Конструктор кровати</a><a href="/goszakupki">Госзакупкам</a><a href="/o-kompanii">О компании</a><a href="/proizvodstvo">Производство</a><a href="/proekty">Проекты</a><a href="/dileram">Дилерам</a><a href="/kontakty">Контакты</a></nav>
    <div class="d-contact"><strong>${KM.company.phone}</strong><p>${KM.company.hours}, звонки и WhatsApp</p><div class="soc">${socHTML(false)}</div></div>
    <div class="lang" role="group" aria-label="Язык сайта"><button aria-pressed="false" data-lang2>Қаз</button><button aria-pressed="true">Рус</button><button aria-pressed="false" data-lang2>Eng</button><button aria-pressed="false" data-lang2>中文</button></div>`;
  $$('[data-lang2]').forEach((b) => b.addEventListener('click', () => toast('Казахская, английская и китайская версии — на следующем этапе')));
  const openDrawer = () => { drawer.hidden = false; };
  $('#burger') && $('#burger').addEventListener('click', openDrawer);
  $('#catBtnM') && $('#catBtnM').addEventListener('click', openDrawer);
  drawer.addEventListener('click', (e) => { if (e.target === drawer || e.target.closest('[data-close-drawer]')) drawer.hidden = true; });
}

// ---------- Корзина-заявка (хранится в браузере) ----------
const CART_KEY = 'km-cart';
const loadCart = () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } };
const saveCart = (c) => { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch { /* приватный режим */ } updateCount(); };
function updateCount() {
  const n = loadCart().reduce((s, i) => s + i.qty, 0);
  $$('[data-cart-count]').forEach((b) => { b.textContent = n; b.hidden = !n; });
}
function addToCart(item) {
  const cart = loadCart();
  const key = item.id + (item.options ? ':' + item.options.join(',') : '');
  const found = cart.find((i) => i.key === key);
  if (found) found.qty += 1; else cart.push({ ...item, key, qty: 1 });
  saveCart(cart);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-add]');
  if (!b) return;
  const p = KM.products.find((x) => x.id === b.dataset.add);
  if (!p) return;
  addToCart({ id: p.id, name: p.name, href: p.href, img: p.img, render: p.render });
  b.classList.add('in');
  b.textContent = 'В корзине';
  toast(`${p.name} — добавлено в корзину`);
});
// Конструктор: комплектация уходит в корзину
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-cfg-request]');
  if (!b) return;
  const root = b.closest('[data-configurator]');
  const conf = JSON.parse(root.dataset.config || '{}');
  const m = KM.models.find((x) => x.id === conf.model);
  if (!m) return;
  addToCart({ id: m.id, name: m.name, href: m.href, img: m.img, render: m.render, options: conf.options || [] });
  location.href = '/zayavka';
});
function renderCart() {
  const list = $('[data-cart-list]');
  if (!list) return;
  const cart = loadCart();
  $('[data-cart-empty]').hidden = cart.length > 0;
  list.innerHTML = cart.map((i, idx) => `
    <div class="ci">
      <img class="${i.render ? 'render' : ''}" src="${i.img}" alt="">
      <div><h3><a href="${i.href}">${esc(i.name)}</a></h3><p>${i.options && i.options.length ? 'Оснащение: ' + i.options.map((k) => KM.options[k].name.toLowerCase()).join(', ') : i.options ? 'Базовая комплектация' : 'Цена по запросу'}</p><button class="rm" data-rm="${idx}">Удалить</button></div>
      <div class="q"><div class="qty"><button aria-label="Меньше" data-dec="${idx}">−</button><input aria-label="Количество" value="${i.qty}" data-qty="${idx}" inputmode="numeric"><button aria-label="Больше" data-inc="${idx}">+</button></div></div>
    </div>`).join('');
}
document.addEventListener('click', (e) => {
  const t = e.target;
  const cart = loadCart();
  if (t.dataset.inc) cart[+t.dataset.inc].qty += 1;
  else if (t.dataset.dec) cart[+t.dataset.dec].qty = Math.max(1, cart[+t.dataset.dec].qty - 1);
  else if (t.dataset.rm) cart.splice(+t.dataset.rm, 1);
  else return;
  saveCart(cart);
  renderCart();
});
document.addEventListener('change', (e) => {
  if (!e.target.dataset.qty) return;
  const cart = loadCart();
  cart[+e.target.dataset.qty].qty = Math.max(1, parseInt(e.target.value, 10) || 1);
  saveCart(cart);
  renderCart();
});
updateCount();
renderCart();

// ---------- Формы: собираем текст заявки и открываем WhatsApp менеджера ----------
const CUSTOMER = { gov: 'Госучреждение', biz: 'Компания', person: 'Частное лицо' };
const cartText = () => loadCart().map((i, n) => {
  const o = (i.options || []).map((k) => KM.options[k].name.toLowerCase()).join(', ');
  return `${n + 1}. ${i.name} — ${i.qty} шт.${i.options ? ` (${o ? 'оснащение: ' + o : 'базовая комплектация'})` : ''}`;
}).join('\n');
$$('[data-form]').forEach((f) => f.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = new FormData(f);
  const v = (k) => String(d.get(k) || '').trim();
  const title = $('h3', f).textContent.trim();
  const rows = [['Заказчик', CUSTOMER[v('type')]], ['Организация', v('org')], ['Контактное лицо', v('name')], ['Телефон', v('phone')], ['Город', v('city')], ['Комментарий', v('msg')]];
  const cart = $('[data-cart-list]') ? cartText() : '';
  const text = [`Заявка с сайта kazmedical.kz\n${title}`, rows.filter(([, x]) => x).map(([k, x]) => `${k}: ${x}`).join('\n'), cart && `Корзина:\n${cart}`].filter(Boolean).join('\n\n');
  const url = waLink(text);
  window.open(url, '_blank', 'noopener');
  // Заявка уходит только после «Отправить» в WhatsApp, поэтому форму не очищаем и не пишем «принята»
  let box = $('.ok', f);
  if (!box) { box = document.createElement('div'); box.className = 'ok'; box.setAttribute('role', 'status'); f.append(box); }
  box.innerHTML = `<b>Остался один шаг: нажмите «Отправить» в WhatsApp.</b><p>Текст заявки уже готов. Если WhatsApp не открылся, выберите удобный способ:</p><div class="ok-links"><a href="${esc(url)}" target="_blank" rel="noopener">Открыть WhatsApp</a><a href="${esc(mailLink(`Заявка с сайта: ${title}`, text))}">Отправить письмом</a><a href="tel:${KM.company.phoneHref}">Позвонить</a></div>`;
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}));
$$('[data-order]').forEach((b) => b.addEventListener('click', () => {
  const t = $('[data-form] textarea');
  if (t) { t.value = `${b.dataset.order}: `; t.focus(); t.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
}));

// ---------- Галерея товара ----------
$$('[data-gallery]').forEach((g) => {
  const main = $('.g-main img', g);
  g.addEventListener('click', (e) => {
    const b = e.target.closest('[data-src]');
    if (!b) return;
    if (b.dataset.srcset) { main.sizes = '(max-width: 1000px) 100vw, (max-width: 1440px) 820px, 50vw'; main.srcset = b.dataset.srcset; }
    main.src = b.dataset.src;
    $$('[data-src]', g).forEach((x) => x.setAttribute('aria-current', x === b));
  });
});

// ---------- Фильтры каталога ----------
const filters = $('[data-filters]');
if (filters) {
  const cards = $$('[data-grid] .card');
  const apply = () => {
    const sel = (name) => $$(`input[name="${name}"]:checked`, filters).map((i) => i.value);
    const kind = sel('kind'), sec = sel('sections'), drive = sel('drive'), san = sel('sanitary'), wh = sel('wheels');
    const bedFilters = sec.length || drive.length || san.length || wh.length;
    let n = 0;
    cards.forEach((c) => {
      const d = c.dataset;
      let ok = (!kind.length || kind.includes(d.kind));
      if (bedFilters) ok = ok && d.kind === 'bed' && (!sec.length || sec.includes(d.sections)) && (!drive.length || drive.includes(d.drive)) && (!san.length || d.sanitary === '1') && (!wh.length || d.wheels === '1');
      c.hidden = !ok;
      if (ok) n += 1;
    });
    $('[data-found]').textContent = `Найдено товаров: ${n}`;
    $('[data-empty]').hidden = n > 0;
  };
  filters.addEventListener('change', apply);
  filters.addEventListener('reset', () => setTimeout(apply));
  apply();
}
$$('[data-view]').forEach((b) => b.addEventListener('click', () => {
  $$('[data-view]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  const grid = $('[data-grid]');
  if (grid) grid.classList.toggle('list', b.dataset.view === 'list');
}));

// ---------- Документы ----------
const docsFilter = $('[data-docs-filter]');
if (docsFilter) {
  const show = (type) => {
    $$('button', docsFilter).forEach((b) => b.setAttribute('aria-pressed', b.dataset.type === type));
    $$('[data-docs] a').forEach((a) => { a.hidden = type !== 'all' && a.dataset.type !== type; });
  };
  docsFilter.addEventListener('click', (e) => { const b = e.target.closest('[data-type]'); if (b) show(b.dataset.type); });
  const fromHash = location.hash.slice(1);
  show(['ru', 'cert', 'manual', 'catalog'].includes(fromHash) ? fromHash : 'all');
  $$('[data-docs] a').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); toast('Документ появится после загрузки клиентом'); }));
}

// ---------- Помощник: готовые сценарии, сложные вопросы — менеджеру ----------
const helper = $('#helper'), hBody = $('#hBody'), helperBtn = $('#helperBtn');
if (helper) {
  const NEEDS = [['wheels', 'Колёса'], ['sanitary', 'Санитарное оснащение'], ['motor', 'Электропривод'], ['rails', 'Боковые ограждения']];
  const st = { for: null, needs: new Set() };
  const scroll = () => { hBody.scrollTop = hBody.scrollHeight; };
  const bot = (html) => { hBody.insertAdjacentHTML('beforeend', `<div class="msg bot">${html}</div>`); scroll(); };
  const me = (text) => { hBody.insertAdjacentHTML('beforeend', `<div class="msg me">${esc(text)}</div>`); scroll(); };
  const opts = (list) => { hBody.insertAdjacentHTML('beforeend', `<div class="opts">${list.map(([id, label, cls]) => `<button data-act="${id}"${cls ? ` class="${cls}"` : ''}>${label}</button>`).join('')}</div>`); scroll(); };
  const MAIN = [['pick', 'Подобрать кровать'], ['gov', 'Госзакупки и документы'], ['equip', 'Оснастить отделение'], ['price', 'Узнать цену'], ['delivery', 'Доставка и сборка'], ['contact', 'Связаться с менеджером']];
  const ACT = {
    start() { hBody.innerHTML = ''; st.for = null; st.needs.clear(); bot('Здравствуйте! Я помощник Kaz Medical. Помогу подобрать кровать, подготовить запрос для закупки или связаться с менеджером.'); opts(MAIN); },
    pick() { bot('Для кого кровать?'); opts([['for-hosp', 'Для больницы или клиники'], ['for-home', 'Для ухода дома']]); },
    'for-hosp'() { st.for = 'hosp'; ACT.needs(); },
    'for-home'() { st.for = 'home'; ACT.needs(); },
    needs() { bot('Что обязательно? Можно выбрать несколько.'); opts([...NEEDS.map(([id, l]) => [`need-${id}`, l]), ['show', 'Показать модели', 'go']]); },
    show() {
      const req = [...st.needs];
      const has = (m, k) => m.included.includes(k) || m.options.includes(k);
      let list = KM.models.filter((m) => req.every((k) => (k === 'motor' || k === 'sanitary' ? m.included.includes(k) : has(m, k))));
      if (!list.length) { bot('Точного совпадения нет. Вот ближайшие модели, а доработку под задачу подскажет менеджер.'); list = KM.models.slice(-2); }
      else bot(list.length === 1 ? 'Подходит эта модель:' : 'Подходят эти модели:');
      hBody.insertAdjacentHTML('beforeend', `<div class="pick">${list.slice(0, 3).map((m) => `<a href="${m.href}"><img src="${m.img}" alt=""><span><b>${m.name}</b><span>${esc(m.kind)}</span></span></a>`).join('')}</div>`);
      opts([['cfg', 'Собрать комплектацию', 'go'], ['lead', 'Оставить номер'], ['start', 'Начать сначала']]);
    },
    cfg() { location.href = '/konstruktor'; },
    gov() { bot('Для закупки подготовим коммерческое предложение на партию, технические характеристики моделей и документы: регистрационные удостоверения, сертификаты, инструкции.'); opts([['go-gov', 'Порядок работы с закупками', 'go'], ['lead', 'Оставить номер']]); },
    'go-gov'() { location.href = '/goszakupki'; },
    equip() { bot('Сколько мест в отделении?'); opts([['equip-2', 'До 10'], ['equip-2', '10–30'], ['equip-2', 'Больше 30']]); },
    'equip-2'() { bot('Подготовим предложение на партию: кровати, матрасы, оснащение и доставку. Соберите модели в корзине или оставьте номер.'); opts([['lead', 'Оставить номер', 'go'], ['start', 'Начать сначала']]); },
    price() { bot('Цены зависят от комплектации и количества, поэтому на сайте указано «по запросу». Оставьте номер — менеджер пришлёт расчёт.'); opts([['lead', 'Оставить номер', 'go'], ['contact', 'Написать в WhatsApp']]); },
    delivery() { bot('Доставку и сборку считаем под ваш объём и город. Менеджер назовёт условия вместе с коммерческим предложением.'); opts([['lead', 'Оставить номер', 'go'], ['start', 'Начать сначала']]); },
    contact() { bot(`Выберите удобный способ связи:<div class="h-soc" style="margin-top:10px">${socHTML(false)}</div>`); },
    lead() { bot(`Напишите номер телефона в поле ниже: подготовлю сообщение менеджеру. Он отвечает в рабочее время, ${KM.company.hours}.`); $('#hInput').focus(); },
  };
  hBody.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    if (act.startsWith('need-')) { const k = act.slice(5); if (st.needs.has(k)) st.needs.delete(k); else st.needs.add(k); b.setAttribute('aria-pressed', st.needs.has(k)); return; }
    if (act !== 'start') me(b.textContent);
    ACT[act]();
  });
  $('#hForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#hInput');
    const text = input.value.trim();
    if (!text) return;
    me(text);
    input.value = '';
    const isPhone = text.replace(/\D/g, '').length >= 10;
    const picked = [st.for && (st.for === 'hosp' ? 'для клиники' : 'для ухода дома'), ...NEEDS.filter(([id]) => st.needs.has(id)).map(([, l]) => l.toLowerCase())].filter(Boolean).join(', ');
    const msg = ['Здравствуйте! Пишу с сайта kazmedical.kz.', isPhone ? `Прошу связаться со мной: ${text}` : text, picked && `Подбираю кровать: ${picked}`].filter(Boolean).join('\n');
    bot(`${isPhone ? 'Сообщение с вашим номером готово.' : 'На этот вопрос ответит менеджер.'} Нажмите кнопку и отправьте его в WhatsApp.<a class="h-wa" href="${esc(waLink(msg))}" target="_blank" rel="noopener">Отправить в WhatsApp</a>`);
  });
  const openHelper = (start = 'start') => {
    helper.hidden = false;
    helperBtn.setAttribute('aria-expanded', 'true');
    ACT.start();
    if (start !== 'start' && ACT[start]) { me((MAIN.find(([id]) => id === start) || [])[1] || ''); ACT[start](); }
  };
  helperBtn.addEventListener('click', () => { if (helper.hidden) openHelper(); else helper.hidden = true; });
  $('#hClose').addEventListener('click', () => { helper.hidden = true; });
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-open-helper]'); if (b) { closeMega(); openHelper(b.dataset.openHelper); } });
  window.__helper = { openHelper, ACT, hBody };
}

// Состояния для скриншотов
window.__demo = (s) => {
  if (s === 'menu') openMega('bed');
  if (s === 'search') { const i = $$('[data-search] input').find((x) => x.offsetParent); i.value = 'кров'; i.focus(); i.dispatchEvent(new Event('input')); }
  if (s === 'drawer') $('#burger').click();
  if (s === 'helper') { window.__helper.openHelper(); $('[data-act="pick"]', hBody).click(); $('[data-act="for-hosp"]', hBody).click(); $('[data-act="need-sanitary"]', hBody).click(); $('[data-act="show"]', hBody).click(); }
};
