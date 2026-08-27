/**
 * eth.ts — EIP-1193 (+ EIP-5792 wallet_sendCalls) request handler.
 *
 * Read-only methods are proxied to the current chain's public RPC. Anything
 * that touches the key shows the user a confirmation first. Declines return
 * EIP-1193 4001; unsupported methods return -32601, never a generic failure.
 */
import {
  createPublicClient,
  createWalletClient,
  http,
  isHex,
  toHex,
  BaseError,
} from 'viem';
import { getAccount, isUnlocked } from './keystore';
import { chainById, rpcUrlFor, DEFAULT_CHAIN } from './chains';
import { RpcError, RpcErrors, userRejected } from './rpc';
import type { Bridge } from './bridge';

export interface ConfirmRequest {
  kind:
    | 'connect'
    | 'send-transaction'
    | 'sign-message'
    | 'sign-typed-data'
    | 'send-calls'
    | 'switch-chain';
  title: string;
  /** Which app/origin is asking, for the header line */
  origin?: string;
  /** Human-readable detail blocks: [label, value] pairs */
  details: Array<[string, string]>;
  /** Raw request payload, shown behind a disclosure element */
  raw: unknown;
}

/** Provided by the UI: resolves true on Approve, false on decline. */
export type ConfirmFn = (request: ConfirmRequest) => Promise<boolean>;

const PASSIVE_METHODS = new Set([
  'eth_blockNumber',
  'eth_call',
  'eth_estimateGas',
  'eth_gasPrice',
  'eth_maxPriorityFeePerGas',
  'eth_getBalance',
  'eth_getCode',
  'eth_getStorageAt',
  'eth_getTransactionByHash',
  'eth_getTransactionReceipt',
  'eth_getTransactionCount',
  'eth_getBlockByNumber',
  'eth_getBlockByHash',
  'eth_getLogs',
  'eth_feeHistory',
  'net_version',
  'web3_clientVersion',
  'eth_syncing',
]);

export class EthProvider {
  private chainId: number = DEFAULT_CHAIN.id;
  private approved = false;

  constructor(
    private bridge: Bridge,
    private confirm: ConfirmFn,
    private requireUnlocked: () => Promise<void>,
  ) {}

  get currentChainId(): number {
    return this.chainId;
  }

  get isApproved(): boolean {
    return this.approved;
  }

  private publicClient(chainId = this.chainId) {
    const chain = chainById(chainId);
    if (!chain) throw new RpcError(RpcErrors.internalError, `Unsupported chain ${chainId}`);
    return createPublicClient({ chain, transport: http(rpcUrlFor(chainId)) });
  }

  private async signAndSend(tx: {
    to?: `0x${string}`;
    data?: `0x${string}`;
    value?: bigint;
    chainId?: number;
  }): Promise<`0x${string}`> {
    const chainId = tx.chainId ?? this.chainId;
    const account = getAccount();
    const chain = chainById(chainId);
    if (!chain) throw new RpcError(RpcErrors.internalError, `Unsupported chain ${chainId}`);
    const client = createWalletClient({ account, chain, transport: http(rpcUrlFor(chainId)) });
    // Loosely typed on purpose: our account is an HD|PrivateKey union and the
    // generic gymnastics add no runtime safety here.
    return await (client.sendTransaction as (p: unknown) => Promise<`0x${string}`>)({
      to: tx.to,
      data: tx.data,
      value: tx.value,
    });
  }

  async switchChain(chainId: number): Promise<void> {
    if (!chainById(chainId)) throw new RpcError(4902, `Unrecognized chain ID ${chainId}`);
    if (chainId === this.chainId) return;
    this.chainId = chainId;
    this.bridge.emitEthEvent('chainChanged', toHex(chainId));
  }

  private normalizeTxParams(params: unknown): {
    to?: `0x${string}`;
    data?: `0x${string}`;
    value?: bigint;
    from?: string;
    raw: unknown;
  } {
    const arr = Array.isArray(params) ? params : [params];
    const tx = (arr[0] || {}) as {
      to?: string;
      data?: string;
      value?: string;
      from?: string;
      gas?: string;
      gasPrice?: string;
    };
    return {
      to: tx.to as `0x${string}` | undefined,
      data: (tx.data as `0x${string}`) ?? '0x',
      value: tx.value ? BigInt(tx.value) : undefined,
      from: tx.from,
      raw: tx,
    };
  }

  async handle(method: string, params: unknown): Promise<unknown> {
    if (method === 'eth_chainId') return toHex(this.chainId);
    if (method === 'net_version') return String(this.chainId);
    if (method === 'web3_clientVersion') return 'farcaster-wallet/0.1.0 (community fork)';
    if (PASSIVE_METHODS.has(method)) {
      const client = this.publicClient();
      return await client.transport.request({ method, params: params as never });
    }

    switch (method) {
      case 'eth_requestAccounts': {
        await this.requireUnlocked();
        const account = getAccount();
        if (!this.approved) {
          const origin = await this.origin();
          const ok = await this.confirm({
            kind: 'connect',
            title: 'Connect to app',
            origin,
            details: [
              ['Address', account.address],
              ['Chain', chainById(this.chainId)?.name ?? String(this.chainId)],
            ],
            raw: { method },
          });
          if (!ok) throw userRejected();
          this.approved = true;
          this.bridge.setConnected(true);
          this.bridge.emitEthEvent('accountsChanged', [account.address]);
          this.bridge.emitEthEvent('connect', { chainId: toHex(this.chainId) });
        }
        return [account.address];
      }

      case 'eth_accounts': {
        if (!isUnlocked() || !this.approved) return [];
        return [getAccount().address];
      }

      case 'wallet_switchEthereumChain': {
        const arr = Array.isArray(params) ? params : [params];
        const target = Number(BigInt((arr[0] as { chainId: string }).chainId));
        if (target === this.chainId) return null;
        const chain = chainById(target);
        if (!chain) throw new RpcError(4902, `Unrecognized chain ID ${(arr[0] as { chainId: string }).chainId}`);
        const ok = await this.confirm({
          kind: 'switch-chain',
          title: 'Switch network',
          origin: await this.origin(),
          details: [
            ['From', chainById(this.chainId)?.name ?? String(this.chainId)],
            ['To', chain.name],
          ],
          raw: params,
        });
        if (!ok) throw userRejected();
        await this.switchChain(target);
        return null;
      }

      case 'eth_sendTransaction': {
        await this.requireUnlocked();
        const tx = this.normalizeTxParams(params);
        const ok = await this.confirm({
          kind: 'send-transaction',
          title: 'Approve transaction',
          origin: await this.origin(),
          details: [
            ['To', tx.to ?? '(contract creation)'],
            ['Value', tx.value !== undefined ? `${tx.value} wei` : '0'],
            ['Data', tx.data && tx.data !== '0x' ? `${tx.data.slice(0, 42)}… (${(tx.data.length - 2) / 2} bytes)` : 'none'],
            ['Chain', chainById(this.chainId)?.name ?? String(this.chainId)],
          ],
          raw: tx.raw,
        });
        this.bridge.reportTransactionState(ok ? 'pending' : 'cancelled', { type: 'transaction' });
        if (!ok) throw userRejected();
        try {
          const hash = await this.signAndSend({ to: tx.to, data: tx.data, value: tx.value });
          this.bridge.reportTransactionState('confirmed', { type: 'transaction', hash });
          return hash;
        } catch (e) {
          this.bridge.reportTransactionState('failed', {
            type: 'transaction',
            error: e instanceof BaseError ? e.shortMessage : String(e),
          });
          throw e;
        }
      }

      case 'personal_sign': {
        await this.requireUnlocked();
        const arr = Array.isArray(params) ? params : [params];
        const [message] = arr as [string, string?];
        const ok = await this.confirm({
          kind: 'sign-message',
          title: 'Sign message',
          origin: await this.origin(),
          details: [['Message', this.readableMessage(message)]],
          raw: params,
        });
        if (!ok) throw userRejected();
        const account = getAccount();
        return await account.signMessage({
          message: isHex(message) ? { raw: message as `0x${string}` } : { raw: toHex(message) as `0x${string}` },
        });
      }

      case 'eth_sign': {
        await this.requireUnlocked();
        const arr = Array.isArray(params) ? params : [params];
        const [, data] = arr as [string, string];
        const ok = await this.confirm({
          kind: 'sign-message',
          title: 'Sign raw hash (dangerous)',
          origin: await this.origin(),
          details: [
            ['Data', String(data)],
            ['⚠ Warning', 'eth_sign can authorize anything, including draining this wallet.'],
          ],
          raw: params,
        });
        if (!ok) throw userRejected();
        const account = getAccount();
        return await account.signMessage({ message: { raw: data as `0x${string}` } });
      }

      case 'eth_signTypedData':
      case 'eth_signTypedData_v3':
      case 'eth_signTypedData_v4': {
        await this.requireUnlocked();
        const arr = Array.isArray(params) ? params : [params];
        const typed = typeof arr[1] === 'string' ? JSON.parse(arr[1] as string) : arr[0];
        const t = typed as {
          domain: Record<string, unknown>;
          types: Record<string, unknown>;
          primaryType: string;
          message: Record<string, unknown>;
        };
        const ok = await this.confirm({
          kind: 'sign-typed-data',
          title: 'Sign typed data',
          origin: await this.origin(),
          details: [
            ['Domain', String(t.domain?.name ?? '')],
            ['Primary type', String(t.primaryType ?? '')],
            ['Chain', chainById(this.chainId)?.name ?? String(this.chainId)],
          ],
          raw: t,
        });
        if (!ok) throw userRejected();
        const account = getAccount();
        return await (account.signTypedData as (p: {
          domain: unknown; types: unknown; primaryType: string; message: unknown;
        }) => Promise<`0x${string}`>)({
          domain: t.domain,
          types: t.types,
          primaryType: t.primaryType,
          message: t.message,
        } as never);
      }

      case 'wallet_sendCalls': {
        await this.requireUnlocked();
        const arr = Array.isArray(params) ? params : [params];
        const bundle = arr[0] as { calls?: Array<{ to?: string; data?: string; value?: string }>; chainId?: string };
        const calls = bundle?.calls ?? [];
        const ok = await this.confirm({
          kind: 'send-calls',
          title: `Approve ${calls.length} call${calls.length === 1 ? '' : 's'}`,
          origin: await this.origin(),
          details: [
            ['Calls', String(calls.length)],
            ['Note', 'Calls execute sequentially as separate transactions (single EOA).'],
          ],
          raw: params,
        });
        if (!ok) throw userRejected();
        const hashes: `0x${string}`[] = [];
        for (const call of calls) {
          const hash = await this.signAndSend({
            to: call.to as `0x${string}` | undefined,
            data: (call.data as `0x${string}`) ?? '0x',
            value: call.value ? BigInt(call.value) : undefined,
          });
          hashes.push(hash);
        }
        // EIP-5792 returns a bundle id; for sequential EOA execution the final hash is canonical.
        return { id: hashes[hashes.length - 1] ?? '0x' };
      }

      case 'wallet_getCallsStatus':
        return { status: 200, receipts: [] };

      case 'wallet_getCapabilities':
        // Be honest: a plain EOA has no paymaster / atomic batching capabilities.
        return {};

      case 'wallet_grantPermissions':
      case 'wallet_revokePermissions':
        throw new RpcError(RpcErrors.unsupportedMethod, `${method} is not supported by this wallet`);

      case 'wallet_revokeSession':
      case 'disconnect': {
        this.approved = false;
        this.bridge.setConnected(false);
        this.bridge.emitEthEvent('accountsChanged', []);
        this.bridge.emitEthEvent('disconnect', undefined);
        return null;
      }

      default:
        throw new RpcError(RpcErrors.methodNotFound, `The method ${method} is not supported by this wallet`);
    }
  }

  private readableMessage(message: string): string {
    if (isHex(message)) {
      try {
        const bytes = new Uint8Array((message.length - 2) / 2);
        for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(message.slice(2 + i * 2, 4 + i * 2), 16);
        const text = new TextDecoder().decode(bytes);
        if (/^[\x20-\x7e\s]*$/.test(text)) return text;
      } catch {
        /* fall through */
      }
      return `${message.slice(0, 66)}… (hex, ${(message.length - 2) / 2} bytes)`;
    }
    return message;
  }

  private async origin(): Promise<string | undefined> {
    const ctx = await this.bridge.getConnectionContext();
    return ctx?.domain;
  }
}
