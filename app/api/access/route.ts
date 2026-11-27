import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { accessSessionSeconds, createAccessToken } from '@/lib/access-token';
import { getSupabaseServerClient } from '@/lib/supabase-server';

export const runtime = 'nodejs';

const headers = { 'Cache-Control': 'private, no-store' };

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const code = typeof body?.code === 'string' ? body.code.trim().toUpperCase() : '';
  if (!/^(?:[0-9A-F]{32}|[0-9A-F]{8}(?:-[0-9A-F]{8}){3})$/.test(code)) {
    return NextResponse.json({ error: 'Code de confirmation invalide.' }, { status: 400, headers });
  }

  try {
    const codeHash = createHash('sha256').update(code.replaceAll('-', '')).digest('hex');
    const response = NextResponse.json({ ok: true }, { headers });
    response.cookies.set('sip_read_access', createAccessToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: accessSessionSeconds,
    });

    const { data, error } = await getSupabaseServerClient()
      .from('library_confirmation_codes')
      .update({ used_at: new Date().toISOString() })
      .eq('code_hash', codeHash)
      .is('used_at', null)
      .select('code_hash');

    if (error) throw error;
    if (data?.length !== 1 || data[0].code_hash !== codeHash) {
      return NextResponse.json(
        { error: 'Ce code est incorrect ou a déjà été utilisé.' },
        { status: 401, headers },
      );
    }

    return response;
  } catch {
    return NextResponse.json(
      { error: 'La validation du code est momentanément indisponible.' },
      { status: 503, headers },
    );
  }
}
