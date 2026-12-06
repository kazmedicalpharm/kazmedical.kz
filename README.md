# kazmedical.kz — демо-сайт

Демонстрационная версия сайта Kaz Medical: структура, каталог, страницы моделей, 3D-конструктор кровати, раздел для госзакупок.

## Публикация на Cloudflare Pages

- Команда сборки: не нужна (оставить пустой).
- Папка публикации (Build output directory): `site`.

## Как обновить

```
npm install
node build.mjs          # страницы в site/
node tools/render.mjs   # рендеры моделей для карточек (после изменений конструктора)
node tools/serve.mjs    # локальный просмотр на http://127.0.0.1:8080
```

Тексты моделей — `src/models.js`, страницы — `build.mjs`, стили — `src/base.css` и `src/site.css`, поведение — `src/app.js`, 3D-конструктор — `src/configurator.js`.
