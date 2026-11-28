import Image from 'next/image';
import Link from 'next/link';
import { AdminField, AdminForm, AdminLogin } from './admin-forms';
import { getAdminPassword, hasAdminSession } from '@/lib/admin-session';
import { contactFields, readContacts, readSponsors, sponsorActivityMaxLength, sponsorDisplayOrderMax } from '@/lib/event-data';
import { eventInput, eventPanel } from '@/lib/event-forms';
import { getSupabaseServerClient } from '@/lib/supabase-server';

export const metadata = { title: 'Administration | Sip & Read', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

async function readAdminData() {
  const supabase = getSupabaseServerClient();
  const [contacts, sponsors, books, feedback] = await Promise.all([
    readContacts(supabase),
    readSponsors(supabase),
    supabase.from('event_books').select('id, title, author, is_published').order('created_at', { ascending: false }),
    supabase.from('event_feedback').select('id, name, message, created_at').order('created_at', { ascending: false }),
  ]);
  if (books.error || feedback.error) throw new Error('Admin data unavailable');
  return { contacts, sponsors, books: books.data, feedback: feedback.data };
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Porto-Novo' });

export default async function AdminPage() {
  const signedIn = hasAdminSession();
  const data = signedIn ? await readAdminData().catch(() => null) : null;

  return (
    <main className="secret-page min-h-screen px-5 py-8 sm:px-10">
      <div className="page-content mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-ivory/15 pb-5">
          <Link href="/" className="flex items-center gap-3 text-sm text-energy-light hover:text-white">
            <Image src="/images/sip-read-logo.png" alt="" width={38} height={42} /> Retour à Sip &amp; Read
          </Link>
          {signedIn && <AdminForm action="logout" button="Se déconnecter" />}
        </header>
        <h1 className="mb-7 font-display text-4xl text-ivory sm:text-5xl">Administration</h1>

        {!signedIn ? (
          <div className={eventPanel + ' max-w-md'}>
            {getAdminPassword() ? <AdminLogin /> : <p role="status" className="text-soft-text">L’accès administrateur n’est pas encore configuré.</p>}
          </div>
        ) : !data ? (
          <p role="alert" className={eventPanel}>Les données administratives sont momentanément indisponibles.</p>
        ) : (
          <>
            <nav aria-label="Sections d’administration" className="mb-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-energy-light">
              <a href="#sponsors">Sponsors &amp; partenaires</a>
              <a href="#contacts">Coordonnées</a>
              <a href="#livres">Livres PDF</a>
              <a href="#avis">Avis reçus</a>
            </nav>
            <div className="grid items-start gap-6 md:grid-cols-2">
              <section id="sponsors" className={eventPanel}>
                <h2 className="mb-4 font-display text-2xl">Sponsors &amp; partenaires</h2>
                <p className="mb-4 text-sm text-soft-text">Le numéro le plus bas s’affiche en premier sur la page Partenaires. Les sponsors sans numéro apparaissent ensuite, dans leur ordre d’ajout.</p>
                <AdminForm action="sponsor" button="Ajouter le partenaire" success="Partenaire ajouté au site.">
                  <AdminField label="Nom du sponsor ou partenaire">
                    <input className={eventInput} name="name" maxLength={120} required />
                  </AdminField>
                  <AdminField label="Activité du sponsor (facultatif)">
                    <input className={eventInput} name="activity" maxLength={sponsorActivityMaxLength} placeholder="Ex. Librairie indépendante à Cotonou" />
                  </AdminField>
                  <AdminField label="Ordre d’affichage (facultatif)">
                    <input className={eventInput} name="displayOrder" type="number" min={1} max={sponsorDisplayOrderMax} step={1} placeholder="Ex. 1" />
                  </AdminField>
                  <AdminField label="Logo (PNG, JPEG ou WebP, 2 Mo max.)">
                    <input className={eventInput} name="logo" type="file" accept="image/png,image/jpeg,image/webp" required />
                  </AdminField>
                </AdminForm>
                {data.sponsors.length > 0 && (
                  <ul className="mt-6 divide-y divide-ivory/15 border-t border-ivory/15">
                    {data.sponsors.map(({ id, name, logo, activity, displayOrder }) => (
                      <li key={id} className="py-3">
                        <div className="flex items-center gap-3">
                          <img src={logo} alt="" className="h-10 w-12 rounded bg-white object-contain p-1" loading="lazy" />
                          <span className="min-w-0 break-words">{name}</span>
                        </div>
                        <details className="mt-2">
                          <summary className="cursor-pointer text-sm text-energy-light">Modifier le nom et le logo</summary>
                          <div className="mt-3">
                            <AdminForm action="sponsor-edit" button="Enregistrer les modifications" success="Partenaire mis à jour.">
                              <input type="hidden" name="id" value={id} />
                              <AdminField label="Nom du sponsor ou partenaire">
                                <input className={eventInput} name="name" maxLength={120} defaultValue={name} required />
                              </AdminField>
                              <AdminField label="Nouveau logo (facultatif, PNG, JPEG ou WebP, 2 Mo max.)">
                                <input className={eventInput} name="logo" type="file" accept="image/png,image/jpeg,image/webp" />
                              </AdminField>
                            </AdminForm>
                          </div>
                        </details>
                        <details className="mt-2">
                          <summary className="cursor-pointer text-sm text-energy-light">
                            Ordre d’affichage {displayOrder ?? 'non défini'}
                          </summary>
                          <div className="mt-3">
                            <AdminForm action="sponsor-order" button="Enregistrer l’ordre" success="Ordre d’affichage mis à jour.">
                              <input type="hidden" name="id" value={id} />
                              <AdminField label={`Ordre d’affichage de ${name} (facultatif)`}>
                                <input className={eventInput} name="displayOrder" type="number" min={1} max={sponsorDisplayOrderMax} step={1} defaultValue={displayOrder ?? ''} />
                              </AdminField>
                            </AdminForm>
                          </div>
                        </details>
                        <details className="mt-2">
                          <summary className="cursor-pointer text-sm text-energy-light">Modifier l’activité</summary>
                          <div className="mt-3">
                            <AdminForm action="sponsor-activity" button="Enregistrer l’activité" success="Activité mise à jour.">
                              <input type="hidden" name="id" value={id} />
                              <AdminField label={`Activité de ${name} (facultatif)`}>
                                <input className={eventInput} name="activity" maxLength={sponsorActivityMaxLength} defaultValue={activity ?? ''} />
                              </AdminField>
                            </AdminForm>
                          </div>
                        </details>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section id="contacts" className={eventPanel}>
                <h2 className="mb-4 font-display text-2xl">Coordonnées</h2>
                <AdminForm action="contacts" button="Enregistrer les coordonnées" success="Coordonnées mises à jour.">
                  {contactFields.map(({ key, label, type }) => (
                    <AdminField key={key} label={label}>
                      <input className={eventInput} name={key} type={type} maxLength={300} defaultValue={data.contacts?.[key] ?? ''} />
                    </AdminField>
                  ))}
                </AdminForm>
              </section>

              <section id="livres" className={eventPanel}>
                <h2 className="mb-4 font-display text-2xl">Livres PDF</h2>
                <AdminForm action="book" button="Publier le livre" success="Le livre est disponible dans la bibliothèque privée.">
                  <AdminField label="Titre">
                    <input className={eventInput} name="title" maxLength={160} required />
                  </AdminField>
                  <AdminField label="Auteur">
                    <input className={eventInput} name="author" maxLength={120} required />
                  </AdminField>
                  <AdminField label="Description">
                    <textarea className={eventInput} name="description" maxLength={2000} rows={3} required />
                  </AdminField>
                  <AdminField label="Fichier PDF (50 Mo max.)">
                    <input className={eventInput} name="pdf" type="file" accept=".pdf,application/pdf" required />
                  </AdminField>
                </AdminForm>
                {data.books.length > 0 && (
                  <ul className="mt-6 divide-y divide-ivory/15 border-t border-ivory/15">
                    {data.books.map((book) => <li key={book.id} className="break-words py-2">
                      <span>{book.title}</span>
                      <p className="text-sm text-soft-text">{book.author} · {book.is_published ? 'Publié' : 'Masqué'}</p>
                    </li>)}
                  </ul>
                )}
              </section>

              <section id="avis" className={eventPanel}>
                <h2 className="mb-4 font-display text-2xl">Avis reçus</h2>
                {data.feedback.length === 0 ? <p className="text-soft-text">Aucun avis reçu.</p> : (
                  <ul className="max-h-[32rem] divide-y divide-ivory/15 overflow-y-auto">
                    {data.feedback.map((item) => (
                      <li key={item.id} className="py-3 first:pt-0">
                        <div className="flex flex-wrap justify-between gap-2 text-sm text-soft-text">
                          <span className="min-w-0 break-words">{item.name || 'Anonyme'}</span>
                          <time dateTime={item.created_at}>{dateFormat.format(new Date(item.created_at))}</time>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap break-words">{item.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
