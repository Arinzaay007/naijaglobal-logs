/**
 * app.ts — farcaster-wallet UI + application wiring.
 *
 * Vanilla TypeScript, no framework, no CDN: an origin that holds keys should
 * not let third parties change what signs transactions. See build.mjs CSP.
 */
import { formatEther, formatUnits, createPublicClient, createWalletClient, http, erc20Abi, parseUnits, isAddress } from 'viem';
import { connectBridge, Bridge, WalletProviderHandlers } from './bridge';
import * as ks from './keystore';
import { EthProvider, ConfirmRequest } from './eth';
import {
  DEFAULT_CHAIN,
  chainById,
  rpcUrlFor,
  parseCaip19,
  apiChainToId,
} from './chains';
import { getTokenMeta, getNativePrice, usd, tokenAmount, TokenMeta } from './prices';
import { getQuote, erc20Allowance } from './swaps';
import { signManifest } from './jfs';

// ---------------------------------------------------------------------------
// tiny DOM helpers
// ---------------------------------------------------------------------------
type Child = Node | string | null | undefined;
function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') el.className = v;
    else el.setAttribute(k, v);
  }
  for (const c of children) {
    if (c === null || c === undefined) continue;
    el.append(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return el;
}
const $ = (sel: string) => document.querySelector(sel) as HTMLElement;

function screen(...children: Child[]): HTMLElement {
  return h('div', { class: 'screen' }, ...children);
}

function toast(message: string, kind: 'info' | 'error' = 'info') {
  const container = $('#toasts');
  const t = h('div', { class: `toast toast-${kind}` }, message);
  container.append(t);
  setTimeout(() => t.remove(), 5000);
}

// ---------------------------------------------------------------------------
// app state
// ---------------------------------------------------------------------------
let bridge: Bridge;
let eth: EthProvider;
const isModalSurface = window.location.pathname.startsWith('/MiniAppTransactionModal');

let pendingUnlock: (() => void) | null = null;

function requireUnlocked(): Promise<void> {
  if (ks.isUnlocked()) return Promise.resolve();
  show('unlock');
  return new Promise((resolve) => {
    pendingUnlock = resolve;
  });
}

// ---------------------------------------------------------------------------
// confirmation modal (used by EthProvider)
// ---------------------------------------------------------------------------
let confirmOpen = false;
const confirmQueue: ConfirmRequest[] = [];
const confirmQueueResolvers: Array<(ok: boolean) => void> = [];
let confirmResolve: ((ok: boolean) => void) | null = null;

function requestConfirm(req: ConfirmRequest): Promise<boolean> {
  return new Promise((resolve) => {
    confirmQueue.push(req);
    confirmQueueResolvers.push(resolve);
    pumpConfirmQueue();
  });
}

function pumpConfirmQueue() {
  if (confirmOpen || confirmQueue.length === 0) return;
  confirmOpen = true;
  const req = confirmQueue.shift()!;
  confirmResolve = confirmQueueResolvers.shift()!;

  $('#confirm-title').textContent = req.title;
  $('#confirm-origin').textContent = req.origin ? `Requested by ${req.origin}` : 'Requested by the Farcaster client';
  const rows = $('#confirm-details');
  rows.replaceChildren(
    ...req.details.map(([label, value]) =>
      h('div', { class: 'detail-row' }, h('span', { class: 'detail-label' }, label), h('span', { class: 'detail-value' }, value)),
    ),
  );
  $('#confirm-raw').textContent = JSON.stringify(req.raw, null, 2);
  $('#overlay').classList.add('visible');
  // The parent may need to surface the wallet UI for a confirmation.
  bridge?.openWallet();
}

function settleConfirm(ok: boolean) {
  $('#overlay').classList.remove('visible');
  confirmOpen = false;
  const resolve = confirmResolve;
  confirmResolve = null;
  if (!ok) {
    // Tell the parent the user is done/cancelled so it can close the frame.
    bridge?.closeWallet();
  }
  resolve?.(ok);
  pumpConfirmQueue();
}

// ---------------------------------------------------------------------------
// navigation between screens
// ---------------------------------------------------------------------------
type ScreenName =
  | 'boot'
  | 'onboard'
  | 'onboard-create'
  | 'onboard-import'
  | 'unlock'
  | 'home'
  | 'send'
  | 'receive'
  | 'swap'
  | 'settings';

function show(name: ScreenName) {
  document
    .querySelectorAll('.screen')
    .forEach((el) => el.classList.toggle('active', el.id === `screen-${name}`));
  if (name === 'home') void refreshHome();
}

// ---------------------------------------------------------------------------
// screens
// ---------------------------------------------------------------------------
function buildScreens() {
  const root = $('#app');

  root.append(
    h(
      'div',
      { class: 'screen active', id: 'screen-boot' },
      h('div', { class: 'logo' }, '◈'),
      h('h1', {}, 'Farcaster Wallet'),
      h('p', { class: 'muted' }, 'Connecting to client…'),
    ),
  );

  const onboardEl = screen(
    h('div', { class: 'logo' }, '◈'),
    h('h1', {}, 'Farcaster Wallet'),
    h('p', { class: 'muted' }, 'Community-built embedded wallet for the open-source Farcaster client.'),
    h('button', { class: 'primary', id: 'btn-create' }, 'Create new wallet'),
    h('button', { id: 'btn-import' }, 'Import recovery phrase or key'),
  );
  onboardEl.id = 'screen-onboard';
  root.append(onboardEl);

  root.append(
    h(
      'div',
      { class: 'screen', id: 'screen-onboard-create' },
      h('h2', {}, 'Your recovery phrase'),
      h('p', { class: 'muted' }, 'Write it down. Anyone with these words controls this wallet.'),
      h('div', { class: 'phrase', id: 'phrase-box' }),
      h('label', { class: 'field' }, 'Set a password', h('input', { type: 'password', id: 'create-password', autocomplete: 'new-password' })),
      h('button', { class: 'primary', id: 'btn-create-confirm' }, 'I wrote it down — create wallet'),
      h('button', { id: 'btn-create-back' }, 'Back'),
    ),
  );

  root.append(
    h(
      'div',
      { class: 'screen', id: 'screen-onboard-import' },
      h('h2', {}, 'Import wallet'),
      h('label', { class: 'field' }, 'Recovery phrase (12/24 words) or 0x private key',
        h('textarea', { id: 'import-secret', rows: '4', spellcheck: 'false', autocomplete: 'off' })),
      h('label', { class: 'field' }, 'Set a password', h('input', { type: 'password', id: 'import-password', autocomplete: 'new-password' })),
      h('button', { class: 'primary', id: 'btn-import-confirm' }, 'Import'),
      h('button', { id: 'btn-import-back' }, 'Back'),
    ),
  );

  root.append(
    h(
      'div',
      { class: 'screen', id: 'screen-unlock' },
      h('div', { class: 'logo' }, '◈'),
      h('h2', {}, 'Unlock wallet'),
      h('p', { class: 'muted mono', id: 'unlock-address' }),
      h('label', { class: 'field' }, 'Password', h('input', { type: 'password', id: 'unlock-password', autocomplete: 'current-password' })),
      h('button', { class: 'primary', id: 'btn-unlock' }, 'Unlock'),
      h('button', { class: 'danger-text', id: 'btn-reset' }, 'Forget this wallet'),
    ),
  );

  root.append(
    h(
      'div',
      { class: 'screen', id: 'screen-home' },
      h('div', { class: 'row space-between' },
        h('div', {},
          h('div', { class: 'muted small', id: 'home-address' }),
          h('div', { class: 'big-balance', id: 'home-balance' }, '—'),
          h('div', { class: 'muted small', id: 'home-balance-usd' }),
        ),
        h('button', { id: 'btn-lock', title: 'Lock wallet' }, '🔒'),
      ),
      h('div', { class: 'row gap' },
        h('button', { class: 'primary flex1', id: 'btn-goto-send' }, 'Send'),
        h('button', { class: 'primary flex1', id: 'btn-goto-swap' }, 'Buy / Sell'),
        h('button', { class: 'flex1', id: 'btn-goto-receive' }, 'Receive'),
      ),
      h('h3', {}, 'Tokens'),
      h('div', { id: 'token-list', class: 'token-list' }, h('p', { class: 'muted' }, 'Loading…')),
      h('div', { class: 'row' }, h('button', { id: 'btn-settings' }, 'Settings')),
    ),
  );

  root.append(
    h(
      'div',
      { class: 'screen', id: 'screen-receive' },
      h('h2', {}, 'Receive'),
      h('p', { class: 'muted' }, 'Send assets on any EVM chain to this address:'),
      h('div', { class: 'mono box', id: 'receive-address' }),
      h('button', { class: 'primary', id: 'btn-copy-address' }, 'Copy address'),
      h('button', { id: 'btn-receive-back' }, 'Back'),
    ),
  );

  root.append(
    h(
      'div',
      { class: 'screen', id: 'screen-send' },
      h('h2', {}, 'Send'),
      h('div', { class: 'muted small', id: 'send-context' }),
      h('label', { class: 'field' }, 'Token (CAIP-19, e.g. eip155:8453/native)',
        h('input', { id: 'send-token', placeholder: 'eip155:8453/native', spellcheck: 'false' })),
      h('label', { class: 'field' }, 'Amount (human units)',
        h('input', { id: 'send-amount', inputmode: 'decimal', placeholder: '0.0' })),
      h('label', { class: 'field' }, 'Recipient address',
        h('input', { id: 'send-recipient', placeholder: '0x…', spellcheck: 'false' })),
      h('p', { class: 'muted small', id: 'send-fid-note' }),
      h('button', { class: 'primary', id: 'btn-send-review' }, 'Review'),
      h('button', { id: 'btn-send-back' }, 'Back'),
    ),
  );

  root.append(
    h(
      'div',
      { class: 'screen', id: 'screen-swap' },
      h('h2', {}, 'Buy / Sell'),
      h('div', { class: 'muted small', id: 'swap-context' }),
      h('label', { class: 'field' }, 'Sell (CAIP-19)',
        h('input', { id: 'swap-sell-token', placeholder: 'eip155:8453/native', spellcheck: 'false' })),
      h('label', { class: 'field' }, 'Sell amount (human units)',
        h('input', { id: 'swap-sell-amount', inputmode: 'decimal', placeholder: '0.0' })),
      h('label', { class: 'field' }, 'Buy (CAIP-19)',
        h('input', { id: 'swap-buy-token', placeholder: 'eip155:8453/erc20:0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', spellcheck: 'false' })),
      h('p', { class: 'muted small', id: 'swap-quote-line' }),
      h('button', { class: 'primary', id: 'btn-swap-quote' }, 'Get quote'),
      h('button', { class: 'primary hidden', id: 'btn-swap-execute' }, 'Execute swap'),
      h('button', { id: 'btn-swap-back' }, 'Back'),
    ),
  );

  root.append(
    h(
      'div',
      { class: 'screen', id: 'screen-settings' },
      h('h2', {}, 'Settings'),
      h('p', { class: 'muted small mono', id: 'settings-address' }),
      h('button', { id: 'btn-reveal' }, 'Reveal recovery secret'),
      h('div', { class: 'mono box hidden', id: 'reveal-box' }),
      h('button', { class: 'danger-text', id: 'btn-destroy' }, 'Delete this wallet from this device'),
      h('button', { id: 'btn-settings-back' }, 'Back'),
    ),
  );
}

function wireButtons() {
  $('#btn-create').onclick = () => {
    const phrase = ks.newMnemonic(12);
    const box = $('#phrase-box');
    box.replaceChildren(...phrase.split(' ').map((w, i) => h('span', { class: 'word' }, `${i + 1}. ${w}`)));
    box.dataset.phrase = phrase;
    show('onboard-create');
  };
  $('#btn-create-confirm').onclick = async () => {
    const password = ($('#create-password') as HTMLInputElement).value;
    const phrase = ($('#phrase-box') as HTMLElement).dataset.phrase!;
    if (password.length < 6) return toast('Password must be at least 6 characters', 'error');
    try {
      await ks.createVault(phrase, 'mnemonic', password);
      afterUnlock();
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };
  $('#btn-create-back').onclick = () => show('onboard');

  $('#btn-import').onclick = () => show('onboard-import');
  $('#btn-import-back').onclick = () => show('onboard');
  $('#btn-import-confirm').onclick = async () => {
    const secret = ($('#import-secret') as HTMLTextAreaElement).value.trim();
    const password = ($('#import-password') as HTMLInputElement).value;
    if (password.length < 6) return toast('Password must be at least 6 characters', 'error');
    const kind = /^0x[0-9a-fA-F]{64}$/.test(secret) ? 'rawkey' : 'mnemonic';
    try {
      await ks.createVault(secret, kind, password);
      afterUnlock();
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  $('#btn-unlock').onclick = async () => {
    const password = ($('#unlock-password') as HTMLInputElement).value;
    try {
      await ks.unlock(password);
      ($('#unlock-password') as HTMLInputElement).value = '';
      afterUnlock();
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };
  $('#unlock-password').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') ($('#btn-unlock') as HTMLButtonElement).click();
  });
  $('#btn-reset').onclick = () => {
    if (confirm('Delete this wallet from this device? This cannot be undone without your recovery phrase.')) {
      ks.destroyVault();
      show('onboard');
    }
  };

  $('#btn-lock').onclick = () => {
    ks.lock();
    bridge?.setConnected(false);
    show('unlock');
  };
  $('#btn-goto-send').onclick = () => showSendForm();
  $('#btn-goto-swap').onclick = () => showSwapForm();
  $('#btn-goto-receive').onclick = () => {
    $('#receive-address').textContent = ks.getAccount().address;
    show('receive');
  };
  $('#btn-settings').onclick = () => {
    $('#settings-address').textContent = ks.getAccount().address;
    show('settings');
  };

  $('#btn-copy-address').onclick = async () => {
    await navigator.clipboard.writeText(ks.getAccount().address).catch(() => undefined);
    toast('Address copied');
  };
  $('#btn-receive-back').onclick = () => show('home');

  $('#btn-send-back').onclick = () => show('home');
  $('#btn-send-review').onclick = () => void onSendReview();

  $('#btn-swap-back').onclick = () => show('home');
  $('#btn-swap-quote').onclick = () => void onSwapQuote();
  $('#btn-swap-execute').onclick = () => void onSwapExecute();

  $('#btn-settings-back').onclick = () => show('home');
  $('#btn-reveal').onclick = () => {
    const box = $('#reveal-box');
    if (!confirm('Anyone who sees this can steal your funds. Reveal?')) return;
    box.textContent = ks.getSecretForReveal();
    box.classList.remove('hidden');
  };
  $('#btn-destroy').onclick = () => {
    if (confirm('Delete this wallet from this device? This cannot be undone without your recovery phrase.')) {
      ks.destroyVault();
      location.reload();
    }
  };

  $('#btn-approve').onclick = () => settleConfirm(true);
  $('#btn-decline').onclick = () => settleConfirm(false);
}

function afterUnlock() {
  const cb = pendingUnlock;
  pendingUnlock = null;
  if (cb) cb();
  refreshHome().catch(() => undefined);
  show('home');
}

// ---------------------------------------------------------------------------
// home / balances
// ---------------------------------------------------------------------------
const WATCHLIST: Array<{ chainId: number; address: `0x${string}` }> = [
  { chainId: 8453, address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' }, // Base USDC
  { chainId: 1, address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48' }, // Mainnet USDC
  { chainId: 10, address: '0x0b2c639c533813f4aa9d7837caf62653d097ff85' }, // OP USDC
  { chainId: 42161, address: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831' }, // Arb USDC
];

async function refreshHome() {
  if (!ks.isUnlocked()) return;
  const account = ks.getAccount();
  $('#home-address').textContent = `${account.address.slice(0, 6)}…${account.address.slice(-4)}`;
  const chainId = eth?.currentChainId ?? DEFAULT_CHAIN.id;
  const chain = chainById(chainId)!;

  const client = createPublicClient({ chain, transport: http(rpcUrlFor(chainId)) });
  try {
    const bal = await client.getBalance({ address: account.address });
    $('#home-balance').textContent = `${tokenAmount(bal, 18)} ${chain.nativeCurrency.symbol}`;
    const price = await getNativePrice(chainId, chain.nativeCurrency.symbol);
    $('#home-balance-usd').textContent =
      price.priceUSD !== undefined ? `≈ ${usd(Number(formatEther(bal)) * price.priceUSD)} on ${chain.name}` : `on ${chain.name}`;
  } catch {
    $('#home-balance').textContent = `— ${chain.nativeCurrency.symbol}`;
    $('#home-balance-usd').textContent = 'RPC unavailable';
  }

  const list = $('#token-list');
  list.replaceChildren(h('p', { class: 'muted' }, 'Loading…'));
  const rows: HTMLElement[] = [];
  for (const item of WATCHLIST) {
    try {
      const itemClient = createPublicClient({ chain: chainById(item.chainId)!, transport: http(rpcUrlFor(item.chainId)) });
      const [raw, meta] = (await Promise.all([
        itemClient.readContract({ address: item.address, abi: erc20Abi, functionName: 'balanceOf', args: [account.address] } as never) as Promise<bigint>,
        getTokenMeta(item.chainId, item.address),
      ])) as [bigint, TokenMeta];
      if (raw === 0n) continue;
      const amount = Number(formatUnits(raw, meta.decimals));
      const value = meta.priceUSD !== undefined ? amount * meta.priceUSD : undefined;
      rows.push(
        h('div', { class: 'token-row' },
          h('div', {},
            h('div', {}, `${tokenAmount(raw, meta.decimals)} ${meta.symbol}`),
            h('div', { class: 'muted small' }, `${chainById(item.chainId)?.name ?? item.chainId}`),
          ),
          h('div', { class: 'muted' }, usd(value)),
        ),
      );
    } catch {
      continue;
    }
  }
  list.replaceChildren(...(rows.length ? rows : [h('p', { class: 'muted' }, 'No watchlist token balances found.')]));
}

// ---------------------------------------------------------------------------
// send flow (also driven by send_token intent)
// ---------------------------------------------------------------------------
interface SendPrefill {
  chain?: string;
  ca?: string;
  amount?: string;
  recipientAddress?: string;
  recipientFid?: number;
  attributedDomain?: string;
  /** when invoked via the bridge, the parent's flow awaits send_token_result */
  viaBridge?: boolean;
}
let activeSend: SendPrefill | null = null;

function caipFromPrefill(p: SendPrefill): string | null {
  if (!p.chain || !p.ca) return null;
  try {
    const chainId = apiChainToId(p.chain);
    if (!p.ca || p.ca.toLowerCase() === 'native') return `eip155:${chainId}/native`;
    return `eip155:${chainId}/erc20:${p.ca}`;
  } catch {
    return null;
  }
}

function showSendForm(prefill?: SendPrefill) {
  activeSend = prefill ?? null;
  const tokenInput = $('#send-token') as HTMLInputElement;
  const amountInput = $('#send-amount') as HTMLInputElement;
  const recipInput = $('#send-recipient') as HTMLInputElement;
  tokenInput.value = (prefill && caipFromPrefill(prefill)) || `eip155:${eth?.currentChainId ?? DEFAULT_CHAIN.id}/native`;
  amountInput.value = prefill?.amount ?? '';
  recipInput.value = prefill?.recipientAddress ?? '';
  $('#send-context').textContent = prefill?.attributedDomain ? `Send requested by ${prefill.attributedDomain}` : '';
  $('#send-fid-note').textContent = prefill?.recipientFid
    ? `Recipient FID ${prefill.recipientFid} (address resolution for FIDs isn't available in this community build — paste their address)`
    : '';
  show('send');
}

async function onSendReview() {
  try {
    if (!ks.isUnlocked()) await requireUnlocked();
    const tokenId = ($('#send-token') as HTMLInputElement).value.trim();
    const amountStr = ($('#send-amount') as HTMLInputElement).value.trim();
    const recipient = ($('#send-recipient') as HTMLInputElement).value.trim();
    if (!isAddress(recipient)) return toast('Invalid recipient address', 'error');
    const asset = parseCaip19(tokenId);
    if (!/^[\d.]+$/.test(amountStr) || Number(amountStr) <= 0) return toast('Invalid amount', 'error');

    const meta = asset.isNative
      ? { decimals: 18, symbol: chainById(asset.chainId)!.nativeCurrency.symbol }
      : await getTokenMeta(asset.chainId, asset.address);
    const raw = parseUnits(amountStr, meta.decimals);

    const ok = await requestConfirm({
      kind: 'send-transaction',
      title: 'Send payment',
      details: [
        ['Amount', `${amountStr} ${meta.symbol}`],
        ['To', recipient],
        ['Network', chainById(asset.chainId)?.name ?? String(asset.chainId)],
        ['Asset', tokenId],
      ],
      raw: { tokenId, amount: amountStr, recipient },
    });
    if (!ok) {
      if (activeSend?.viaBridge) bridge.sendTokenResult({ success: false, reason: 'rejected_by_user' });
      bridge.reportTransactionState('cancelled', { type: 'send' });
      if (activeSend?.viaBridge) show('home');
      return;
    }

    bridge.reportTransactionState('pending', { type: 'send' });
    const account = ks.getAccount();
    const chain = chainById(asset.chainId);
    if (!chain) throw new Error('Unsupported chain');
    const client = createWalletClient({ account, chain, transport: http(rpcUrlFor(asset.chainId)) });
    const hash = asset.isNative
      ? await (client.sendTransaction as (p: unknown) => Promise<`0x${string}`>)({ to: recipient as `0x${string}`, value: raw })
      : await (client.writeContract as (p: unknown) => Promise<`0x${string}`>)({
          address: asset.address,
          abi: erc20Abi,
          functionName: 'transfer',
          args: [recipient as `0x${string}`, raw],
        });

    bridge.reportTransactionState('confirmed', { type: 'send', hash });
    if (activeSend?.viaBridge) bridge.sendTokenResult({ success: true, send: { transaction: hash } });
    toast(`Sent — tx ${hash.slice(0, 10)}…`);
    activeSend = null;
    show('home');
  } catch (e) {
    bridge?.reportTransactionState('failed', { type: 'send', error: String((e as Error).message ?? e) });
    if (activeSend?.viaBridge) {
      bridge.sendTokenResult({ success: false, reason: 'send_failed', error: { error: 'send_failed', message: String((e as Error).message) } });
    }
    toast((e as Error).message, 'error');
  }
}

// ---------------------------------------------------------------------------
// swap flow
// ---------------------------------------------------------------------------
let activeSwapViaBridge = false;
let pendingQuote: Awaited<ReturnType<typeof getQuote>> | null = null;
let pendingQuoteParams: { fromChainId: number; fromToken: `0x${string}` | 'native'; amountRaw: string } | null = null;

interface SwapPrefill {
  sellToken?: string;
  buyToken?: string;
  sellAmount?: string;
  attributedDomain?: string;
  viaBridge?: boolean;
}

function showSwapForm(prefill?: SwapPrefill) {
  activeSwapViaBridge = Boolean(prefill?.viaBridge);
  ($('#swap-sell-token') as HTMLInputElement).value = prefill?.sellToken ?? `eip155:${eth?.currentChainId ?? DEFAULT_CHAIN.id}/native`;
  ($('#swap-buy-token') as HTMLInputElement).value = prefill?.buyToken ?? '';
  ($('#swap-sell-amount') as HTMLInputElement).value = prefill?.sellAmount ?? '';
  ($('#swap-buy-token') as HTMLInputElement).placeholder = 'eip155:8453/erc20:0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913 (USDC)';
  $('#swap-context').textContent = prefill?.attributedDomain ? `Swap requested by ${prefill.attributedDomain}` : '';
  $('#swap-quote-line').textContent = '';
  $('#btn-swap-execute').classList.add('hidden');
  pendingQuote = null;
  show('swap');
}

async function onSwapQuote() {
  try {
    if (!ks.isUnlocked()) await requireUnlocked();
    const sellId = ($('#swap-sell-token') as HTMLInputElement).value.trim();
    const buyId = ($('#swap-buy-token') as HTMLInputElement).value.trim();
    const amountStr = ($('#swap-sell-amount') as HTMLInputElement).value.trim();
    if (!sellId || !buyId || !/^[\d.]+$/.test(amountStr) || Number(amountStr) <= 0) {
      return toast('Fill in sell token, buy token, and amount', 'error');
    }
    const sellAsset = parseCaip19(sellId);
    const buyAsset = parseCaip19(buyId);
    const decimals = sellAsset.isNative ? 18 : (await getTokenMeta(sellAsset.chainId, sellAsset.address)).decimals;
    const amountRaw = parseUnits(amountStr, decimals).toString();

    $('#swap-quote-line').textContent = 'Fetching quote…';
    const quote = await getQuote({
      fromChainId: sellAsset.chainId,
      toChainId: buyAsset.chainId,
      fromToken: sellAsset.isNative ? 'native' : sellAsset.address,
      toToken: buyAsset.isNative ? 'native' : buyAsset.address,
      fromAmountRaw: amountRaw,
      fromAddress: ks.getAccount().address,
    });
    pendingQuote = quote;
    pendingQuoteParams = { fromChainId: sellAsset.chainId, fromToken: sellAsset.isNative ? 'native' : sellAsset.address, amountRaw };
    const out = quote.toTokenMeta
      ? tokenAmount(BigInt(quote.toAmountRaw || '0'), quote.toTokenMeta.decimals ?? 18)
      : formatUnits(BigInt(quote.toAmountRaw || '0'), 18);
    $('#swap-quote-line').textContent = `≈ ${out} ${quote.toTokenMeta?.symbol ?? ''} via ${quote.tool}`;
    $('#btn-swap-execute').classList.remove('hidden');
  } catch (e) {
    $('#swap-quote-line').textContent = '';
    toast((e as Error).message, 'error');
  }
}

async function onSwapExecute() {
  if (!pendingQuote || !pendingQuoteParams) return toast('Get a quote first', 'error');
  try {
    const { fromChainId, fromToken, amountRaw } = pendingQuoteParams;
    const account = ks.getAccount();
    const chain = chainById(fromChainId);
    if (!chain) throw new Error('Unsupported chain');
    const client = createWalletClient({ account, chain, transport: http(rpcUrlFor(fromChainId)) });

    const txs: `0x${string}`[] = [];

    // approval first when selling an ERC-20
    if (fromToken !== 'native') {
      const allowance = await erc20Allowance(fromChainId, fromToken, account.address, pendingQuote.approveAddress);
      if (allowance < BigInt(amountRaw)) {
        const ok = await requestConfirm({
          kind: 'send-transaction',
          title: 'Approve token spend',
          details: [
            ['Token', fromToken],
            ['Spender', pendingQuote.approveAddress],
            ['Amount', `${amountRaw} (exact amount of this swap)`],
          ],
          raw: { approve: { token: fromToken, spender: pendingQuote.approveAddress } },
        });
        if (!ok) throw userCancelledSwap();
        bridge.reportTransactionState('pending', { type: 'approval' });
        const approveHash = await (client.writeContract as (p: unknown) => Promise<`0x${string}`>)({
          address: fromToken,
          abi: erc20Abi,
          functionName: 'approve',
          args: [pendingQuote.approveAddress, BigInt(amountRaw)],
        });
        txs.push(approveHash);
        // wait for inclusion so the swap doesn't race the approval
        const pub = createPublicClient({ chain, transport: http(rpcUrlFor(fromChainId)) });
        await pub.waitForTransactionReceipt({ hash: approveHash });
      }
    }

    const tx = pendingQuote.transactionRequest;
    const ok = await requestConfirm({
      kind: 'send-transaction',
      title: 'Confirm swap',
      details: [
        ['Router', pendingQuote.tool],
        ['To', tx.to],
        ['Value', tx.value ? `${formatEther(BigInt(tx.value))} native` : '0'],
      ],
      raw: pendingQuote.transactionRequest,
    });
    if (!ok) throw userCancelledSwap();

    bridge.reportTransactionState('pending', { type: 'swap' });
    const hash = await (client.sendTransaction as (p: unknown) => Promise<`0x${string}`>)({
      to: tx.to,
      data: tx.data,
      value: tx.value ? BigInt(tx.value) : undefined,
    });
    txs.push(hash);
    bridge.reportTransactionState('confirmed', { type: 'swap', hash });

    if (activeSwapViaBridge) bridge.swapTokenResult({ success: true, swap: { transactions: txs } });
    toast(`Swap submitted — tx ${hash.slice(0, 10)}…`);
    show('home');
  } catch (e) {
    if ((e as Error).name === 'SwapCancelled') {
      if (activeSwapViaBridge) bridge.swapTokenResult({ success: false, reason: 'rejected_by_user' });
      return;
    }
    bridge?.reportTransactionState('failed', { type: 'swap', error: String((e as Error).message ?? e) });
    if (activeSwapViaBridge) {
      bridge.swapTokenResult({ success: false, reason: 'swap_failed', error: { error: 'swap_failed', message: String((e as Error).message) } });
    }
    toast((e as Error).message, 'error');
  }
}

function userCancelledSwap(): Error {
  const e = new Error('Rejected by user');
  e.name = 'SwapCancelled';
  return e;
}

// ---------------------------------------------------------------------------
// SIWE (sign_in_with_auth_address)
// ---------------------------------------------------------------------------
function buildSiweMessage(m: Record<string, unknown>, address: string): string {
  const domain = String(m.domain ?? (document.referrer ? new URL(document.referrer).hostname : 'unknown'));
  const lines: string[] = [`${domain} wants you to sign in with your Ethereum account:`, address, ''];
  if (m.statement) lines.push(String(m.statement), '');
  lines.push(`URI: ${String(m.uri ?? '')}`);
  lines.push(`Version: ${String(m.version ?? '1')}`);
  lines.push(`Chain ID: ${String(m.chainId ?? eth.currentChainId)}`);
  lines.push(`Nonce: ${String(m.nonce ?? '')}`);
  lines.push(`Issued At: ${String(m.issuedAt ?? new Date().toISOString())}`);
  if (m.expirationTime) lines.push(`Expiration Time: ${String(m.expirationTime)}`);
  if (m.notBefore) lines.push(`Not Before: ${String(m.notBefore)}`);
  if (m.requestId) lines.push(`Request ID: ${String(m.requestId)}`);
  if (Array.isArray(m.resources)) for (const r of m.resources) lines.push(`- ${String(r)}`);
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// walletProvider method handlers (parent -> wallet)
// ---------------------------------------------------------------------------
function walletProviderHandlers(): WalletProviderHandlers {
  return {
    logout: () => {
      ks.lock();
      bridge.setConnected(false);
      show('unlock');
    },
    navigate: async ({ path }) => {
      if (/token/i.test(path)) showSendForm();
      else show('home');
    },
    send_token: (params) => {
      showSendForm({
        chain: params.sendIntent?.chain,
        ca: params.sendIntent?.ca,
        amount: params.sendIntent?.amount,
        recipientAddress: params.sendIntent?.recipientAddress,
        recipientFid: params.sendIntent?.recipientFid,
        attributedDomain: params.attributedDomain,
        viaBridge: true,
      });
    },
    swap_token: (params) => {
      const intent = (params.swapIntent ?? {}) as Record<string, unknown>;
      showSwapForm({
        sellToken: typeof intent.sellToken === 'string' ? intent.sellToken : undefined,
        buyToken: typeof intent.buyToken === 'string' ? intent.buyToken : undefined,
        sellAmount: typeof intent.sellAmount === 'string' ? intent.sellAmount : undefined,
        attributedDomain: params.attributedDomain,
        viaBridge: true,
      });
    },
    set_open: ({ open }) => {
      document.body.classList.toggle('frame-open', open);
    },
    refresh: async () => {
      if (ks.isUnlocked()) await refreshHome();
    },
    sign_in_with_auth_address: async (params) => {
      try {
        await requireUnlocked();
        const account = ks.getAccount();
        const message = buildSiweMessage(params.message as Record<string, unknown>, account.address);
        const ok = await requestConfirm({
          kind: 'sign-message',
          title: 'Sign in with Farcaster',
          details: [
            ['Address', account.address],
            ['Message', message.slice(0, 400)],
          ],
          raw: params,
        });
        if (!ok) {
          bridge.signInWithAuthAddressResult({ error: { type: 'rejected_by_user' } });
          return;
        }
        const signature = await account.signMessage({ message });
        bridge.signInWithAuthAddressResult({ signature, message, authMethod: 'custody' });
      } catch (e) {
        bridge.signInWithAuthAddressResult({ error: { type: 'rejected_by_user' }, message: String((e as Error).message) });
      }
    },
    clear_preview_requests: () => {
      confirmQueue.length = 0;
      confirmQueueResolvers.splice(0).forEach((r) => r(false));
    },
    silently_sign_manifest: async ({ domain }) => {
      await requireUnlocked();
      const fid = await bridge.getFid();
      return await signManifest(domain, fid);
    },
    silently_sign_auth_message: async ({ message }) => {
      await requireUnlocked();
      const account = ks.getAccount();
      const signature = await account.signMessage({ message });
      return { signature };
    },
  };
}

// ---------------------------------------------------------------------------
// boot
// ---------------------------------------------------------------------------
async function boot() {
  buildScreens();
  wireButtons();
  document.body.classList.toggle('modal-surface', isModalSurface);

  try {
    bridge = await connectBridge({
      walletProvider: walletProviderHandlers(),
      ethProvider: (method, params) => eth.handle(method, params),
      onTheme: (theme) => {
        document.documentElement.dataset.theme = theme;
      },
    });
  } catch (e) {
    // Standalone mode: still usable as a plain wallet (useful for development).
    console.warn('[wallet] bridge handshake failed, standalone mode:', e);
    $('#screen-boot p')!.textContent = 'Standalone mode (not inside the Farcaster client).';
  }

  eth = new EthProvider(bridge, requestConfirm, requireUnlocked);

  if (ks.hasVault()) {
    const summary = ks.vaultSummary();
    $('#unlock-address').textContent = summary ? summary.address : '';
    show('unlock');
  } else {
    show('onboard');
  }
}

void boot();
