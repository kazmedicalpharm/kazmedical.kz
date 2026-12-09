# kazmedical.kz — демо-сайт

Сайт Kaz Medical: каталог «всё для реабилитации и ухода» (11 разделов, у каждого раздела и товара своя страница), страницы моделей кроватей, 3D-конструктор, раздел для госзакупок.

## Публикация на Cloudflare Pages

- Команда сборки: не нужна (оставить пустой).
- Папка публикации (Build output directory): `site`.

## Как обновить

```
npm install
node photos.mjs         # фото из архива клиента в 5 размерах (--force — перенарезать всё); нужен ../55555.zip
node tools/supply-photos.mjs  # фото поставляемых товаров (src/img/x) и картинка первого экрана
node build.mjs          # страницы в site/
node tools/render.mjs   # рендеры моделей для карточек (после изменений конструктора; ~1 мин на модель)
node tools/cfg-shot.mjs shots/cfg.png comfort all   # снимок 3D-сцены: модель, опции, ракурс front|side|top|back, фон room|studio
node tools/serve.mjs    # локальный просмотр на http://127.0.0.1:8080
node tools/shot.mjs / shot.png 1280x1.5   # скриншот: ширина и масштаб экрана
```

Тексты моделей — `src/models.js`, разделы, мебель и поставляемые товары — `src/catalog.js` (список клиента: `../materials-2026-12`), страницы — `build.mjs`, стили — `src/base.css` и `src/site.css`, поведение — `src/app.js`, 3D-конструктор — `src/configurator.js`.
