import { readSponsors } from '@/lib/event-data';
import { eventPanel } from '@/lib/event-forms';
import { getSupabaseServerClient } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Sponsors & partenaires | Sip & Read' };

export default async function PartnersPage() {
  const sponsors = await Promise.resolve()
    .then(() => readSponsors(getSupabaseServerClient()))
    .catch(() => null);

  return (
    <section className="mx-auto max-w-6xl px-6 pb-20 pt-32 sm:px-10">
      <h1 className="mb-9 font-display text-4xl text-ivory sm:text-6xl">Sponsors &amp; partenaires</h1>
      {sponsors?.length ? (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {sponsors.map(({ id, name, logo, activity }) => (
            <li key={id} className={eventPanel + ' min-w-0 text-center'}>
              {/* Logos occupy a light surface so transparent logos in dark colors remain visible. */}
              <img src={logo} alt="" loading="lazy" className="h-24 w-full rounded bg-white object-contain p-2" />
              <h2 className="mt-4 break-words font-semibold text-ivory">{name}</h2>
              {activity && <p className="mt-2 break-words text-sm leading-relaxed text-soft-text">{activity}</p>}
            </li>
          ))}
        </ul>
      ) : <p className="text-soft-text">{sponsors ? 'Les sponsors et partenaires seront annoncés prochainement.' : 'La liste des partenaires est momentanément indisponible.'}</p>}
    </section>
  );
}
