# kazmedical.kz — демо-сайт

Демонстрационная версия сайта Kaz Medical: структура, каталог, страницы моделей, 3D-конструктор кровати, раздел для госзакупок.

## Публикация на Cloudflare Pages

- Команда сборки: не нужна (оставить пустой).
- Папка публикации (Build output directory): `site`.

## Как обновить

```
npm install
node photos.mjs         # фото из архива клиента в 5 размерах (--force — перенарезать всё); нужен ../55555.zip
node build.mjs          # страницы в site/
node tools/render.mjs   # рендеры моделей для карточек (после изменений конструктора)
node tools/serve.mjs    # локальный просмотр на http://127.0.0.1:8080
node tools/shot.mjs / shot.png 1280x1.5   # скриншот: ширина и масштаб экрана
```

Тексты моделей — `src/models.js`, страницы — `build.mjs`, стили — `src/base.css` и `src/site.css`, поведение — `src/app.js`, 3D-конструктор — `src/configurator.js`.
