import { cache } from 'react';
import { getSupabaseServerClient } from '@/lib/supabase-server';

export const sponsorLogoBucket = 'event-sponsor-logos';
export const sponsorActivityMaxLength = 180;
export const sponsorDisplayOrderMax = 9999;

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

export const loadEventContacts = cache(() => {
  return Promise.resolve()
    .then(() => readContacts(getSupabaseServerClient()))
    .then((contacts) => ({ contacts, unavailable: false }), () => ({ contacts: null, unavailable: true }));

});

export function contactEntries(contacts: EventContacts | null) {
  return contacts ? [
    { label: 'E-mail', value: contacts.email, href: contacts.email ? `mailto:${contacts.email}` : null },
    { label: 'Téléphone', value: contacts.phone, href: contacts.phone ? `tel:${contacts.phone.replace(/[^+\d]/g, '')}` : null },
    { label: 'WhatsApp', value: contacts.whatsapp, href: contacts.whatsapp ? `https://wa.me/${contacts.whatsapp.replace(/\D/g, '')}` : null },
    { label: 'Adresse', value: contacts.address, href: null },
    { label: 'Instagram', value: contacts.instagram ? 'Voir notre profil' : null, href: contacts.instagram },
  ].filter(({ value }) => value) : [];
}

export async function readSponsors(supabase: ReturnType<typeof getSupabaseServerClient>) {
  const sponsors = supabase.from('event_sponsors');
  const ordered = await sponsors.select('id, name, logo_path, activity, display_order')
    .order('display_order', { nullsFirst: false }).order('created_at').order('id');
  if (ordered.error && ordered.error.code !== '42703') throw ordered.error;

  let data = ordered.data;
  if (ordered.error) {
    const previous = await sponsors.select('id, name, logo_path, activity').order('created_at').order('id');
    if (previous.error?.code === '42703') {
      const original = await sponsors.select('id, name, logo_path').order('created_at').order('id');
      if (original.error) throw original.error;
      data = original.data.map((sponsor) => ({ ...sponsor, activity: null, display_order: null }));
    } else {
      if (previous.error) throw previous.error;
      data = previous.data.map((sponsor) => ({ ...sponsor, display_order: null }));
    }
  }

  return (data ?? []).map(({ id, name, logo_path, activity, display_order }) => ({
    id, name, activity, displayOrder: display_order,
    logo: supabase.storage.from(sponsorLogoBucket).getPublicUrl(logo_path).data.publicUrl,
  }));
}
