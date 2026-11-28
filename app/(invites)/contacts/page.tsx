import { EventFeedback } from '@/components/event-feedback';
import { contactEntries, loadEventContacts } from '@/lib/event-data';
import { eventPanel } from '@/lib/event-forms';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Contacts | Sip & Read' };

export default async function ContactsPage() {
  const result = await loadEventContacts();
  const entries = contactEntries(result.contacts);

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
