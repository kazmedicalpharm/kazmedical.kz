// Каталог: разделы и товары, кроме кроватей и аксессуаров (они — в models.js и build.mjs).
//
// Собственное производство: медицинская мебель (изготовление по ТЗ, фото после съёмки).
// Поставка: товары из списка клиента «发哈萨克斯坦产品清单.xlsx» (../materials-2026-12), отсортированы по разделам.
// photo: true — есть фото в src/img/x/<slug>; false — на сайте заглушка, фото нужно запросить у поставщика
// (в Excel оно мелкое, с чужим водяным знаком или с надписями маркетплейса).
// Описания — общие, без характеристик: характеристики, наличие и цену сообщает менеджер.

export const FURNITURE = {
  id: 'mebel', slug: 'meditsinskaya-mebel', name: 'Медицинская мебель', icon: 'couch', made: true,
  lead: 'Изготавливаем медицинскую мебель в Алматы: размеры, комплектация и количество — под ваше учреждение или техническое задание закупки.',
  items: [
    { id: 'kushetki', slug: 'kushetki-meditsinskie', name: 'Кушетки медицинские', icon: 'couch', lead: 'Смотровые и процедурные кушетки для кабинетов врачей, процедурных и приёмных отделений.', kinds: ['Смотровые', 'Процедурные'] },
    { id: 'stoliki', slug: 'stoliki-meditsinskie', name: 'Столики медицинские', icon: 'tablecart', lead: 'Инструментальные и процедурные столики для операционных, процедурных и перевязочных.', kinds: ['Инструментальные', 'Процедурные'] },
    { id: 'tumby', slug: 'tumby-prikrovatnye', name: 'Тумбы прикроватные', icon: 'cabinet', lead: 'Прикроватные тумбы для палат стационаров, реабилитационных центров и пансионатов.' },
    { id: 'shirmy', slug: 'shirmy-meditsinskie', name: 'Ширмы медицинские', icon: 'screen', lead: 'Ширмы для смотровых кабинетов и палат: отделяют место осмотра или процедуры.', kinds: ['Односекционные', 'Двухсекционные', 'Трёхсекционные'] },
    { id: 'telezhki', slug: 'telezhki-meditsinskie', name: 'Тележки медицинские', icon: 'trolley', lead: 'Тележки для перевозки белья, медикаментов и инструментов внутри учреждения.', kinds: ['Для белья', 'Для медикаментов', 'Для инструментов'] },
    { id: 'shkafy', slug: 'shkafy-meditsinskie', name: 'Шкафы медицинские', icon: 'wardrobe', lead: 'Шкафы для медикаментов, документов и одежды.', kinds: ['Для медикаментов', 'Для документов', 'Для одежды'] },
    { id: 'katalki', slug: 'nosilki-i-katalki', name: 'Носилки и каталки', icon: 'stretcher', lead: 'Каталки и носилки для перемещения пациентов.', kinds: ['Каталки', 'Носилки'] },
    { id: 'detskie', slug: 'krovati-detskie', name: 'Кровати детские', icon: 'crib', lead: 'Детские медицинские кровати для педиатрических отделений и детских стационаров.' },
  ],
};

export const SUPPLY = [
  {
    id: 'kolyaski', slug: 'invalidnye-kolyaski', name: 'Инвалидные коляски', icon: 'wheelchair', group: 'rehab',
    lead: 'Электрические инвалидные коляски для людей с ограниченной подвижностью. Модель подберём под задачи пациента.',
    items: [
      { slug: 'elektricheskaya-kolyaska', name: 'Электрическая инвалидная коляска', photo: true, lead: 'Инвалидная коляска с электроприводом и пультом управления на подлокотнике.' },
      { slug: 'elektricheskaya-kolyaska-vysokaya-spinka', name: 'Электрическая инвалидная коляска с высокой спинкой', photo: true, lead: 'Инвалидная коляска с электроприводом, высокой спинкой и подголовником.' },
    ],
  },
  {
    id: 'khodunki', slug: 'khodunki-i-kostyli', name: 'Ходунки и костыли', icon: 'walker', group: 'rehab',
    lead: 'Опора при ходьбе для пациентов после операций, травм и инсульта, а также для пожилых людей.',
    items: [
      { slug: 'khodunki-bez-koles', name: 'Ходунки без колёс', photo: false, lead: 'Ходунки без колёс — устойчивая опора при ходьбе: пациент переставляет их перед собой.' },
      { slug: 'khodunki-s-kolesami', name: 'Ходунки с колёсами', photo: false, lead: 'Ходунки с передними колёсами: их не нужно поднимать при каждом шаге.' },
      { slug: 'rollator', name: 'Ходунки-роллатор', photo: true, lead: 'Роллатор на колёсах с сиденьем для отдыха и корзиной для вещей.' },
      { slug: 'khodunki-s-vyemkoy', name: 'Ходунки с выемкой', photo: true, lead: 'Ходунки — опора при ходьбе и вставании.' },
      { slug: 'kostyl-alyuminievyy', name: 'Костыль подмышечный алюминиевый', photo: false, lead: 'Подмышечный костыль из алюминия.' },
      { slug: 'kostyl-derevyannyy', name: 'Костыль подмышечный деревянный', photo: true, lead: 'Подмышечный костыль из дерева.' },
      { slug: 'kostyl-loktevoy', name: 'Костыль локтевой', photo: true, lead: 'Локтевой костыль с опорой под предплечье.' },
    ],
  },
  {
    id: 'peremeshchenie', slug: 'podemniki-i-nosilki', name: 'Подъёмники и носилки', icon: 'lift', group: 'rehab',
    lead: 'Оборудование для перемещения пациента: с кровати, по лестнице, при транспортировке.',
    items: [
      { slug: 'podemnik-dlya-peremeshcheniya', name: 'Подъёмник для перемещения пациента', photo: true, lead: 'Помогает пересадить пациента с кровати и обратно без подъёма на руках.' },
      { slug: 'lestnichnyy-podemnik', name: 'Лестничный подъёмник', photo: true, lead: 'Кресло-подъёмник для перемещения человека по лестнице.' },
      { slug: 'nosilki', name: 'Носилки', photo: true, lead: 'Носилки для переноски пациента.' },
    ],
  },
  {
    id: 'ukhod', slug: 'sredstva-ukhoda', name: 'Средства ухода', icon: 'care', group: 'rehab',
    lead: 'Всё для ухода за лежачими и маломобильными пациентами — в стационаре и дома.',
    items: [
      { slug: 'matras-protivoprolezhnevyy-yacheistyy', name: 'Противопролежневый матрас ячеистый', photo: true, lead: 'Противопролежневый матрас с компрессором для профилактики пролежней у лежачих пациентов.' },
      { slug: 'matras-protivoprolezhnevyy-trubchatyy', name: 'Противопролежневый матрас трубчатый', photo: false, lead: 'Противопролежневый матрас из продольных секций для лежачих пациентов.' },
      { slug: 'kreslo-tualet', name: 'Кресло-туалет', photo: true, lead: 'Кресло с санитарным оснащением для пациентов, которым трудно дойти до туалета.' },
      { slug: 'opora-dlya-spiny', name: 'Опора для спины', photo: false, lead: 'Опора под спину для лежачих больных: помогает удобно сидеть в кровати.' },
      // Судно и утка — фото из съёмки продукции (папка p, см. build.mjs)
    ],
  },
  {
    id: 'kislorod', slug: 'kislorodnye-kontsentratory', name: 'Кислородные концентраторы', icon: 'oxygen', group: 'equip',
    lead: 'Концентраторы кислорода для кислородной терапии в клинике и дома, включая портативные модели.',
    items: [
      { slug: 'longfian-jay-3aw', name: 'Концентратор кислорода Longfian JAY-3AW', photo: true, lead: 'Концентратор кислорода Longfian для кислородной терапии.' },
      { slug: 'longfian-jay-5bw', name: 'Концентратор кислорода Longfian JAY-5BW', photo: true, lead: 'Концентратор кислорода Longfian для кислородной терапии.' },
      { slug: 'longfian-jay-10', name: 'Концентратор кислорода Longfian JAY-10', photo: false, lead: 'Концентратор кислорода Longfian для кислородной терапии.' },
      { slug: 'longfian-jay-1000p', name: 'Портативный концентратор кислорода Longfian JAY-1000P', photo: true, lead: 'Портативный концентратор кислорода Longfian.' },
      { slug: 'owgels', name: 'Концентратор кислорода Owgels', photo: true, lead: 'Концентратор кислорода Owgels для кислородной терапии.' },
      { slug: 'dedakj', name: 'Портативный концентратор кислорода Dedakj', photo: false, lead: 'Портативный концентратор кислорода Dedakj.' },
    ],
  },
  {
    id: 'pribory', slug: 'meditsinskie-pribory', name: 'Медицинские приборы', icon: 'pulse', group: 'equip',
    lead: 'Приборы для диагностики и процедур: пульсоксиметры, отоскопы, аспираторы, фототерапия.',
    items: [
      { slug: 'pulsoksimetr-a2', name: 'Пульсоксиметр A2', photo: false, lead: 'Пульсоксиметр на палец: показывает насыщение крови кислородом и пульс.' },
      { slug: 'otoskop', name: 'Карманный отоскоп', photo: true, lead: 'Карманный отоскоп для осмотра уха.' },
      { slug: 'khirurgicheskiy-otsasyvatel', name: 'Хирургический отсасыватель', photo: true, lead: 'Медицинский аспиратор для удаления жидкостей при хирургических и других процедурах.' },
      { slug: 'kernel-4006', name: 'Аппарат фототерапии Kernel 4006', photo: false, lead: 'Аппарат ультрафиолетовой фототерапии Kernel.' },
    ],
  },
  {
    id: 'stomatologiya', slug: 'stomatologicheskoe-oborudovanie', name: 'Стоматологическое оборудование', icon: 'tooth', group: 'equip',
    lead: 'Оборудование и расходные материалы для стоматологических кабинетов и клиник.',
    items: [
      { slug: 'radioviziograf-xpectvision', name: 'Радиовизиограф Xpectvision XVS2121 с позиционером', photo: true, lead: 'Цифровой датчик Xpectvision XV, размер 1.5, в комплекте с позиционером.' },
      { slug: 'endomotor-y-smart', name: 'Беспроводной эндомотор Y-SMART с апекслокатором', photo: true, lead: 'Беспроводной эндомотор Y-SMART и апекслокатор Color LED для эндодонтического лечения.' },
      { slug: 'endomotor', name: 'Эндомотор', photo: true, lead: 'Эндомотор для механической обработки корневых каналов.' },
      { slug: 'poroshkostruynyy-apparat', name: 'Порошкоструйный аппарат', photo: true, lead: 'Аппарат для профессиональной чистки зубов порошком.' },
      { slug: 'nozh-dlya-guttaperchi', name: 'Нож для обрезания гуттаперчи', photo: false, lead: 'Инструмент для обрезания гуттаперчевых штифтов.' },
      { slug: 'slyunootsos', name: 'Слюноотсос одноразовый', photo: true, lead: 'Одноразовые стоматологические слюноотсосы.' },
      { slug: 'kapa-stomatologicheskaya', name: 'Капа стоматологическая', photo: false, lead: 'Стоматологическая капа.' },
    ],
  },
  {
    id: 'kosmetologiya', slug: 'kosmetologicheskoe-oborudovanie', name: 'Косметологическое оборудование', icon: 'sparkle', group: 'equip',
    lead: 'Аппараты для косметологических кабинетов и салонов.',
    items: [
      { slug: 'gidropiling', name: 'Аппарат для гидропилинга 7 в 1', photo: true, lead: 'Многофункциональный аппарат для гидропилинга и ухода за кожей лица.' },
      { slug: 'termovakuumnyy-massazh', name: 'Аппарат термо-вакуумного массажа 2 в 1', photo: true, lead: 'Аппарат для термо-вакуумного массажа тела.' },
      { slug: 'lazernaya-epilyatsiya', name: 'Аппарат лазерной эпиляции', photo: true, lead: 'Аппарат для лазерной эпиляции.' },
    ],
  },
];

export const GROUPS = [
  { id: 'made', name: 'Собственное производство' },
  { id: 'rehab', name: 'Реабилитация и уход' },
  { id: 'equip', name: 'Медицинское оборудование' },
];

// Линейные иконки разделов (viewBox 0 0 48 48)
export const ICONS = {
  bed: '<path d="M5 34V14M5 26h38v8M43 26v-4a4 4 0 0 0-4-4H20v8"/><circle cx="12.5" cy="21.5" r="3.5"/><path d="M5 34h38"/>',
  wheel: '<circle cx="24" cy="26" r="13"/><circle cx="24" cy="26" r="4"/><path d="M24 13V6M20 6h8"/>',
  couch: '<path d="M6 30h36M8 30v8M40 30v8M6 30v-6h30a6 6 0 0 1 6 6M10 24v-4h8v4"/>',
  tablecart: '<path d="M10 16h28M10 28h28M12 16v20M36 16v20"/><circle cx="12" cy="39" r="2"/><circle cx="36" cy="39" r="2"/>',
  cabinet: '<rect x="12" y="8" width="24" height="32" rx="2"/><path d="M12 20h24M12 30h24M22 14h4M22 25h4M22 35h4"/>',
  screen: '<path d="M8 10h10v26H8zM19 10h10v26H19zM30 10h10v26H30zM10 36v4M38 36v4"/>',
  trolley: '<path d="M10 12h28v18H10zM10 21h28"/><circle cx="14" cy="36" r="3"/><circle cx="34" cy="36" r="3"/><path d="M38 12l4-4"/>',
  wardrobe: '<rect x="10" y="6" width="28" height="36" rx="2"/><path d="M24 6v36M20 22v4M28 22v4"/>',
  stretcher: '<path d="M6 22h36M10 22l-2 12M38 22l2 12M6 22l-3-3M42 22l3-3"/><circle cx="8" cy="36" r="2"/><circle cx="40" cy="36" r="2"/>',
  crib: '<path d="M8 14v24M40 14v24M8 22h32M8 34h32M14 22v12M20 22v12M26 22v12M32 22v12"/>',
  wheelchair: '<circle cx="21" cy="33" r="9"/><path d="M16 9v13h14l5 12h5M16 16h12"/><circle cx="16" cy="6.5" r="0.5"/>',
  walker: '<path d="M14 10h20M14 10l-4 30M34 10l4 30M12 24h24M14 10v-3M34 10v-3"/>',
  lift: '<path d="M10 40V8h20M30 8v8M24 16h12M24 16v10a6 6 0 0 0 12 0V16"/><path d="M6 40h12M26 40h4"/><circle cx="28" cy="40" r="2"/><circle cx="12" cy="40" r="2"/>',
  care: '<path d="M14 22h20v6a10 10 0 0 1-20 0zM12 22h24M18 38l-2 4M30 38l2 4M16 22V12a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10"/>',
  oxygen: '<rect x="14" y="10" width="20" height="30" rx="4"/><path d="M19 10V6h10v4M19 20h10M19 26h10"/><circle cx="24" cy="33" r="2.5"/>',
  pulse: '<path d="M4 26h9l4-10 6 20 5-14 3 4h13"/>',
  tooth: '<path d="M24 12c-3-3-9-4-12-1-3 3-2 9 0 13 1 3 1 8 2 12s4 5 5 1 1-9 5-9 4 5 5 9 4 3 5-1 1-9 2-12c2-4 3-10 0-13-3-3-9-2-12 1z"/>',
  sparkle: '<path d="M24 6l3.5 10.5L38 20l-10.5 3.5L24 34l-3.5-10.5L10 20l10.5-3.5zM38 32l1.5 4.5L44 38l-4.5 1.5L38 44l-1.5-4.5L32 38l4.5-1.5z"/>',
  docs: '<path d="M14 6h14l8 8v28H14z"/><path d="M28 6v8h8M19 24h12M19 30h12M19 36h8"/>',
};
export const icon = (k, s = 30) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ICONS.docs}</svg>`;
