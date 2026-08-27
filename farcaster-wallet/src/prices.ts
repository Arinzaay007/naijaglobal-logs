/**
 * prices.ts — keyless token metadata/pricing via LI.FI's public token index,
 * with an onchain ERC-20 fallback. No API keys; degrades to "unknown token".
 */
import { createPublicClient, erc20Abi, formatUnits, http } from 'viem';
import { chainById, rpcUrlFor } from './chains';

export interface TokenMeta {
  chainId: number;
  address: `0x${string}`;
  symbol: string;
  name: string;
  decimals: number;
  logoURI?: string;
  priceUSD?: number;
}

interface LifiTokenEntry {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  priceUSD?: string;
  logoURI?: string;
  chainId: number;
}

let lifiTokenCache: { fetchedAt: number; byChainToken: Map<string, LifiTokenEntry> } | null = null;
const CACHE_TTL_MS = 5 * 60 * 1000;

async function loadLifiTokens(): Promise<Map<string, LifiTokenEntry>> {
  if (lifiTokenCache && Date.now() - lifiTokenCache.fetchedAt < CACHE_TTL_MS) {
    return lifiTokenCache.byChainToken;
  }
  const res = await fetch('https://li.quest/v1/tokens');
  if (!res.ok) throw new Error(`LI.FI tokens fetch failed: ${res.status}`);
  const data = (await res.json()) as { tokens: Record<string, LifiTokenEntry[]> };
  const map = new Map<string, LifiTokenEntry>();
  for (const list of Object.values(data.tokens || {})) {
    for (const t of list) {
      map.set(`${t.chainId}:${t.address.toLowerCase()}`, t);
    }
  }
  lifiTokenCache = { fetchedAt: Date.now(), byChainToken: map };
  return map;
}

/** Metadata for a token: LI.FI index first, onchain ERC-20 fallback. */
export async function getTokenMeta(chainId: number, address: `0x${string}`): Promise<TokenMeta> {
  try {
    const tokens = await loadLifiTokens();
    const hit = tokens.get(`${chainId}:${address.toLowerCase()}`);
    if (hit) {
      return {
        chainId,
        address,
        symbol: hit.symbol,
        name: hit.name,
        decimals: hit.decimals,
        logoURI: hit.logoURI,
        priceUSD: hit.priceUSD ? Number(hit.priceUSD) : undefined,
      };
    }
  } catch {
    // fall through to onchain
  }

  const chain = chainById(chainId);
  if (!chain) throw new Error(`Unsupported chain ${chainId}`);
  const client = createPublicClient({ chain, transport: http(rpcUrlFor(chainId)) });
  const [symbol, name, decimals] = await Promise.all([
    (client.readContract({ address, abi: erc20Abi, functionName: 'symbol' } as never) as Promise<string>).catch(() => '???'),
    (client.readContract({ address, abi: erc20Abi, functionName: 'name' } as never) as Promise<string>).catch(() => 'Unknown Token'),
    (client.readContract({ address, abi: erc20Abi, functionName: 'decimals' } as never) as Promise<number>).catch(() => 18),
  ]);
  return { chainId, address, symbol, name, decimals };
}

export interface NativePrice {
  symbol: string;
  priceUSD?: number;
}

const NATIVE_LIFI_LOOKUP: Record<number, string> = {
  56: '56:0x0000000000000000000000000000000000000000', // BNB
};
const WETH_MAINNET = '1:0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'; // ETH proxy

/** Price of a chain's native currency via a well-known reference token. */
export async function getNativePrice(chainId: number, symbol: string): Promise<NativePrice> {
  try {
    const tokens = await loadLifiTokens();
    const lookup = NATIVE_LIFI_LOOKUP[chainId] ?? WETH_MAINNET;
    const hit = tokens.get(lookup.toLowerCase());
    if (hit?.priceUSD) return { symbol, priceUSD: Number(hit.priceUSD) };
  } catch {
    // ignore
  }
  return { symbol };
}

export function usd(value: number | undefined): string {
  if (value === undefined || !isFinite(value)) return '—';
  return value.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
}

export function tokenAmount(raw: bigint, decimals: number, maxDisplay = 6): string {
  const s = formatUnits(raw, decimals);
  const n = Number(s);
  if (!isFinite(n)) return s;
  if (n === 0) return '0';
  if (n < 0.000001) return '<0.000001';
  return n.toLocaleString(undefined, { maximumFractionDigits: maxDisplay });
}
