// Demo host: serves demo.html on :8083, embedding the wallet from :8082.
// This mirrors the parent side of apps/farcaster-web/src/components/EmbeddedWallet.tsx:
// listens for the { fcinit:'v1', id } ack, transfers 4 MessagePorts in order
// [init, wallet, ethProvider, solanaProvider], serves 'warpcast' + 'init'
// channels, and calls 'walletProvider' + 'ethProvider' as a client.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.DEMO_PORT || 8083);
const WALLET_ORIGIN = process.env.WALLET_ORIGIN || 'http://localhost:8082';
const root = fileURLToPath(new URL('.', import.meta.url));

const server = createServer(async (req, res) => {
  const path = (req.url || '/').split('?')[0];
  const file = path === '/' || path === '/demo.html' ? 'demo.html' : path.replace(/^\//, '');
  try {
    let body = await readFile(join(root, file));
    if (file.endsWith('.html')) {
      // Allow overriding the wallet origin for local dev setups.
      body = Buffer.from(body.toString().replaceAll('http://localhost:8082', WALLET_ORIGIN));
    }
    res.writeHead(200, { 'content-type': file.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/plain' });
    res.end(body);
  } catch {
    res.writeHead(404); res.end('not found');
  }
});

server.listen(PORT, '0.0.0.0', () => console.log(`[demo] host on http://localhost:${PORT} (embeds wallet from ${WALLET_ORIGIN})`));
