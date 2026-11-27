import { NextResponse } from 'next/server';
import { hasInvitationSession } from '@/lib/invitation-session';
import { getSupabaseServerClient } from '@/lib/supabase-server';

export async function POST(request: Request) {
  if (!hasInvitationSession()) {
    return NextResponse.json({ error: 'Votre invitation est requise.' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (name.length > 100 || !message || message.length > 2000) {
    return NextResponse.json({ error: 'Saisissez un avis de 1 à 2 000 caractères.' }, { status: 400 });
  }

  try {
    const { error } = await getSupabaseServerClient().from('event_feedback').insert({ name: name || null, message });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Impossible d’envoyer votre avis pour le moment.' }, { status: 503 });
  }
}
