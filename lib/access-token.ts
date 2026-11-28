import 'server-only';

import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

export const accessSessionSeconds = 60 * 60 * 24 * 30;

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error('AUTH_SECRET is not configured');
  }
  return secret;
}

export function getLibraryAccessCode(): string {
  const code = process.env.SIP_READ_LIBRARY_ACCESS_CODE?.trim();
  if (!code || code === process.env.SIP_READ_ADMIN_PASSWORD?.trim() || code === process.env.ADMIN_PASSWORD?.trim()) {
    throw new Error('SIP_READ_LIBRARY_ACCESS_CODE must be configured separately from the admin password');
  }
  return code;
}

function sign(value: string): string {
  return createHmac('sha256', getSecret())
    .update(JSON.stringify(['sip-read-library', getLibraryAccessCode(), value]))
    .digest('base64url');
}

export function createAccessToken(): string {
  const expiresAt = Math.floor(Date.now() / 1000) + accessSessionSeconds;
  const payload = `${expiresAt}.${randomUUID()}`;
  return `${payload}.${sign(payload)}`;
}

export function verifyAccessToken(token: string | undefined): boolean {
  if (!token) return false;

  const parts = token.split('.');
  if (parts.length !== 3) return false;

  const [expiresAt, nonce, signature] = parts;
  const payload = `${expiresAt}.${nonce}`;
  const expectedSignature = sign(payload);
  const provided = Buffer.from(signature);
  const expected = Buffer.from(expectedSignature);

  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return false;
  }

  return Number(expiresAt) > Math.floor(Date.now() / 1000);
}
