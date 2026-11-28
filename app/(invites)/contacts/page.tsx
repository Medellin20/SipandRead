import { EventFeedback } from '@/components/event-feedback';
import { readContacts } from '@/lib/event-data';
import { eventPanel } from '@/lib/event-forms';
import { getSupabaseServerClient } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Contacts | Sip & Read' };

export default async function ContactsPage() {
  const result = await Promise.resolve()
    .then(() => readContacts(getSupabaseServerClient()))
    .then((contacts) => ({ contacts, unavailable: false }), () => ({ contacts: null, unavailable: true }));
  const { contacts } = result;
  const entries = contacts ? [
    { label: 'E-mail', value: contacts.email, href: contacts.email ? `mailto:${contacts.email}` : null },
    { label: 'Téléphone', value: contacts.phone, href: contacts.phone ? `tel:${contacts.phone.replace(/[^+\d]/g, '')}` : null },
    { label: 'WhatsApp', value: contacts.whatsapp, href: contacts.whatsapp ? `https://wa.me/${contacts.whatsapp.replace(/\D/g, '')}` : null },
    { label: 'Adresse', value: contacts.address, href: null },
    { label: 'Instagram', value: contacts.instagram ? 'Voir notre profil' : null, href: contacts.instagram },
  ].filter(({ value }) => value) : [];

  return (
    <section className="mx-auto max-w-6xl px-6 pb-20 pt-32 sm:px-10">
      <h1 className="mb-9 font-display text-4xl text-ivory sm:text-6xl">Contacts</h1>
      <div className="grid items-start gap-6 md:grid-cols-2">
        <section className={eventPanel}>
          <h2 className="font-display text-2xl text-ivory">Nos coordonnées</h2>
          {entries.length ? (
            <dl className="mt-5 space-y-4">
              {entries.map(({ label, value, href }) => (
                <div key={label}>
                  <dt className="text-sm text-soft-text">{label}</dt>
                  <dd className="whitespace-pre-line break-words text-ivory">
                    {href ? <a className="text-energy-light underline underline-offset-4 hover:text-white" href={href}>{value}</a> : value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : <p className="mt-3 text-soft-text">{result.unavailable ? 'Les coordonnées sont momentanément indisponibles.' : 'Les coordonnées seront ajoutées prochainement.'}</p>}
        </section>
        <EventFeedback />
      </div>
    </section>
  );
}
