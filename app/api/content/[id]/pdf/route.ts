import { NextRequest, NextResponse } from 'next/server';
import { verifyAccessToken } from '@/lib/access-token';
import { privateBookBucket, privateBookPrefix } from '@/lib/private-book';
import { getSupabaseServerClient } from '@/lib/supabase-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = {
  'Cache-Control': 'private, no-store',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
};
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

    const { data, error } = await supabase.storage.from(privateBookBucket).createSignedUrl(path, 60);
    if (error) throw error;

    const range = request.headers.get('range');
    const pdf = await fetch(data.signedUrl, {
      cache: 'no-store',
      redirect: 'error',
      headers: range && /^bytes=(?:[0-9]+-[0-9]*|-[0-9]+)$/.test(range) ? { Range: range } : undefined,
      signal: request.signal,
    });

    const responseHeaders = new Headers(headers);
    const contentRange = pdf.headers.get('content-range');
    if (contentRange) responseHeaders.set('Content-Range', contentRange);

    if (pdf.status === 416) {
      await pdf.body?.cancel();
      return new Response(null, { status: 416, headers: responseHeaders });
    }

    if (!pdf.ok || !pdf.body) {
      await pdf.body?.cancel();
      throw new Error('PDF unavailable');
    }

    responseHeaders.set('Content-Type', 'application/pdf');
    responseHeaders.set('Content-Disposition', 'inline; filename="livre.pdf"');
    const acceptRanges = pdf.headers.get('accept-ranges');
    if (acceptRanges === 'bytes') responseHeaders.set('Accept-Ranges', acceptRanges);
    const contentLength = pdf.headers.get('content-length');
    if (contentLength && !pdf.headers.has('content-encoding')) {
      responseHeaders.set('Content-Length', contentLength);
    }

    return new Response(pdf.body, { status: pdf.status, headers: responseHeaders });
  } catch {
    return NextResponse.json({ error: 'Le PDF est momentanément indisponible.' }, { status: 503, headers });
  }
}
