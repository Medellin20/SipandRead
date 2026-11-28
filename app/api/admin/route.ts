import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { NextRequest, NextResponse } from 'next/server';
import { adminCookie, adminSessionSeconds, createAdminSession, getAdminPassword, hasAdminSession, matchesAdminPassword } from '@/lib/admin-session';
import { contactFields, sponsorActivityMaxLength, sponsorDisplayOrderMax, sponsorLogoBucket } from '@/lib/event-data';
import { privateBookBucket, privateBookPrefix } from '@/lib/private-book';
import { getSupabaseServerClient } from '@/lib/supabase-server';

const sessionOptions = {
  httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/',
};

const bookDetails = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(160),
  author: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(2000),
});

const sponsorActivity = z.string().trim().max(sponsorActivityMaxLength)
  .transform((value) => value || null);

const sponsorDisplayOrder = z.union([
  z.literal('').transform(() => null),
  z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(1).max(sponsorDisplayOrderMax)),
]);

const invalidSponsorDisplayOrder = `Indiquez un ordre d’affichage entier entre 1 et ${sponsorDisplayOrderMax}.`;

const logoFormats: Record<string, { extension: string; matches: (head: Buffer) => boolean }> = {
  'image/png': { extension: 'png', matches: (head) => head.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
  'image/jpeg': { extension: 'jpg', matches: (head) => head.subarray(0, 3).equals(Buffer.from([255, 216, 255])) },
  'image/webp': { extension: 'webp', matches: (head) => head.toString('ascii', 0, 4) === 'RIFF' && head.toString('ascii', 8, 12) === 'WEBP' },
};

function failure(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (origin && origin !== request.nextUrl.origin && origin !== `https://${host}` && origin !== `http://${host}`) {
    return failure('Origine de la requête invalide.', 403);
  }

  const action = request.nextUrl.searchParams.get('action');
  if (action === 'login') {
    const password = getAdminPassword();
    if (!password) return failure('L’accès administrateur n’est pas encore configuré.', 503);
    const body = await request.json().catch(() => null);
    if (typeof body?.password !== 'string' || !matchesAdminPassword(body.password, password)) {
      return failure('Mot de passe incorrect.', 401);
    }
    const response = NextResponse.json({ ok: true });
    response.cookies.set(adminCookie, createAdminSession(password), { ...sessionOptions, maxAge: adminSessionSeconds });
    return response;
  }

  if (!hasAdminSession()) return failure('Connectez-vous à l’espace admin.', 401);
  if (action === 'logout') {
    const response = NextResponse.json({ ok: true });
    response.cookies.set(adminCookie, '', { ...sessionOptions, maxAge: 0 });
    return response;
  }

  try {
    const supabase = getSupabaseServerClient();

    if (action === 'sponsor' || action === 'sponsor-edit') {
      const editing = action === 'sponsor-edit';
      const form = await request.formData().catch(() => null);
      if (!form) return failure('Formulaire partenaire invalide.');

      const name = z.string().trim().min(1).max(120).safeParse(form.get('name'));
      if (!name.success) return failure('Indiquez un nom de 120 caractères maximum.');
      const id = z.string().uuid().safeParse(form.get('id'));
      if (editing && !id.success) return failure('Partenaire invalide.');

      const activity = sponsorActivity.safeParse(editing ? '' : form.get('activity') ?? '');
      const displayOrder = sponsorDisplayOrder.safeParse(editing ? '' : form.get('displayOrder') ?? '');
      if (!displayOrder.success) return failure(invalidSponsorDisplayOrder);
      if (!activity.success) return failure(`L’activité doit faire ${sponsorActivityMaxLength} caractères maximum.`);

      const logo = form.get('logo');
      const hasLogo = logo !== null && typeof logo !== 'string' && (logo.size > 0 || logo.name !== '');
      if (typeof logo === 'string' || (!hasLogo && !editing)) {
        return failure('Choisissez un logo de 2 Mo maximum.');
      }

      const bucket = supabase.storage.from(sponsorLogoBucket);
      let path: string | undefined;
      if (hasLogo) {
        if (logo.size === 0 || logo.size > 2 * 1024 * 1024) {
          return failure('Choisissez un logo de 2 Mo maximum.');
        }
        const format = Object.hasOwn(logoFormats, logo.type) ? logoFormats[logo.type] : undefined;
        if (!format || !format.matches(Buffer.from(await logo.slice(0, 12).arrayBuffer()))) {
          return failure('Choisissez une image PNG, JPEG ou WebP.');
        }
        path = `${randomUUID()}.${format.extension}`;
        const upload = await bucket.upload(path, logo, { contentType: logo.type });
        if (upload.error) throw upload.error;
      }

      const values = {
        name: name.data,
        ...(path ? { logo_path: path } : {}),
        ...(activity.data ? { activity: activity.data } : {}),
        ...(displayOrder.data !== null ? { display_order: displayOrder.data } : {}),
      };
      const sponsors = supabase.from('event_sponsors');
      const { data, error } = id.success && editing
        ? await sponsors.update(values).eq('id', id.data).select('id').maybeSingle()
        : await sponsors.insert(values);
      if (error) {
        if (path && /^[0-9A-Z]{5}$/.test(error.code)) await bucket.remove([path]);
        throw error;
      }
      if (editing && !data) {
        if (path) await bucket.remove([path]);
        return failure('Partenaire introuvable.', 404);
      }
      return NextResponse.json({ ok: true });
    }

    if (action === 'sponsor-activity') {
      const body = await request.json().catch(() => null);
      const result = z.object({ id: z.string().uuid(), activity: sponsorActivity }).safeParse(body);
      if (!result.success) return failure(`Vérifiez le partenaire et limitez l’activité à ${sponsorActivityMaxLength} caractères.`);

      const { id, activity } = result.data;
      const { data, error } = await supabase.from('event_sponsors')
        .update({ activity }).eq('id', id).select('id').maybeSingle();
      if (error) throw error;
      if (!data) return failure('Partenaire introuvable.', 404);
      return NextResponse.json({ ok: true });
    }

    if (action === 'sponsor-order') {
      const body = await request.json().catch(() => null);
      const id = z.string().uuid().safeParse(body?.id);
      if (!id.success) return failure('Partenaire invalide.');
      const displayOrder = sponsorDisplayOrder.safeParse(body?.displayOrder);
      if (!displayOrder.success) return failure(invalidSponsorDisplayOrder);

      const { data, error } = await supabase.from('event_sponsors')
        .update({ display_order: displayOrder.data }).eq('id', id.data).select('id');
      if (error) throw error;
      if (data.length !== 1) return failure('Partenaire introuvable.', 404);
      return NextResponse.json({ ok: true });
    }

    if (action === 'contacts') {
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== 'object' || Array.isArray(body)) return failure('Coordonnées invalides.');
      const contacts: Record<string, string | null> = {};
      for (const { key, label } of contactFields) {
        const value = body[key];
        if (typeof value !== 'string' || value.length > 300) return failure(`${label} est invalide.`);
        contacts[key] = value.trim() || null;
      }
      if (contacts.email && !z.string().email().safeParse(contacts.email).success) return failure('Adresse e-mail invalide.');
      const phonePattern = /^\+?[\d ().-]{5,25}$/;
      if (contacts.phone && (!phonePattern.test(contacts.phone) || contacts.phone.replace(/\D/g, '').length < 5)) return failure('Numéro de téléphone invalide.');
      if (contacts.whatsapp && !/^\+[1-9]\d{6,14}$/.test(contacts.whatsapp.replace(/[ ().-]/g, ''))) {
        return failure('Indiquez le numéro WhatsApp avec l’indicatif international, précédé de +.');
      }
      if (contacts.instagram) {
        const link = z.string().url().safeParse(contacts.instagram).success ? new URL(contacts.instagram) : null;
        if (!link || link.protocol !== 'https:' || !['instagram.com', 'www.instagram.com'].includes(link.host) || link.username || link.password) {
          return failure('Saisissez un lien Instagram en HTTPS.');
        }
      }
      const { error } = await supabase.from('event_contacts').upsert({ ...contacts, id: true });
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }

    const bucket = supabase.storage.from(privateBookBucket);
    if (action === 'book-upload') {
      const id = randomUUID();
      const { data, error } = await bucket.createSignedUploadUrl(`admin/${id}.pdf`);
      if (error) throw error;
      return NextResponse.json({ id, uploadUrl: data.signedUrl });
    }

    if (action === 'book-publish') {
      const parsed = bookDetails.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return failure('Renseignez le titre, l’auteur et la description.');
      const { id, title, author, description } = parsed.data;
      const path = `admin/${id}.pdf`;
      const readerUrl = privateBookPrefix + path;

      const { data: existing, error: lookupError } = await supabase.from('event_books')
        .select('reader_url').eq('id', id).maybeSingle();
      if (lookupError) throw lookupError;
      if (existing?.reader_url === readerUrl) return NextResponse.json({ ok: true });
      if (existing) return failure('Ce livre existe déjà.', 409);

      const { data, error } = await bucket.list('admin', { search: `${id}.pdf`, limit: 1 });
      if (error) throw error;
      const pdf = data.find((file) => file.name === `${id}.pdf`);
      if (!pdf || pdf.metadata?.mimetype !== 'application/pdf' || !(pdf.metadata.size > 0 && pdf.metadata.size <= 50 * 1024 * 1024)) {
        return failure('Le PDF doit être envoyé et peser 50 Mo maximum.');
      }
      const signed = await bucket.createSignedUrl(path, 60);
      if (signed.error) throw signed.error;
      const check = await fetch(signed.data.signedUrl, {
        headers: { Range: 'bytes=0-4' },
        cache: 'no-store',
        signal: AbortSignal.timeout(10_000),
      });
      const stream = check.body?.getReader();
      if (!check.ok || !stream) throw new Error('PDF unavailable');
      let header = Buffer.alloc(0);
      try {
        while (header.length < 5) {
          const part = await stream.read();
          if (part.done) break;
          header = Buffer.concat([header, Buffer.from(part.value.subarray(0, 5 - header.length))]);
        }
      } finally {
        void stream.cancel().catch(() => {});
      }
      if (header.toString('ascii') !== '%PDF-') return failure('Le fichier envoyé doit être un PDF.');

      const result = await supabase.from('event_books').upsert({
        id, title, author, description,
        cover_label: title.length > 42 ? `${title.slice(0, 39).trimEnd()}…` : title,
        cover_color: '#2563EB',
        reader_url: readerUrl, is_published: true,
      }, { onConflict: 'id', ignoreDuplicates: true });
      if (result.error?.code === '23505') return failure('Un livre porte déjà ce titre.', 409);
      if (result.error) throw result.error;
      return NextResponse.json({ ok: true });
    }

    return failure('Action inconnue.', 404);
  } catch {
    return failure('Impossible d’enregistrer pour le moment. Réessayez dans un instant.', 503);
  }
}
