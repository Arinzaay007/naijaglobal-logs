/**
 * node-tests.ts — Node-runnable correctness suite (no browser needed).
 * Bundled to ESM by scripts/test-node.mjs, then executed.
 *
 * Covers the parts that must be byte-exact: vault crypto, RPC framing over
 * real MessagePorts (worker_threads), CAIP-19 parsing, and JFS sign/verify.
 */
import { MessageChannel } from 'node:worker_threads';
import assert from 'node:assert/strict';

// ---- localStorage stub before importing keystore ---------------------------
const store = new Map<string, string>();
(globalThis as Record<string, unknown>).localStorage = {
  getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
  setItem: (k: string, v: string) => void store.set(k, String(v)),
  removeItem: (k: string) => void store.delete(k),
  key: (i: number) => [...store.keys()][i] ?? null,
  get length() {
    return store.size;
  },
};

const ks = await import('../src/keystore.ts');
const { ChannelClient, ChannelServer, RpcError, RpcErrors } = await import('../src/rpc.ts');
const { parseCaip19, toCaip19, apiChainToId } = await import('../src/chains.ts');
const { signManifest } = await import('../src/jfs.ts');
const { verifyMessage } = await import('viem');

let passed = 0;
const failures: string[] = [];
async function test(name: string, fn: () => Promise<void> | void) {
  try {
    await fn();
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (e) {
    failures.push(`${name}: ${(e as Error).message}`);
    console.log(`  ✗ ${name}\n    ${(e as Error).message}`);
  }
}

const MNEMONIC = 'test test test test test test test test test test test junk';
const ADDRESS = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const PASSWORD = 'correct horse battery staple';

console.log('\nkeystore');
await test('create vault from mnemonic derives the known address', async () => {
  ks.destroyVault();
  const address = await ks.createVault(MNEMONIC, 'mnemonic', PASSWORD);
  assert.equal(address.toLowerCase(), ADDRESS.toLowerCase());
});

await test('localStorage holds ciphertext only — no mnemonic, no 64-hex key', () => {
  const raw = [...store.values()].join('\n');
  assert.ok(!raw.includes(MNEMONIC), 'mnemonic leaked into storage');
  assert.ok(!/0x[0-9a-fA-F]{64}/.test(raw), 'private key leaked into storage');
  assert.equal(ks.storageHasPlaintextSecret(), false);
});

await test('wrong password rejected; right password recovers address', async () => {
  ks.lock();
  await assert.rejects(() => ks.unlock('nope'), /wrong password/i);
  assert.equal(ks.isUnlocked(), false);
  const address = await ks.unlock(PASSWORD);
  assert.equal(address.toLowerCase(), ADDRESS.toLowerCase());
  assert.ok(ks.isUnlocked());
});

await test('raw key import works and roundtrips', async () => {
  ks.destroyVault();
  const raw = `0x${'11'.repeat(32)}` as const;
  const address = await ks.createVault(raw, 'rawkey', PASSWORD);
  ks.lock();
  await ks.unlock(PASSWORD);
  assert.equal(ks.exportRawPrivateKey(), raw);
  assert.ok(address.startsWith('0x'));
});

console.log('\nrpc framing (real MessageChannel ports)');
await test('parent/wallet channel pair round-trips request + response', async () => {
  const { port1, port2 } = new MessageChannel();
  // parent side: server 'warpcast', client 'walletProvider' — exactly like EmbeddedWallet.tsx
  new ChannelServer('warpcast', port1 as never, async (req) => {
    if (req.method === 'open_wallet') return undefined;
    throw new RpcError(RpcErrors.methodNotFound, `unknown ${req.method}`);
  });
  const parentClient = new ChannelClient('walletProvider', port1 as never);
  // wallet side: client 'warpcast', server 'walletProvider'
  const walletClient = new ChannelClient('warpcast', port2 as never);
  new ChannelServer('walletProvider', port2 as never, async (req) => {
    if (req.method === 'send_token') return { accepted: (req.params as { amount: string }).amount };
    throw new RpcError(RpcErrors.methodNotFound, `unknown ${req.method}`);
  });
  (port1 as never as { start(): void }).start();
  (port2 as never as { start(): void }).start();

  const r1 = await parentClient.request('send_token', { amount: '0.001' });
  assert.deepEqual(r1, { accepted: '0.001' });
  const r2 = await walletClient.request('open_wallet');
  assert.equal(r2, null);
  await assert.rejects(() => parentClient.request('nope'), /unknown nope/);
  await assert.rejects(() => walletClient.request('nope'), /unknown nope/);
});

await test('interleaved channels on one port do not crosstalk', async () => {
  const { port1, port2 } = new MessageChannel();
  new ChannelServer('a', port1 as never, async () => 'from-a');
  new ChannelServer('b', port1 as never, async () => 'from-b');
  const clientA = new ChannelClient('a', port2 as never);
  const clientB = new ChannelClient('b', port2 as never);
  (port1 as never as { start(): void }).start();
  (port2 as never as { start(): void }).start();
  const [ra, rb] = await Promise.all([clientA.request('x'), clientB.request('x')]);
  assert.equal(ra, 'from-a');
  assert.equal(rb, 'from-b');
});

await test('error responses preserve code and message', async () => {
  const { port1, port2 } = new MessageChannel();
  new ChannelServer('ethProvider', port1 as never, async () => {
    throw new RpcError(4001, 'User rejected the request.');
  });
  const client = new ChannelClient('ethProvider', port2 as never);
  (port1 as never as { start(): void }).start();
  (port2 as never as { start(): void }).start();
  try {
    await client.request('personal_sign', ['0x00']);
    assert.fail('should have thrown');
  } catch (e) {
    assert.equal((e as RpcError).code, 4001);
    assert.match((e as Error).message, /rejected/);
  }
});

console.log('\nchains');
await test('CAIP-19 parsing round-trips', () => {
  const native = parseCaip19('eip155:8453/native');
  assert.equal(native.chainId, 8453);
  assert.ok(native.isNative);
  const token = parseCaip19('eip155:8453/erc20:0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913');
  assert.equal(token.isNative, false);
  assert.equal(token.address, '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913');
  assert.equal(toCaip19(8453, token.address), `eip155:8453/erc20:${token.address}`);
  assert.equal(apiChainToId('base'), 8453);
  assert.throws(() => parseCaip19('solana:mainnet/native'));
});

console.log('\njfs (silently_sign_manifest)');
await test('JFS signature verifies against the custody address', async () => {
  ks.destroyVault();
  await ks.createVault(MNEMONIC, 'mnemonic', PASSWORD);
  const jfs = await signManifest('demo.xyz', 42);
  const header = JSON.parse(Buffer.from(jfs.header.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString());
  assert.equal(header.type, 'custody');
  assert.equal(header.fid, 42);
  assert.equal(header.key.toLowerCase(), ADDRESS.toLowerCase());
  const sigHex = ('0x' + Buffer.from(jfs.signature.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('hex')) as `0x${string}`;
  assert.equal(sigHex.length, 2 + 130, '65-byte signature');
  const ok = await verifyMessage({
    address: ADDRESS,
    message: `${jfs.header}.${jfs.payload}`,
    signature: sigHex,
  });
  assert.ok(ok, `signature should verify against ${ADDRESS}`);
});

console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) process.exit(1);
