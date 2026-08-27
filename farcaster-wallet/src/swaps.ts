/**
 * swaps.ts — buy/sell via LI.FI public quote API (no API key).
 *
 * LI.FI returns a ready-to-sign `transactionRequest`. We check ERC-20
 * allowance first and issue an approval tx to the quote's approvalAddress
 * before the swap tx, reporting each hash in order so
 * SwapTokenResult.transactions is honest: [approval?, swap].
 */
import { createPublicClient, erc20Abi, http, maxUint256, encodeFunctionData } from 'viem';
import { chainById, rpcUrlFor, toCaip19 } from './chains';

export interface LifiQuoteRequest {
  fromChainId: number;
  toChainId: number;
  fromToken: `0x${string}` | 'native';
  toToken: `0x${string}` | 'native';
  fromAmountRaw: string;
  fromAddress: `0x${string}`;
}

export interface LifiQuote {
  toAmountRaw: string;
  toTokenMeta?: { symbol?: string; decimals?: number };
  transactionRequest: {
    to: `0x${string}`;
    data: `0x${string}`;
    value?: string;
    chainId: number;
    gasLimit?: string;
  };
  approveAddress: `0x${string}`;
  tool: string;
}

const LIFI_NATIVE = '0x0000000000000000000000000000000000000000';

export async function getQuote(q: LifiQuoteRequest): Promise<LifiQuote> {
  const url = new URL('https://li.quest/v1/quote');
  url.searchParams.set('fromChain', String(q.fromChainId));
  url.searchParams.set('toChain', String(q.toChainId));
  url.searchParams.set('fromToken', q.fromToken === 'native' ? LIFI_NATIVE : q.fromToken);
  url.searchParams.set('toToken', q.toToken === 'native' ? LIFI_NATIVE : q.toToken);
  url.searchParams.set('fromAmount', q.fromAmountRaw);
  url.searchParams.set('fromAddress', q.fromAddress);
  url.searchParams.set('slippage', '0.03');

  const res = await fetch(url.href);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`No route (${res.status}): ${text.slice(0, 200)}`);
  }
  const json = (await res.json()) as {
    estimate?: { toAmount?: string; toToken?: { symbol?: string; decimals?: number }; approvalAddress?: string };
    transactionRequest?: {
      to?: string;
      data?: string;
      value?: string;
      chainId?: number;
      gasLimit?: string;
    };
    action?: { toToken?: { symbol?: string; decimals?: number } };
    tool?: string;
  };

  const tx = json.transactionRequest;
  if (!tx?.to || !tx?.data) throw new Error('Quote did not include a transaction request');

  const spender = json.estimate?.approvalAddress ?? tx.to;

  return {
    toAmountRaw: json.estimate?.toAmount ?? '0',
    toTokenMeta: json.estimate?.toToken ?? json.action?.toToken,
    transactionRequest: {
      to: tx.to as `0x${string}`,
      data: tx.data as `0x${string}`,
      value: tx.value,
      chainId: tx.chainId ?? q.fromChainId,
      gasLimit: tx.gasLimit,
    },
    approveAddress: spender as `0x${string}`,
    tool: json.tool ?? 'lifi',
  };
}

export async function erc20Allowance(
  chainId: number,
  token: `0x${string}`,
  owner: `0x${string}`,
  spender: `0x${string}`,
): Promise<bigint> {
  const chain = chainById(chainId);
  if (!chain) throw new Error(`Unsupported chain ${chainId}`);
  const client = createPublicClient({ chain, transport: http(rpcUrlFor(chainId)) });
  return (await client.readContract({
    address: token,
    abi: erc20Abi,
    functionName: 'allowance',
    args: [owner, spender],
  } as never)) as bigint;
}

export function approvalCalldata(spender: `0x${string}`): `0x${string}` {
  return encodeFunctionData({
    abi: erc20Abi,
    functionName: 'approve',
    args: [spender, maxUint256],
  });
}

export { toCaip19 };
