import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { accessSessionSeconds, createAccessToken, getLibraryAccessCode } from '@/lib/access-token';

export const runtime = 'nodejs';

const headers = { 'Cache-Control': 'private, no-store' };

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const code = typeof body?.code === 'string' ? body.code.trim() : '';
  if (!code) {
    return NextResponse.json({ error: 'Entrez le code de la bibliothèque.' }, { status: 400, headers });
  }

  try {
    const expected = Buffer.from(getLibraryAccessCode());
    const provided = Buffer.from(code);
    if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
      return NextResponse.json({ error: 'Le code de la bibliothèque est incorrect.' }, { status: 401, headers });
    }

    const response = NextResponse.json({ ok: true }, { headers });
    response.cookies.set('sip_read_access', createAccessToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: accessSessionSeconds,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: 'La validation du code est momentanément indisponible.' },
      { status: 503, headers },
    );
  }
}
