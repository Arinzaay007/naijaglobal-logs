/**
 * keystore.ts — encrypted key vault.
 *
 * - One account per wallet (single EOA), from a BIP-39 mnemonic (12/24 words)
 *   or an imported raw private key (same envelope, kind='rawkey').
 * - At rest: AES-GCM-256 with a key derived via PBKDF2-SHA256 @ 600k iters.
 *   localStorage only ever holds { version, ct, salt, iv, address }.
 * - The unlocked secret lives in module memory only and is dropped on lock().
 */
import {
  generateMnemonic,
  mnemonicToAccount,
  privateKeyToAccount,
  english,
  HDAccount,
  PrivateKeyAccount,
} from 'viem/accounts';
import { isHex, toHex } from 'viem';

const STORAGE_KEY = 'fcwallet.vault.v1';
const PBKDF2_ITERATIONS = 600_000;

interface VaultEnvelope {
  version: 1;
  /** 'mnemonic' or 'rawkey' */
  kind: 'mnemonic' | 'rawkey';
  /** base64 AES-GCM ciphertext of the secret (mnemonic phrase or 0x-prefixed key) */
  ct: string;
  /** base64 PBKDF2 salt */
  salt: string;
  /** base64 AES-GCM IV */
  iv: string;
  /** derived address, safe to keep in the clear for display while locked */
  address: `0x${string}`;
}

let unlockedSecret: string | null = null;
let cachedAccount: HDAccount | PrivateKeyAccount | null = null;

function b64encode(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function b64decode(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
    'deriveKey',
  ]);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export function hasVault(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function vaultSummary(): { address: `0x${string}`; kind: VaultEnvelope['kind'] } | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const env = JSON.parse(raw) as VaultEnvelope;
    return { address: env.address, kind: env.kind };
  } catch {
    return null;
  }
}

/** True if a plaintext secret appears anywhere in localStorage (must always be false). */
export function storageHasPlaintextSecret(): boolean {
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)!;
    const value = localStorage.getItem(key) || '';
    if (/\b(0x[0-9a-fA-F]{64})\b/.test(value)) return true;
    const words = value.trim().split(/\s+/);
    if (words.length >= 12 && words.every((w) => english.includes(w as never))) return true;
  }
  return false;
}

function secretToAccount(secret: string, kind: VaultEnvelope['kind']): HDAccount | PrivateKeyAccount {
  if (kind === 'rawkey') {
    if (!isHex(secret) || secret.length !== 66) throw new Error('Invalid private key');
    return privateKeyToAccount(secret as `0x${string}`);
  }
  const words = secret.trim().split(/\s+/);
  if (words.length !== 12 && words.length !== 24) throw new Error('Mnemonic must be 12 or 24 words');
  return mnemonicToAccount(secret.trim());
}

export async function createVault(
  secret: string,
  kind: VaultEnvelope['kind'],
  password: string,
): Promise<`0x${string}`> {
  const account = secretToAccount(secret, kind);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const ct = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    new TextEncoder().encode(secret),
  );
  const envelope: VaultEnvelope = {
    version: 1,
    kind,
    ct: b64encode(ct),
    salt: b64encode(salt),
    iv: b64encode(iv),
    address: account.address,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
  unlockedSecret = secret;
  cachedAccount = account;
  return account.address;
}

export async function unlock(password: string): Promise<`0x${string}`> {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) throw new Error('No wallet exists on this device');
  const env = JSON.parse(raw) as VaultEnvelope;
  const key = await deriveKey(password, b64decode(env.salt));
  try {
    const pt = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: b64decode(env.iv) as BufferSource },
      key,
      b64decode(env.ct) as BufferSource,
    );
    const secret = new TextDecoder().decode(pt);
    const account = secretToAccount(secret, env.kind);
    if (account.address.toLowerCase() !== env.address.toLowerCase()) {
      throw new Error('Integrity check failed');
    }
    unlockedSecret = secret;
    cachedAccount = account;
    return account.address;
  } catch (e) {
    if ((e as Error).name === 'OperationError') throw new Error('Wrong password');
    throw e;
  }
}

export function lock() {
  unlockedSecret = null;
  cachedAccount = null;
}

export function isUnlocked(): boolean {
  return cachedAccount !== null;
}

export function getAccount(): HDAccount | PrivateKeyAccount {
  if (!cachedAccount) throw new Error('Wallet is locked');
  return cachedAccount;
}

export function getSecretForReveal(): string {
  if (!unlockedSecret) throw new Error('Wallet is locked');
  return unlockedSecret;
}

export function exportRawPrivateKey(): `0x${string}` {
  const account = getAccount();
  const getHdKey = (account as HDAccount).getHdKey?.bind(account as HDAccount);
  if (getHdKey) {
    const key = getHdKey();
    if (key.privateKey) return toHex(key.privateKey);
  }
  if (unlockedSecret && isHex(unlockedSecret)) return unlockedSecret as `0x${string}`;
  throw new Error('Unable to export private key');
}

export function destroyVault() {
  localStorage.removeItem(STORAGE_KEY);
  lock();
}

export function newMnemonic(words: 12 | 24 = 12): string {
  return words === 12 ? generateMnemonic(english) : generateMnemonic(english, 256);
}
