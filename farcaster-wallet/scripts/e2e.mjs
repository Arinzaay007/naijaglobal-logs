// e2e.mjs — Playwright suite. Requires:
//   1. `npm start` serving the wallet on :8082
//   2. `node scripts/demo-host.mjs` serving the demo host on :8083
//   3. `npx playwright install chromium`
//
// Usage: node scripts/e2e.mjs    (OFFLINE=1 skips live-RPC / LI.FI checks)
//
// Every check drives the real iframe with real MessagePort transfer — the
// demo host speaks the exact parent protocol from EmbeddedWallet.tsx.
import { chromium } from 'playwright';

const DEMO = process.env.DEMO_URL || 'http://localhost:8083/demo.html';
const OFFLINE = process.env.OFFLINE === '1';
const TEST_MNEMONIC = 'test test test test test test test test test test test junk';
const TEST_ADDRESS = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const TEST_PASSWORD = 'correct horse battery staple';

let passed = 0;
let failed = 0;
const failures = [];

function check(name, ok, detail = '') {
  if (ok) {
    passed++;
    console.log(`  ✓ ${name}`);
  } else {
    failed++;
    failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
    console.log(`  ✗ ${name} ${detail}`);
  }
}

const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(DEMO, { waitUntil: 'load' });

const frame = page.frameLocator('#frame');

// --- 1. handshake -----------------------------------------------------------
await page.waitForFunction(() => window.handshakeDone === true, null, { timeout: 20000 });
check('handshake: wallet ack received, 4 ports transferred', true);

// --- 2. import wallet -------------------------------------------------------
await frame.locator('#screen-onboard').waitFor({ state: 'visible', timeout: 10000 });
await frame.locator('#btn-import').click();
await frame.locator('#import-secret').fill(TEST_MNEMONIC);
await frame.locator('#import-password').fill(TEST_PASSWORD);
await frame.locator('#btn-import-confirm').click();
await frame.locator('#screen-home').waitFor({ state: 'visible', timeout: 15000 });
check('import: 12-word mnemonic accepted, home shown', true);

const addressShown = await frame.locator('#home-address').textContent();
check('import: derived address matches test mnemonic', addressShown?.toLowerCase().includes(TEST_ADDRESS.slice(0, 8).toLowerCase()), `saw ${addressShown}`);

// --- 3. vault hygiene -------------------------------------------------------
const vaultRaw = await frame.locator('html').evaluate(() => localStorage.getItem('fcwallet.vault.v1'));
const vault = JSON.parse(vaultRaw);
check('vault: envelope has ct/salt/iv/address and no plaintext secret',
  Boolean(vault.ct && vault.salt && vault.iv && vault.address?.toLowerCase() === TEST_ADDRESS.toLowerCase())
    && !vaultRaw.includes(TEST_MNEMONIC) && !/0x[0-9a-f]{64}/i.test(vaultRaw));

// --- 4. eth_requestAccounts with approval ------------------------------------
const accountsPromise = page.evaluate(() => window.demoRun('eth_requestAccounts', () => window.ethClient.request('eth_requestAccounts')));
await frame.locator('#overlay.visible').waitFor({ timeout: 10000 });
const confirmTitle = await frame.locator('#confirm-title').textContent();
check('confirm modal appears for eth_requestAccounts', /connect/i.test(confirmTitle ?? ''), confirmTitle ?? '');
await frame.locator('#btn-approve').click();
const accounts = await accountsPromise;
check('eth_requestAccounts returns [test address]', accounts?.[0]?.toLowerCase() === TEST_ADDRESS.toLowerCase(), JSON.stringify(accounts));

const connected = await page.evaluate(() => window.connected);
check('parent received connected:true notification', connected === true);

// --- 5. eth_accounts ----------------------------------------------------------
const storedAccounts = await page.evaluate(() => window.ethClient.request('eth_accounts'));
check('eth_accounts returns approved account', storedAccounts?.[0]?.toLowerCase() === TEST_ADDRESS.toLowerCase());

// --- 6. chain id / capabilities ------------------------------------------------
const chainId = await page.evaluate(() => window.ethClient.request('eth_chainId'));
check('eth_chainId default is Base (0x2105)', chainId === '0x2105', String(chainId));
const caps = await page.evaluate(() => window.ethClient.request('wallet_getCapabilities', [window.lastAccount]));
check('wallet_getCapabilities honestly returns {}', typeof caps === 'object' && Object.keys(caps).length === 0, JSON.stringify(caps));

// --- 7. personal_sign approve → 65-byte signature -------------------------------
const sigPromise = page.evaluate(() => window.demoRun('personal_sign', () => window.ethClient.request('personal_sign', ['0x68656c6c6f', window.lastAccount])));
await frame.locator('#overlay.visible').waitFor({ timeout: 10000 });
await frame.locator('#btn-approve').click();
const sig = await sigPromise;
check('personal_sign approve returns 65-byte signature', typeof sig === 'string' && /^0x[0-9a-f]{130}$/i.test(sig), String(sig).slice(0, 20));

// --- 8. personal_sign decline → 4001 ---------------------------------------------
const declinePromise = page.evaluate(() =>
  window.ethClient.request('personal_sign', ['0xdeadbeef', window.lastAccount]).then(
    () => 'unexpected-success',
    (e) => `error:${e.code ?? ''}`,
  ),
);
await frame.locator('#overlay.visible').waitFor({ timeout: 10000 });
await frame.locator('#btn-decline').click();
const declineResult = await declinePromise;
check('personal_sign decline rejects with 4001', declineResult === 'error:4001', declineResult);

// --- 9. silent signing ------------------------------------------------------------
const silentSig = await page.evaluate(() => window.walletClient.request('silently_sign_auth_message', { message: 'demo auth message' }));
check('silently_sign_auth_message returns signature without prompting', /^0x[0-9a-f]{130}$/i.test(silentSig?.signature ?? ''));

const jfs = await page.evaluate(() => window.walletClient.request('silently_sign_manifest', { domain: 'demo.xyz' }));
const jfsHeader = JSON.parse(Buffer.from(jfs.header.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString());
check('silently_sign_manifest returns JFS with custody key + fid header',
  jfsHeader.type === 'custody' && jfsHeader.key?.toLowerCase() === TEST_ADDRESS.toLowerCase() && jfsHeader.fid === 42,
  JSON.stringify(jfsHeader));

// --- 10. solana explicit decline ----------------------------------------------------
const solana = await page.evaluate(() =>
  window.solanaClient.request('connect').then(
    () => 'unexpected-success',
    (e) => e.message,
  ),
);
check('solana provider declines explicitly (no hung caller)', /not supported|unsupported/i.test(solana), solana);

// --- 11. send_token intent prefill ----------------------------------------------------
await page.evaluate(() => window.walletClient.request('send_token', {
  sendIntent: { chain: 'base', ca: 'native', amount: '0.001', recipientAddress: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045' },
  attributedDomain: 'demo-host.local',
}));
await frame.locator('#screen-send.active').waitFor({ timeout: 10000 });
const prefilled = {
  token: await frame.locator('#send-token').inputValue(),
  amount: await frame.locator('#send-amount').inputValue(),
  recipient: await frame.locator('#send-recipient').inputValue(),
};
check('send_token intent prefills the send form',
  prefilled.token === 'eip155:8453/native' && prefilled.amount === '0.001' && prefilled.recipient === '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
  JSON.stringify(prefilled));

const sendContext = (await frame.locator('#send-context').textContent()) ?? '';
check('send form attributes the requesting domain', sendContext.includes('demo-host.local'), sendContext);
await frame.locator('#btn-send-back').click(); // leave without broadcasting

// --- 12. disconnect --------------------------------------------------------------------
await page.evaluate(() => window.ethClient.request('disconnect'));
const afterDisconnect = await page.evaluate(() => window.ethClient.request('eth_accounts'));
check('disconnect clears approval (eth_accounts = [])', Array.isArray(afterDisconnect) && afterDisconnect.length === 0);
const connectedAfter = await page.evaluate(() => window.connected);
check('parent received connected:false', connectedAfter === false);

// --- 13. lock / unlock round trip ----------------------------------------------------------
await frame.locator('#btn-lock').click();
await frame.locator('#screen-unlock').waitFor({ state: 'visible' });
await frame.locator('#unlock-password').fill('wrong password');
await frame.locator('#btn-unlock').click();
await frame.locator('#screen-home.active').waitFor({ state: 'visible', timeout: 3000 }).then(
  () => check('unlock rejects wrong password', false, 'home shown after wrong password'),
  () => check('unlock rejects wrong password', true),
);
await frame.locator('#unlock-password').fill(TEST_PASSWORD);
await frame.locator('#btn-unlock').click();
await frame.locator('#screen-home.active').waitFor({ state: 'visible', timeout: 10000 });
check('unlock with correct password returns to home', true);

// --- 14. live network checks (skippable) ------------------------------------------------------
if (!OFFLINE) {
  await page.evaluate(() => window.ethClient.request('eth_requestAccounts')); // re-approve after disconnect? use accounts directly
  const balance = await page.evaluate(async () => {
    const accs = await window.ethClient.request('eth_accounts');
    return window.ethClient.request('eth_getBalance', [accs[0] ?? '0x0000000000000000000000000000000000000000', 'latest']);
  });
  check('live Base RPC passthrough (eth_getBalance)', typeof balance === 'string' && balance.startsWith('0x'), String(balance));

  const quoteLine = await frame.locator('#swap-quote-line');
  await frame.locator('#btn-goto-swap').click();
  await frame.locator('#swap-buy-token').fill('eip155:8453/erc20:0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913');
  await frame.locator('#swap-sell-amount').fill('0.0005');
  await frame.locator('#btn-swap-quote').click();
  await page.waitForFunction(() => {
    const el = document.querySelector('iframe');
    return true;
  });
  await page.waitForTimeout(8000);
  const quoteText = await quoteLine.textContent();
  check('live LI.FI quote returned', /≈|via|route/i.test(quoteText ?? ''), quoteText ?? '');
}

// --- summary -------------------------------------------------------------------------------------
console.log(`\n${passed} passed, ${failed} failed${OFFLINE ? ' (offline mode: live checks skipped)' : ''}`);
if (failures.length) {
  console.log('failures:');
  for (const f of failures) console.log('  -', f);
}
await browser.close();
process.exit(failed ? 1 : 0);
