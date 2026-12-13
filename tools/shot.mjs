// Скриншоты страниц сайта через headless Edge.
//   node tools/shot.mjs <путь> <файл.png> [desktop|tablet|phone|1280|1280x1.5] [full] [js-перед-снимком]   (NO3D=1 — без 3D-сцены, для длинных страниц)
import path from 'node:path';
import { writeFileSync } from 'node:fs';
import { withPage } from '../../../../kp/pdf.mjs';
import { serve } from './serve.mjs';

const [, , route = '/', out = 'shot.png', device = 'desktop', full = '', js = ''] = process.argv;
const DEVICES = { phone: { width: 390, height: 844, scale: 2, mobile: true }, tablet: { width: 820, height: 1180, scale: 1, mobile: false }, desktop: { width: 1440, height: 900, scale: 1, mobile: false } };
const cw = device.match(/^(\d+)(?:x([\d.]+))?$/); // своя ширина: 1280 или 1280x1.5 (с масштабом экрана)
const dev = cw ? { width: +cw[1], height: +(process.env.H || 900), scale: +(cw[2] || 1), mobile: false } : DEVICES[device] || DEVICES.desktop;
const { server, url } = await serve(path.resolve('site'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  await withPage(async (page, cdp, sessionId) => {
    await page('Runtime.enable');
    const metrics = (h) => page('Emulation.setDeviceMetricsOverride', { width: dev.width, height: h, deviceScaleFactor: dev.scale, mobile: dev.mobile });
    await metrics(dev.height);
    await page('Network.enable', {});
    await page('Network.setCacheDisabled', { cacheDisabled: true });
    if (process.env.NO3D) await page('Network.setBlockedURLs', { urls: ['*cfg.js*'] }); // без 3D-сцены длинные страницы снимаются за секунды
    const loaded = cdp.once('Page.loadEventFired', sessionId);
    await page('Page.navigate', { url: url + (route.startsWith('/') ? route : '/' + route) });
    await loaded;
    const ready = () => page('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(document.querySelectorAll("img[loading=lazy]").forEach(i => i.loading = "eager"), Promise.all([document.fonts.ready, ...[...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))]).then(() => document.documentElement.scrollHeight))` });
    const { result } = await ready();
    if (js) {
      const r = await page('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) console.log('JS ERROR', r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    }
    await sleep(1800);
    if (full === 'full') {
      const { result: r2 } = await ready();
      await metrics(Math.max(result.value, r2.value));
      await sleep(1500);
    }
    const errs = await page('Runtime.evaluate', { expression: 'JSON.stringify(window.__errors || [])', returnByValue: true });
    const { data } = await page('Page.captureScreenshot', { format: 'png' });
    writeFileSync(out, Buffer.from(data, 'base64'));
    console.log(out, errs.result.value !== '[]' ? 'ОШИБКИ: ' + errs.result.value : '');
  }, { timeout: 120000 });
} finally {
  server.close();
}
