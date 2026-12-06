// Локальный сервер для проверки сайта: красивые адреса как на Cloudflare Pages (/o-kompanii → o-kompanii.html)
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon', '.pdf': 'application/pdf',
};

export function serve(root, port = 0) {
  const server = http.createServer(async (req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const tries = [p, `${p}.html`];
    for (const t of tries) {
      const file = path.join(root, t);
      try {
        if ((await stat(file)).isFile()) {
          res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
          res.end(await readFile(file));
          return;
        }
      } catch { /* следующий вариант */ }
    }
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    try { res.end(await readFile(path.join(root, '404.html'))); } catch { res.end('404'); }
  });
  return new Promise((resolve) => server.listen(port, () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` })));
}

if (process.argv[1] && process.argv[1].endsWith('serve.mjs')) {
  const { url } = await serve(path.resolve('site'), +(process.argv[2] || 8080));
  console.log('Сайт:', url);
}
