import { NextRequest, NextResponse } from 'next/server';
import { verifyAccessToken } from '@/lib/access-token';
import { privateBookBucket, privateBookPrefix } from '@/lib/private-book';
import { getSupabaseServerClient } from '@/lib/supabase-server';

export const runtime = 'nodejs';

const headers = { 'Cache-Control': 'private, no-store' };
const bookIdPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    if (!verifyAccessToken(request.cookies.get('sip_read_access')?.value)) {
      return NextResponse.json({ error: 'Accès requis.' }, { status: 401, headers });
    }

    if (!bookIdPattern.test(params.id)) {
      return NextResponse.json({ error: 'Livre introuvable.' }, { status: 404, headers });
    }

    const supabase = getSupabaseServerClient();
    const { data: book, error: bookError } = await supabase
      .from('event_books')
      .select('reader_url')
      .eq('id', params.id)
      .eq('is_published', true)
      .maybeSingle();

    if (bookError) throw bookError;

    const readerUrl = book?.reader_url;
    const path = readerUrl?.startsWith(privateBookPrefix)
      ? readerUrl.slice(privateBookPrefix.length)
      : '';

    if (!path.toLowerCase().endsWith('.pdf') || path.split('/').some((part: string) => !part || part === '.' || part === '..')) {
      return NextResponse.json({ error: 'PDF introuvable.' }, { status: 404, headers });
    }

    const { data: pdf, error } = await supabase.storage.from(privateBookBucket).download(path);
    if (error) throw error;

    return new NextResponse(pdf.stream(), {
      headers: {
        ...headers,
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'inline',
        'Content-Length': String(pdf.size),
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Le PDF est momentanément indisponible.' }, { status: 503, headers });
  }
}
