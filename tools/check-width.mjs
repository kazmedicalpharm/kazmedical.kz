// Проверка всех страниц: нет прокрутки вбок, нет ошибок в скриптах, на телефоне и планшете видны номер и WhatsApp.
//   node tools/check-width.mjs [ширины через запятую]   по умолчанию 320,375,768,820,1180,1280,1920
import path from 'node:path';
import { readdirSync } from 'node:fs';
import { withPage } from '../../../../kp/pdf.mjs';
import { serve } from './serve.mjs';

const widths = (process.argv[2] || '320,375,768,820,1180,1280,1920').split(',').map(Number);
const { server, url } = await serve(path.resolve('site'));
const pages = readdirSync('site').filter((f) => f.endsWith('.html')).map((f) => (f === 'index.html' ? '/' : '/' + f.slice(0, -5)));
let bad = 0;
try {
  await withPage(async (page, cdp, sessionId) => {
    await page('Runtime.enable');
    await page('Network.enable', {});
    await page('Network.setCacheDisabled', { cacheDisabled: true });
    await page('Network.setBlockedURLs', { urls: ['*cfg.js*'] });
    for (const w of widths) {
      await page('Emulation.setDeviceMetricsOverride', { width: w, height: 800, deviceScaleFactor: 1, mobile: w < 768 });
      for (const p of pages) {
        const loaded = cdp.once('Page.loadEventFired', sessionId);
        await page('Page.navigate', { url: url + p });
        await loaded;
        const { result } = await page('Runtime.evaluate', { returnByValue: true, expression: `(() => {
          const vis = (s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= 170 && r.right <= ${w} + 1; };
          return { sw: document.documentElement.scrollWidth, err: window.__errors || [], tel: vis('.q-tel') || vis('.contact a'), wa: vis('.q-wa') || vis('.contact [data-soc-link="wa"]') };
        })()` });
        const v = result.value;
        const gone = /http-equiv/.test(p) || p === '/izgotovlenie-pod-zakaz'; // страница-переадресация без шапки
        if (v.sw > w + 1 || v.err.length || (!gone && (!v.tel || !v.wa))) { bad++; console.log(w, p, JSON.stringify(v)); }
      }
      console.log(`${w} px: проверено ${pages.length}`);
    }
  }, { timeout: 900000 });
} finally {
  server.close();
}
console.log(bad ? `ПРОБЛЕМ: ${bad}` : 'всё чисто');
process.exit(bad ? 1 : 0);
