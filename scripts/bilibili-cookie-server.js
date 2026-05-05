/**
 * B站 Cookie 中转服务器
 * 在浏览器登录B站后，用这个服务推送 cookie 到本地文件。
 *
 * 启动: node bilibili-cookie-server.js
 * 默认端口: 34567
 *
 * 浏览器端（在B站控制台执行）:
 *   fetch('http://localhost:34567/update', {
 *     method: 'POST',
 *     headers: {'Content-Type': 'application/json'},
 *     body: JSON.stringify({cookie: document.cookie})
 *   })
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 34567;
const COOKIE_FILE = path.join(process.env.USERPROFILE || process.env.HOME, '.claude-cookies.json');

const server = http.createServer((req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'POST' && req.url === '/update') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const { cookie } = JSON.parse(body);
        if (!cookie) throw new Error('no cookie');
        const data = JSON.stringify({
          cookie,
          updated: new Date().toISOString(),
          source: 'bilibili-cookie-server'
        });
        fs.writeFileSync(COOKIE_FILE, data, 'utf-8');
        console.log(`[${new Date().toLocaleTimeString()}] Cookie 已更新`);
        res.writeHead(200);
        res.end(JSON.stringify({ ok: true }));
      } catch (e) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: e.message }));
      }
    });
    return;
  }

  if (req.method === 'GET' && req.url === '/status') {
    const exists = fs.existsSync(COOKIE_FILE);
    let info = { running: true, cookieExists: exists };
    if (exists) {
      const stat = fs.statSync(COOKIE_FILE);
      info.lastUpdate = stat.mtime;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(info));
    return;
  }

  res.writeHead(404);
  res.end('not found');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`🍪 B站 Cookie 中转服务运行中: http://127.0.0.1:${PORT}`);
  console.log(`   Cookie 写入: ${COOKIE_FILE}`);
  console.log('');
  console.log('   在 B站 页面按 F12 → 控制台 → 粘贴:');
  console.log(`   fetch('http://127.0.0.1:${PORT}/update', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cookie:document.cookie})})`);
});
