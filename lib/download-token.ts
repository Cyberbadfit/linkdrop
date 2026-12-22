import { createHmac, timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
import path from 'node:path';

const TOKEN_LIFETIME_SECONDS = 15 * 60;

export interface DownloadClaims {
  url: string;
  filename: string;
  expiresAt: number;
}

function signingKey(): string {
  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) throw new Error('RAPIDAPI_KEY is not configured.');
  return createHmac('sha256', apiKey).update('linkdrop-download-token-v1').digest('hex');
}

export function createDownloadToken(rawUrl: string): { token: string; filename: string } {
  const mediaUrl = new URL(rawUrl);
  if (mediaUrl.protocol !== 'https:') throw new Error('Only HTTPS media URLs are supported.');
  const filename = path.basename(mediaUrl.pathname).replace(/[^a-zA-Z0-9._-]/g, '_') || 'linkdrop-media';
  const claims: DownloadClaims = {
    url: mediaUrl.href,
    filename,
    expiresAt: Math.floor(Date.now() / 1000) + TOKEN_LIFETIME_SECONDS,
  };
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
  const signature = createHmac('sha256', signingKey()).update(payload).digest('base64url');
  return { token: `${payload}.${signature}`, filename };
}

export function readDownloadToken(token: string): DownloadClaims | null {
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined) return null;
  try {
    const expected = createHmac('sha256', signingKey()).update(payload).digest('base64url');
    const expectedBytes = Buffer.from(expected);
    const suppliedBytes = Buffer.from(signature);
    if (expectedBytes.length !== suppliedBytes.length || !timingSafeEqual(expectedBytes, suppliedBytes)) return null;
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as Partial<DownloadClaims>;
    const mediaUrl = typeof claims.url === 'string' ? new URL(claims.url) : null;
    if (!mediaUrl || mediaUrl.protocol !== 'https:' || typeof claims.filename !== 'string' ||
      typeof claims.expiresAt !== 'number' || claims.expiresAt < Math.floor(Date.now() / 1000)) return null;
    return claims as DownloadClaims;
  } catch {
    return null;
  }
}
