// Снимок 3D-конструктора на студийном фоне — сравнить «до/после» при правках сцены.
//   node tools/cfg-shot.mjs shots/cfg.png [модель] [опции через запятую | all] [угол: front|side|top|back] [room|studio]
import path from 'node:path';
import { writeFileSync, rmSync } from 'node:fs';
import { withPage } from '../../../../kp/pdf.mjs';
import { serve } from './serve.mjs';

const [out = 'shots/cfg.png', model = 'comfort', optArg = 'all', view = 'front', bg = 'room'] = process.argv.slice(2);
const CAM = { front: [34, 20, 31], side: [6, 14, 46], top: [24, 40, 22], back: [-30, 22, -32] };
const tmp = path.resolve('site/_cfgshot.html');
writeFileSync(tmp, `<!doctype html><meta charset="utf-8"><style>html,body{margin:0}#c{width:1200px;height:800px;background:radial-gradient(120% 95% at 50% 28%,#F6F8F9 0%,#E7ECEF 55%,#D9E1E6 100%)}</style><div id="c"></div><script type="module" src="/assets/cfg.js"></script>`);
const { server, url } = await serve(path.resolve('site'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  await withPage(async (page, cdp, sessionId) => {
    await page('Emulation.setDeviceMetricsOverride', { width: 1200, height: 800, deviceScaleFactor: 1.5, mobile: false });
    await page('Network.enable', {});
    await page('Network.setCacheDisabled', { cacheDisabled: true });
    const loaded = cdp.once('Page.loadEventFired', sessionId);
    await page('Page.navigate', { url: `${url}/_cfgshot.html` });
    await loaded;
    await sleep(800);
    const r = await page('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `new Promise((res) => {
      const { createConfigurator, MODELS } = window.KMConfigurator;
      const c = createConfigurator(document.getElementById('c'), { model: ${JSON.stringify(model)}, room: ${bg === 'room'} });
      { const t = c.controls.target, d = c.controls.object.position.distanceTo(t), v = ${JSON.stringify(CAM[view] || CAM.front)}; c.controls.object.position.set(...v).sub(t).setLength(d).add(t); }
      const m = MODELS.find((x) => x.id === ${JSON.stringify(model)});
      const opts = ${JSON.stringify(optArg)} === 'all' ? m.options : ${JSON.stringify(optArg)}.split(',').filter(Boolean);
      opts.forEach((k) => c.set(k, true));
      setTimeout(() => res(true), 3500);
    })` });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'ошибка сцены');
    const shot = await page('Page.captureScreenshot', { format: 'png' });
    writeFileSync(out, Buffer.from(shot.data, 'base64'));
    console.log(out);
  }, { timeout: 60000 });
} finally {
  server.close();
  rmSync(tmp, { force: true });
}
