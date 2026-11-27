import { timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';
import { createAccessToken } from '@/lib/access-token';

export const runtime = 'nodejs';

function matchesAccessCode(value: string, configuredCode: string): boolean {
  const provided = Buffer.from(value.trim());
  const expected = Buffer.from(configuredCode.trim());
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

export async function POST(request: Request) {
  const configuredCode = process.env.ADMIN_PASSWORD?.trim();

  if (!configuredCode || !process.env.AUTH_SECRET) {
    return NextResponse.json(
      { error: 'Le code d’accès n’est pas encore configuré.' },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null);
  if (typeof body?.code !== 'string' || !body.code.trim()) {
    return NextResponse.json({ error: 'Code invalide.' }, { status: 400 });
  }

  if (!matchesAccessCode(body.code, configuredCode)) {
    return NextResponse.json(
      { error: 'Ce code ne correspond pas à votre invitation.' },
      { status: 401 },
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set('sip_read_access', createAccessToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });

  return response;
}
