import { getSupabaseServerClient } from '@/lib/supabase-server';

export const sponsorLogoBucket = 'event-sponsor-logos';
export const sponsorActivityMaxLength = 180;

export const contactFields = [
  { key: 'email', label: 'Adresse e-mail', type: 'email' },
  { key: 'phone', label: 'Téléphone', type: 'tel' },
  { key: 'whatsapp', label: 'WhatsApp (numéro international)', type: 'tel' },
  { key: 'address', label: 'Adresse', type: 'text' },
  { key: 'instagram', label: 'Lien Instagram', type: 'url' },
] as const;

export type EventContacts = Record<(typeof contactFields)[number]['key'], string | null>;

export async function readContacts(supabase: ReturnType<typeof getSupabaseServerClient>) {
  const { data, error } = await supabase.from('event_contacts')
    .select('email, phone, whatsapp, address, instagram').eq('id', true).maybeSingle<EventContacts>();
  if (error) throw error;
  return data;
}

export async function readSponsors(supabase: ReturnType<typeof getSupabaseServerClient>) {
  const sponsors = supabase.from('event_sponsors');
  const result = await sponsors.select('id, name, logo_path, activity').order('created_at');
  let data = result.data;

  if (result.error?.code === '42703') {
    const previous = await sponsors.select('id, name, logo_path').order('created_at');
    if (previous.error) throw previous.error;
    data = previous.data.map((sponsor) => ({ ...sponsor, activity: null }));
  } else if (result.error) {
    throw result.error;
  }

  return (data ?? []).map(({ id, name, logo_path, activity }) => ({
    id, name, activity, logo: supabase.storage.from(sponsorLogoBucket).getPublicUrl(logo_path).data.publicUrl,
  }));
}
