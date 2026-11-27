import { NextResponse } from 'next/server';
import { hasInvitationSession } from '@/lib/invitation-session';
import { getSupabaseServerClient } from '@/lib/supabase-server';
import { privateBookPrefix } from '@/lib/private-book';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'private, no-store' };

export async function GET() {
  try {
    if (!hasInvitationSession()) {
      return NextResponse.json({ error: 'Accès requis.' }, { status: 401, headers });
    }

    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from('event_books')
      .select('id, title, author, description, cover_label, cover_color, reader_url')
      .eq('is_published', true)
      .order('created_at', { ascending: true });

    if (error) {
      return NextResponse.json(
        { error: 'La bibliothèque est momentanément indisponible.' },
        { status: 503, headers },
      );
    }

    const books = (data ?? []).map((book) => ({
      ...book,
      reader_url: book.reader_url?.startsWith(privateBookPrefix)
        ? `/api/content/${book.id}/pdf`
        : book.reader_url,
    }));

    return NextResponse.json({ books }, { headers });
  } catch {
    return NextResponse.json(
      { error: 'La bibliothèque est momentanément indisponible.' },
      { status: 503, headers },
    );
  }
}
