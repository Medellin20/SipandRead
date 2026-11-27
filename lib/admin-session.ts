import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

export const adminCookie = 'sip_read_admin';
export const adminSessionSeconds = 60 * 60 * 8;

export function getAdminPassword() {
  const password = process.env.SIP_READ_ADMIN_PASSWORD?.trim();
  if (!process.env.AUTH_SECRET || !password || password === process.env.ADMIN_PASSWORD?.trim()) return null;
  return password;
}

export function matchesAdminPassword(value: string, password: string) {
  const provided = Buffer.from(value.trim());
  const expected = Buffer.from(password);
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

function sign(payload: string, password: string) {
  return createHmac('sha256', process.env.AUTH_SECRET!)
    .update(JSON.stringify([adminCookie, password, payload]))
    .digest('base64url');
}

export function createAdminSession(password: string) {
  const payload = `${Math.floor(Date.now() / 1000) + adminSessionSeconds}.${randomUUID()}`;
  return `${payload}.${sign(payload, password)}`;
}

export function hasAdminSession() {
  const password = getAdminPassword();
  const token = cookies().get(adminCookie)?.value;
  if (!password || !token) return false;

  const [expiry, nonce, signature, extra] = token.split('.');
  if (extra !== undefined || !nonce || !signature || !/^\d+$/.test(expiry) || Number(expiry) <= Date.now() / 1000) return false;

  return matchesAdminPassword(signature, sign(`${expiry}.${nonce}`, password));
}
