import { NextResponse } from 'next/server';
import { verifyAccessToken } from '@/lib/access-token';
import { getSupabaseServerClient } from '@/lib/supabase-server';
import { privateBookPrefix } from '@/lib/private-book';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const cookieHeader = request.headers.get('cookie') ?? '';
  const accessCookie = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('sip_read_access='));
  const token = accessCookie?.split('=').slice(1).join('=');

  try {
    if (!verifyAccessToken(token)) {
      return NextResponse.json({ error: 'Accès requis.' }, { status: 401 });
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
        { status: 503 },
      );
    }

    const books = (data ?? []).map((book) => ({
      ...book,
      reader_url: book.reader_url?.startsWith(privateBookPrefix)
        ? `/api/content/${book.id}/pdf`
        : book.reader_url,
    }));

    return NextResponse.json({ books }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch {
    return NextResponse.json(
      { error: 'La bibliothèque est momentanément indisponible.' },
      { status: 503 },
    );
  }
}
