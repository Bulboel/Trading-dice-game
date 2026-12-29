// Petit serveur local pour essayer le monde 2D : node scripts/monde2d/serveur.cjs  (puis http://localhost:8765/)
const http = require('http'), fs = require('fs'), path = require('path'), { exec } = require('child_process');
const racine = path.resolve(__dirname, '..', '..'), port = 8765;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/monde2d.html';
  const f = path.join(racine, u); if (!f.startsWith(racine)) { r.writeHead(403); return r.end() }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end('introuvable') } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d) });
}).listen(port, () => { const url = `http://localhost:${port}/`; console.log('Monde 2D prêt : ' + url + '  (Ctrl+C pour arrêter)'); if (process.argv.includes('--ouvrir')) exec(`start "" "${url}"`) });
