/**
 * rpc.ts — MessageChannel JSON-RPC framing.
 *
 * Verbatim mirror of packages/farcaster-client-data/src/messageChannelRpc:
 * a MessagePort carries multiple logical "channels"; every message is an
 * object keyed by channel name whose value is a JSON-RPC 2.0 request or
 * response:
 *
 *   port.postMessage({ [channelName]: { jsonrpc: '2.0', id, method, params? } })
 *   port.postMessage({ [channelName]: { jsonrpc: '2.0', id, result? error? } })
 *
 * The parent (farcaster-web) and this wallet both hold several client/server
 * pairs over the same four transferred ports. Framing here is identical so
 * either side can interleave channels on one port.
 */

export type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

export interface RpcRequest {
  jsonrpc: '2.0';
  id: number;
  method: string;
  params?: unknown;
}

export interface RpcErrorResponse {
  jsonrpc: '2.0';
  id: number;
  error: { code: number; message: string; data?: unknown };
}

export interface RpcResultResponse {
  jsonrpc: '2.0';
  id: number;
  result: unknown;
}

export type RpcMessage = RpcRequest | RpcErrorResponse | RpcResultResponse;

/** EIP-1193 / ox-compatible error codes used by both sides. */
export const RpcErrors = {
  userRejectedRequest: 4001,
  unauthorized: 4100,
  unsupportedMethod: 4200,
  disconnected: 4900,
  chainDisconnected: 4901,
  internalError: -32603,
  methodNotFound: -32601,
};

export class RpcError extends Error {
  code: number;
  data?: unknown;
  constructor(code: number, message: string, data?: unknown) {
    super(message);
    this.name = 'RpcError';
    this.code = code;
    this.data = data;
  }
}

export const userRejected = (message = 'User rejected the request.') =>
  new RpcError(RpcErrors.userRejectedRequest, message);

export type RequestHandler = (request: RpcRequest) => Promise<unknown> | unknown;

/** Client side of a channel: send requests, await responses. */
export class ChannelClient {
  private nextId = 1;
  private pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();

  constructor(
    private channelName: string,
    private port: MessagePort,
  ) {
    port.addEventListener('message', this.onMessage);
  }

  private onMessage = (event: MessageEvent<Record<string, RpcMessage>>) => {
    const message = event.data?.[this.channelName] as RpcMessage | undefined;
    if (!message || !('id' in message)) return;
    if ('method' in message) return; // requests are handled by ChannelServer
    const entry = this.pending.get(message.id);
    if (!entry) return;
    this.pending.delete(message.id);
    if ('error' in message && message.error) {
      entry.reject(new RpcError(message.error.code, message.error.message, message.error.data));
    } else {
      entry.resolve((message as RpcResultResponse).result);
    }
  };

  request<T = unknown>(method: string, params?: unknown): Promise<T> {
    const id = this.nextId++;
    const request: RpcRequest = { jsonrpc: '2.0', id, method, ...(params === undefined ? {} : { params }) };
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, { resolve: resolve as never, reject });
      this.port.postMessage({ [this.channelName]: request });
    });
  }

  /** Fire-and-forget; we still send a well-formed request but never await. */
  notify(method: string, params?: unknown) {
    void this.request(method, params).catch(() => undefined);
  }

  destroy() {
    this.port.removeEventListener('message', this.onMessage);
    for (const [, entry] of this.pending) entry.reject(new RpcError(RpcErrors.internalError, 'Client destroyed'));
    this.pending.clear();
  }
}

/** Server side of a channel: receive requests, call handler, post responses. */
export class ChannelServer {
  constructor(
    private channelName: string,
    private port: MessagePort,
    private handler: RequestHandler,
  ) {
    port.addEventListener('message', this.onMessage);
  }

  private onMessage = (event: MessageEvent<Record<string, RpcMessage>>) => {
    const message = event.data?.[this.channelName] as RpcMessage | undefined;
    if (!message || !('method' in message)) return; // responses are for ChannelClient
    const request = message as RpcRequest;
    void (async () => {
      let response: RpcMessage;
      try {
        const result = await this.handler(request);
        response = { jsonrpc: '2.0', id: request.id, result: result === undefined ? null : result };
      } catch (e) {
        const err = e as Partial<RpcError> & Error;
        response = {
          jsonrpc: '2.0',
          id: request.id,
          error: {
            code: typeof err.code === 'number' ? err.code : RpcErrors.internalError,
            message: err.message || 'Internal error',
            ...(err.data !== undefined ? { data: err.data } : {}),
          },
        };
      }
      this.port.postMessage({ [this.channelName]: response });
    })();
  };

  setHandler(handler: RequestHandler) {
    this.handler = handler;
  }

  destroy() {
    this.port.removeEventListener('message', this.onMessage);
  }
}
