// Serveur local de test : sert dist/ et les fonctions api/ comme sur Vercel.
// Les commentaires sont stockés dans un fichier JSON local (FEEDBACK_LOCAL_FILE, par défaut .local/commentaires.json).
// Usage : npm run build && node scripts/serveur-local.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handlePublic, handleAdmin } from '../lib/feedback.mjs';

const racine = fileURLToPath(new URL('..', import.meta.url));
const dist = join(racine, 'dist');
process.env.FEEDBACK_LOCAL_FILE ??= join(racine, '.local', 'commentaires.json');
process.env.ADMIN_TOKEN ??= 'moderation-locale';
const port = Number(process.argv[2] ?? 4321);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.pf_meta': 'application/octet-stream' };

const lireCorps = (req) => new Promise((ok) => { let d = ''; req.on('data', (c) => (d += c)); req.on('end', () => { try { ok(d ? JSON.parse(d) : undefined); } catch { ok(undefined); } }); });

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  if (url.pathname === '/api/feedback' || url.pathname === '/api/feedback-admin') {
    const body = await lireCorps(req);
    const r = url.pathname === '/api/feedback'
      ? await handlePublic({ method: req.method, body, ip: req.socket.remoteAddress })
      : await handleAdmin({ method: req.method, body, auth: req.headers.authorization });
    res.writeHead(r.status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify(r.json));
  }
  let chemin = normalize(join(dist, decodeURIComponent(url.pathname)));
  if (!chemin.startsWith(dist)) { res.writeHead(403); return res.end(); }
  try { if ((await stat(chemin)).isDirectory()) chemin = join(chemin, 'index.html'); } catch {}
  try {
    const contenu = await readFile(chemin);
    res.writeHead(200, { 'Content-Type': types[extname(chemin)] ?? 'application/octet-stream' });
    res.end(contenu);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(await readFile(join(dist, '404.html')).catch(() => 'Introuvable'));
  }
}).listen(port, () => console.log(`Quantopia en local : http://localhost:${port}/ (commentaires dans ${process.env.FEEDBACK_LOCAL_FILE})`));
