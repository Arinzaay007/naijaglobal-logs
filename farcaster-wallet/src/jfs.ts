/**
 * jfs.ts — JSON Farcaster Signature (used for silently_sign_manifest).
 *
 * A JFS is `<base64url(header)>.<base64url(payload)>` signed with the account
 * key via EIP-191, with the raw 65-byte signature base64url-encoded. The
 * header carries { fid, type: 'custody', key } — the fid comes from the
 * client's auth JWT when available.
 */
import { getAccount } from './keystore';

function b64url(input: string | Uint8Array): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function signManifest(domain: string, fid?: number): Promise<{
  header: string;
  payload: string;
  signature: string;
}> {
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) {
    throw new Error(`Invalid domain: ${domain}`);
  }
  const account = getAccount();
  const header = b64url(
    JSON.stringify({
      ...(fid !== undefined ? { fid } : {}),
      type: 'custody',
      key: account.address,
    }),
  );
  const payload = b64url(JSON.stringify({ domain }));
  const signatureHex = await account.signMessage({ message: `${header}.${payload}` });
  const hex = signatureHex.slice(2);
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return { header, payload, signature: b64url(bytes) };
}
