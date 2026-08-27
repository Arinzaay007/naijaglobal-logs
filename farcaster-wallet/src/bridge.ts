/**
 * bridge.ts — the wallet side of the EmbeddedWallet bridge.
 *
 * Protocol (from apps/farcaster-web/src/components/EmbeddedWallet.tsx and
 * packages/farcaster-client-data/src/messageChannelRpc):
 *
 * 1. The parent loads us with `?id=<uuid>` and waits for an acknowledgement:
 *      iframe -> parent:  { fcinit: 'v1', id }   (window.postMessage)
 * 2. Parent replies on the same window channel:
 *      - theme:           { type: 'theme', theme }
 *      - init:            { fcinit: 'v1', id } with FOUR transferred ports in
 *        this exact order: [init, wallet, ethProvider, solanaProvider].
 * 3. Channels per port (the channel name is the key inside each message):
 *      init port            - client 'init'            (wallet -> parent: 'auth')
 *      wallet port          - client 'warpcast'        (wallet -> parent)
 *                           - server 'walletProvider'  (parent -> wallet)
 *      ethProvider port     - server 'ethProvider'     (EIP-1193 schema)
 *      solanaProvider port  - server 'solanaProvider'  (miniapp-core schema)
 */
import { ChannelClient, ChannelServer, RpcError, RpcErrors } from './rpc';

export interface AuthInfo {
  authToken: string;
  siwfMessage: string;
  siwfSignature: string;
}

export interface ConnectionContext {
  domain: string;
  iconUrl?: string;
}

export type WalletProviderHandlers = {
  logout: () => void | Promise<void>;
  navigate: (params: { path: string; params?: unknown }) => void | Promise<void>;
  send_token: (params: {
    sendIntent?: { chain: string; ca: string; amount?: string; recipientAddress?: string; recipientFid?: number };
    attributedDomain?: string;
  }) => void | Promise<void>;
  swap_token: (params: { swapIntent?: unknown; attributedDomain?: string }) => void | Promise<void>;
  set_open: (params: { open: boolean }) => void | Promise<void>;
  refresh: () => void | Promise<void>;
  sign_in_with_auth_address: (params: { message: Record<string, unknown> }) => void | Promise<void>;
  clear_preview_requests: () => void | Promise<void>;
  silently_sign_manifest: (params: { domain: string }) => Promise<{ header: string; payload: string; signature: string }>;
  silently_sign_auth_message: (params: { message: string }) => Promise<{ signature: `0x${string}` }>;
};

export type EthRequestHandler = (method: string, params: unknown) => Promise<unknown>;

export interface Bridge {
  warpcast: ChannelClient;
  init: ChannelClient;
  setConnected: (connected: boolean) => void;
  emitEthEvent: (event: 'accountsChanged' | 'chainChanged' | 'connect' | 'disconnect', params?: unknown) => void;
  reportTransactionState: (
    state: 'confirmed' | 'cancelled' | 'pending' | 'failed',
    metadata?: Record<string, unknown>,
  ) => void;
  sendTokenResult: (result: unknown) => void;
  swapTokenResult: (result: unknown) => void;
  signInWithAuthAddressResult: (result: unknown) => void;
  openWallet: () => void;
  closeWallet: () => void;
  navigate: (to: string, params?: unknown) => void;
  getConnectionContext: () => Promise<ConnectionContext | undefined>;
  getAuth: () => Promise<AuthInfo>;
  getFid: () => Promise<number | undefined>;
}

function solanaDeclined(method: string): never {
  throw new RpcError(RpcErrors.unsupportedMethod, `Solana ${method} is not supported by this wallet`);
}

export function connectBridge(handlers: {
  walletProvider: WalletProviderHandlers;
  ethProvider: EthRequestHandler;
  onTheme?: (theme: string) => void;
}): Promise<Bridge> {
  return new Promise((resolve, reject) => {
    const url = new URL(window.location.href);
    const id = url.searchParams.get('id');
    if (!id) {
      reject(new Error('Missing ?id= — this app must be loaded inside the Farcaster client wallet frame'));
      return;
    }

    const parentOrigin = document.referrer ? new URL(document.referrer).origin : '*';

    // Step 1: ACK with our id. The parent matches { fcinit: 'v1', id } from our window.
    window.parent.postMessage({ fcinit: 'v1', id }, parentOrigin);

    const timeout = window.setTimeout(() => {
      reject(new Error('Timed out waiting for the client handshake (no ports received)'));
    }, 15_000);

    window.addEventListener('message', function onMessage(event: MessageEvent) {
      const data = event.data as Record<string, unknown> | undefined;
      if (!data) return;

      if (data.type === 'theme' && typeof data.theme === 'string') {
        handlers.onTheme?.(data.theme as string);
        return;
      }

      if (data.fcinit !== 'v1' || data.id !== id) return;
      const ports = event.ports;
      if (!ports || ports.length !== 4) {
        window.clearTimeout(timeout);
        reject(new Error(`Handshake received ${ports?.length ?? 0} ports; expected 4 [init, wallet, ethProvider, solanaProvider]`));
        return;
      }
      window.clearTimeout(timeout);
      window.removeEventListener('message', onMessage);

      const [initPort, walletPort, ethProviderPort, solanaProviderPort] = ports;

      // init port: we are the client; call 'auth' when needed.
      const initClient = new ChannelClient('init', initPort);
      // wallet port: two channels on one port (client 'warpcast' + server 'walletProvider').
      const warpcastClient = new ChannelClient('warpcast', walletPort);
      new ChannelServer('walletProvider', walletPort, async (request) => {
        const handler = (handlers.walletProvider as Record<string, (p: never) => unknown>)[request.method];
        if (!handler) throw new RpcError(RpcErrors.methodNotFound, `Unknown walletProvider method: ${request.method}`);
        return handler(request.params as never);
      });
      // eth provider port: pure server.
      new ChannelServer('ethProvider', ethProviderPort, (request) =>
        handlers.ethProvider(request.method, request.params),
      );
      // solana provider port: pure server, explicit decline for now.
      new ChannelServer('solanaProvider', solanaProviderPort, (request) =>
        solanaDeclined(String(request.method)),
      );

      for (const port of ports) port.start();

      let authCache: AuthInfo | undefined;

      const bridge: Bridge = {
        warpcast: warpcastClient,
        init: initClient,
        setConnected: (connected) => warpcastClient.notify('connected', { connected }),
        emitEthEvent: (event, params) => warpcastClient.notify('eth_provider_event', { event, params }),
        reportTransactionState: (state, metadata) =>
          warpcastClient.notify('report_transaction_state', { state, ...(metadata ? { metadata } : {}) }),
        sendTokenResult: (result) => warpcastClient.notify('send_token_result', { result }),
        swapTokenResult: (result) => warpcastClient.notify('swap_token_result', { result }),
        signInWithAuthAddressResult: (result) => warpcastClient.notify('sign_in_with_auth_address_result', { result }),
        openWallet: () => warpcastClient.notify('open_wallet'),
        closeWallet: () => warpcastClient.notify('close_wallet'),
        navigate: (to, params) => warpcastClient.notify('navigate', { to, params }),
        getConnectionContext: async () => {
          try {
            return (await warpcastClient.request('get_connection_context')) as ConnectionContext | undefined;
          } catch {
            return undefined;
          }
        },
        getAuth: async () => {
          if (!authCache) authCache = (await initClient.request('auth')) as AuthInfo;
          return authCache;
        },
        getFid: async () => {
          try {
            const { authToken } = await bridge.getAuth();
            const payload = authToken.split('.')[1];
            if (!payload) return undefined;
            const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
            return typeof decoded.fid === 'number' ? decoded.fid : undefined;
          } catch {
            return undefined;
          }
        },
      };

      resolve(bridge);
    });
  });
}
