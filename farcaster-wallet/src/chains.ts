/**
 * chains.ts — supported EVM chains, public RPC endpoints, helpers.
 *
 * The Farcaster client speaks of its own ApiChain names ('base', 'ethereum',
 * …) and CAIP-19 asset IDs (`eip155:8453/erc20:0x…`, `eip155:8453/native`).
 * We map those onto viem chains.
 */
import {
  mainnet,
  optimism,
  arbitrum,
  base,
  polygon,
  zora,
  bsc,
  avalanche,
  gnosis,
  blast,
  linea,
  scroll,
  mode,
  worldchain,
  unichain,
} from 'viem/chains';
import type { Chain } from 'viem';

export const SUPPORTED_CHAINS: Chain[] = [
  mainnet,
  base,
  optimism,
  arbitrum,
  polygon,
  zora,
  bsc,
  avalanche,
  gnosis,
  blast,
  linea,
  scroll,
  mode,
  worldchain,
  unichain,
];

export const DEFAULT_CHAIN = base;

/** Farcaster ApiChain name -> chainId */
export const API_CHAIN_TO_ID: Record<string, number> = {
  ethereum: 1,
  base: 8453,
  optimism: 10,
  arbitrum: 42161,
  polygon: 137,
  zora: 7777777,
  binance: 56,
  bsc: 56,
  avalanche: 43114,
  gnosis: 100,
  blast: 81457,
  linea: 59144,
  scroll: 534352,
  mode: 34443,
  worldchain: 480,
  unichain: 130,
  'base-sepolia': 84532,
  sepolia: 11155111,
};

export function chainById(chainId: number): Chain | undefined {
  if (chainId === 84532) {
    return { ...base, id: 84532, name: 'Base Sepolia', testnet: true } as Chain;
  }
  if (chainId === 11155111) {
    return { ...mainnet, id: 11155111, name: 'Sepolia', testnet: true } as Chain;
  }
  return SUPPORTED_CHAINS.find((c) => c.id === chainId);
}

export function rpcUrlFor(chainId: number): string {
  if (chainId === 84532) return 'https://sepolia.base.org';
  if (chainId === 11155111) return 'https://ethereum-sepolia-rpc.publicnode.com';
  const chain = chainById(chainId);
  const url = chain?.rpcUrls?.default?.http?.[0];
  if (!url) throw new Error(`No public RPC for chain ${chainId}`);
  return url;
}

export type ParsedAsset = {
  chainId: number;
  /** sentinel value for the native asset */
  address: `0x${string}`;
  isNative: boolean;
};

export const NATIVE_SENTINEL = '0x0000000000000000000000000000000000000000' as const;

/** Parse a CAIP-19 asset id like `eip155:8453/erc20:0x8335…02913` or `eip155:10/native`. */
export function parseCaip19(assetId: string): ParsedAsset {
  const m = assetId.match(/^eip155:(\d+)\/(erc20|native)(?::(0x[0-9a-fA-F]{40}))?$/);
  if (!m) throw new Error(`Unsupported asset id: ${assetId}`);
  const chainId = Number(m[1]);
  const isNative = m[2] === 'native';
  if (isNative) return { chainId, address: NATIVE_SENTINEL, isNative: true };
  if (!m[3]) throw new Error(`Missing contract address in asset id: ${assetId}`);
  return { chainId, address: m[3].toLowerCase() as `0x${string}`, isNative: false };
}

export function toCaip19(chainId: number, address: `0x${string}` | 'native'): string {
  if (address === 'native') return `eip155:${chainId}/native`;
  return `eip155:${chainId}/erc20:${address}`;
}

/** Resolve an ApiChain name (used by send intents) to a chain id. */
export function apiChainToId(name: string): number {
  const id = API_CHAIN_TO_ID[name.toLowerCase()];
  if (!id) throw new Error(`Unsupported chain: ${name}`);
  return id;
}
