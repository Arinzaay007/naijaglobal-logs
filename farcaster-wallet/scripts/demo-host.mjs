// Demo host: serves demo.html on :8083, embedding the wallet from :8082.
// Mirrors the parent side of apps/farcaster-web/src/components/EmbeddedWallet.tsx.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.DEMO_PORT || 8083);
const WALLET_ORIGIN = process.env.WALLET_ORIGIN || 'http://localhost:8082';
const root = fileURLToPath(new URL('.', import.meta.url));

// Self-check on startup so Windows/path problems are loud, not silent 404s.
const demoPath = join(root, 'demo.html');
if (!existsSync(demoPath)) {
  console.error('[demo] ERROR: could not find demo.html');
  console.error(`[demo] looked at: ${demoPath}`);
  console.error('[demo] make sure demo-host.mjs is inside the scripts/ folder, next to demo.html');
  process.exit(1);
}

const server = createServer(async (req, res) => {
  const path = (req.url || '/').split('?')[0];
  const file = path === '/' || path === '/demo.html' ? 'demo.html' : path.replace(/^\//, '');
  const resolved = join(root, file);
  try {
    let body = await readFile(resolved);
    if (file.endsWith('.html')) {
      body = Buffer.from(body.toString().replaceAll('http://localhost:8082', WALLET_ORIGIN));
    }
    res.writeHead(200, { 'content-type': file.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/plain' });
    res.end(body);
  } catch (e) {
    console.error(`[demo] 404 for ${req.url} (tried ${resolved})`);
    console.error(`       reason: ${(e && e.message) || e}`);
    res.writeHead(404);
    res.end('not found');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[demo] host on http://localhost:${PORT} (embeds wallet from ${WALLET_ORIGIN})`);
  console.log(`[demo] serving files from: ${root}`);
});
