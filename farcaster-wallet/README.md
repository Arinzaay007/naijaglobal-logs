# farcaster-wallet

The missing embedded wallet for the open-sourced Farcaster client
([`farcasterxyz/client`](https://github.com/farcasterxyz/client)).

The client snapshot ships the *parent* half of the wallet bridge
(`apps/farcaster-web/src/components/EmbeddedWallet.tsx`): it renders an iframe
at a wallet origin (`http://localhost:8082` in dev) and speaks JSON-RPC over
transferred `MessagePort`s to whatever lives inside it. In the snapshot,
nothing lives inside it — the send sheet opens onto an empty frame and mini
apps get no EIP-1193 provider. **This app is the missing frame.** The client
needs no code changes: point its wallet origin at this app and everything above
it (send sheet, swap sheet, mini-app transactions, sign-in) picks it up.

> Community build. Not affiliated with Farcaster, Inc. Built for the
> [poidh bounty](https://poidh.xyz/base/bounty/1337).

## Quick start

```bash
cd farcaster-wallet    # (apps/farcaster-wallet inside your client fork)
npm install
npm start              # builds and serves on http://localhost:8082
```

Then in another terminal, try the demo host, which replays the client's exact
parent protocol (handshake, 4-port transfer, channel framing):

```bash
node scripts/demo-host.mjs   # http://localhost:8083
```

Open <http://localhost:8083> and click through the method buttons — approvals
and declines happen inside the wallet frame on the right.

To try it from inside the real client, run `farcaster-web` in dev (the client
already points `WALLET_ORIGIN` at `http://localhost:8082` in dev mode) — see
`integrations note` below.

## Tests

```bash
npm test               # vault crypto, RPC framing, CAIP-19, JFS (no browser)
npx playwright install chromium   # one-time
npm run test:e2e       # full iframe + Playwright suite
OFFLINE=1 npm run test:e2e   # skip live-RPC / LI.FI checks
```

## What it implements

| Surface | Status |
| --- | --- |
| Bridge handshake (`{fcinit:'v1',id}` ack, 4-port transfer, exact order) | ✅ |
| All `walletProvider` methods (`send_token`, `swap_token`, `sign_in_with_auth_address`, `silently_sign_auth_message`, `silently_sign_manifest`, `refresh`, `clear_preview_requests`, `set_open`, `navigate`, `logout`) | ✅ |
| `warpcast` channel notifications (`connected`, `send_token_result`, `swap_token_result`, `sign_in_with_auth_address_result`, `report_transaction_state`, `open_wallet`/`close_wallet`, `eth_provider_event`) | ✅ |
| EIP-1193 (`eth_requestAccounts`, `eth_accounts`, `eth_sendTransaction`, `personal_sign`, `eth_sign`, `eth_signTypedData{,_v3,_v4}`, `wallet_switchEthereumChain`, `disconnect`, passive reads proxied to chain RPC) | ✅ |
| EIP-5792 `wallet_sendCalls` (sequential, honestly documented), `wallet_getCapabilities` returns `{}` (EOA has no paymaster) | ✅ |
| Solana provider channel | Explicit decline (never hangs the caller) |
| Balances (native + curated ERC-20 watchlist), send, buy/sell via LI.FI (keyless), receive, settings | ✅ |
| Vault: BIP-39 / raw key, AES-GCM-256 under PBKDF2-SHA256 @ 600k iters; localStorage holds ciphertext only | ✅ |
| `MiniAppTransactionModal` surface path | ✅ (loads the same SPA) |

## Integration note (real client)

`apps/farcaster-web/src/constants/env.ts` marks dev builds so `WALLET_ORIGIN`
is already `http://localhost:8082` — run the web app in dev and the wallet is
picked up with **zero client code changes**. For a hosted deployment, serve
this app's `dist/` anywhere and change that one constant.

## Design decisions & honest limits

- **Nothing signs without an on-screen confirmation** showing a plain-language
  summary plus the raw request behind a disclosure element. Declines return
  EIP-1193 `4001`, never a generic failure.
- **CSP:** `default-src 'none'; script-src 'self'` — an origin holding keys
  should not let third parties change what signs your transactions.
- **One EOA.** No hardware wallet, no smart account, no account abstraction.
- **No indexer** — balances come from public RPCs + a curated watchlist +
  LI.FI's token index; an airdrop nothing has touched won't appear.
- **Solana is not implemented.** The channel answers with an explicit decline
  so callers never hang.
- **FID→address resolution:** `sendIntent.recipientFid` shows a note asking for
  an address instead (resolving FIDs requires the Farcaster API behind the
  client's auth backend).
- **`sign_in_with_auth_address`** signs a proper EIP-4361 message with the
  wallet key and reports `authMethod: 'custody'`. Whether the Farcaster
  backend accepts it depends on this key being linked to your FID.

## File map

```
src/app.ts       UI screens + bridge method wiring (the flows)
src/bridge.ts    handshake, port wiring, bridge client API
src/rpc.ts       MessageChannel JSON-RPC framing (mirrors packages/farcaster-client-data)
src/eth.ts       EIP-1193/EIP-5792 request handling + confirmations
src/keystore.ts  encrypted vault (AES-GCM/PBKDF2), BIP-39 + raw keys
src/jfs.ts       JSON Farcaster Signature for silently_sign_manifest
src/chains.ts    supported chains, CAIP-19 parsing, RPC endpoints
src/prices.ts    keyless token metadata/pricing (LI.FI index + onchain fallback)
src/swaps.ts     LI.FI quotes, approvals, execution
scripts/demo-host.mjs + demo.html   protocol-replaying host harness
scripts/e2e.mjs  Playwright suite driving the real iframe
tests/node-tests.ts + scripts/test-node.mjs   no-browser correctness suite
```
