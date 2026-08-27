# RUN THIS FIRST — quickstart for the Farcaster wallet demo

You downloaded `farcaster-wallet.zip`. Here's everything, total time ≈ 10 minutes.

## 0. One prerequisite: Node.js

If you don't have it: install Node.js **version 20 or newer** from https://nodejs.org
(the big "LTS" button). Defaults are fine.

Check it worked — open a terminal (on Windows: "Command Prompt" or "PowerShell"):

```
node --version
```

You should see something like `v22.x.x`.

## 1. Unzip and enter the folder

Unzip `farcaster-wallet.zip` anywhere (Desktop is fine), then in the terminal:

```
cd Desktop/farcaster-wallet     # adjust to where you unzipped
```

## 2. Install and start the wallet (terminal 1)

```
npm install
npm start
```

Leave this running. It says: `farcaster-wallet on http://localhost:8082`

## 3. Start the demo host (terminal 2)

Open a SECOND terminal in the same folder and run:

```
node scripts/demo-host.mjs
```

It says: `[demo] host on http://localhost:8083`

## 4. Play with it

Open **http://localhost:8083** in your browser.

- Left side: buttons that act like the real Farcaster client calling your wallet.
- Right side: the wallet itself.
- In the wallet: click "Create new wallet" (use any throwaway password).
- Click **eth_requestAccounts** on the left → approve in the wallet frame → the log shows your new address. You just watched the exact protocol the real Farcaster client uses.

## 5. Run the proof tests (still in terminal 2, Ctrl+C the demo host first, or use terminal 3)

```
node scripts/test-node.mjs     # expect: 9 passed, 0 failed
```

Optional full browser test drive (downloads a Chrome, ~1 min):

```
npx playwright install chromium
node scripts/e2e.mjs           # OFFLINE=1 node scripts/e2e.mjs if you're offline
```

## 6. Screenshot for the bounty claim

Screenshot (1) the demo host showing the wallet + green log, and
(2) the `9 passed, 0 failed` output.

## Troubleshooting

- `node is not recognized` → restart the terminal after installing Node.js.
- Port busy / EADDRINUSE → something else is on 8082/8083; close other terminals and retry.
- Nothing loads → make sure BOTH terminals are still running.

That's all. Everything else (GitHub fork, claim text) we do together after it runs for you.
