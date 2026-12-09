// Рендеры моделей из 3D-конструктора для карточек каталога (у Active и Elite пока нет фото).
//   node tools/render.mjs
import path from 'node:path';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import sharp from 'sharp';
import { withPage } from '../../../../kp/pdf.mjs';
import { serve } from './serve.mjs';

const PRESETS = { light: [], basic: ['rails'], comfort: ['rails'], active: ['rails', 'iv'], elite: [] };
const tmp = path.resolve('site/_render.html');
writeFileSync(tmp, `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:transparent}#c{width:1200px;height:900px}</style><div id="c"></div><script type="module" src="/assets/cfg.js"></script>`);
mkdirSync('site/assets/img/r', { recursive: true });
const { server, url } = await serve(path.resolve('site'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  const only = process.argv.slice(2); // можно перечислить модели: node tools/render.mjs elite
  for (const [model, opts] of Object.entries(PRESETS).filter(([k]) => !only.length || only.includes(k))) {
    await withPage(async (page, cdp, sessionId) => {
      await page('Emulation.setDeviceMetricsOverride', { width: 1200, height: 900, deviceScaleFactor: 2, mobile: false });
      await page('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
      await page('Network.enable', {});
      await page('Network.setCacheDisabled', { cacheDisabled: true });
      const loaded = cdp.once('Page.loadEventFired', sessionId);
      await page('Page.navigate', { url: `${url}/_render.html` });
      await loaded;
      await sleep(800);
      const r = await page('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `new Promise((res) => {
        const c = window.KMConfigurator.createConfigurator(document.getElementById('c'), { model: ${JSON.stringify(model)} });
        c.controls.object.position.set(34, 20, 31);
        ${JSON.stringify(opts)}.forEach((k) => c.set(k, true));
        setTimeout(() => res(c.snapshot()), 5000);
      })` });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'render error');
      const png = Buffer.from(r.result.value.split(',')[1], 'base64');
      await sharp(png).trim({ threshold: 2 }).extend({ top: 80, bottom: 80, left: 120, right: 120, background: { r: 0, g: 0, b: 0, alpha: 0 } }).resize({ width: 1400 }).webp({ quality: 88, alphaQuality: 92, smartSubsample: true }).toFile(`site/assets/img/r/${model}.webp`);
      console.log('render', model);
    }, { timeout: 180000 });
  }
} finally {
  server.close();
  rmSync(tmp, { force: true });
}
