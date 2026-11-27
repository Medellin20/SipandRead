'use client';

import { BrandStory } from '@/components/brand-story';
import { PdfReader } from '@/components/pdf-reader';
import { RoyalAtmosphere } from '@/components/royal-atmosphere';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useInView } from 'framer-motion';
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Crown,
  Headphones,
  LockKeyhole,
  MapPin,
  Menu,
  Music2,
  ShieldCheck,
  Sparkles,
  Ticket,
  Utensils,
  Users,
  X,
} from 'lucide-react';

type Book = {
  id: string;
  title: string;
  author: string;
  description: string;
  cover_label: string;
  cover_color: string;
  reader_url: string | null;
};

type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

const eventDate = new Date('2026-12-19T17:00:00+01:00').getTime();

const schedule = [
  { time: '17:00', title: 'Ouverture des portes', detail: 'Accueil, première coupe et remise des indices.' },
  { time: '18:00', title: 'Lecture collective', detail: 'Les voix se relaient. Le secret prend forme.' },
  { time: '20:30', title: 'Pause & buffet', detail: 'Un moment pour échanger entre deux chapitres.' },
  { time: '22:00', title: 'Silent party', detail: 'Casques sur les oreilles, même fréquence, autre monde.' },
];

const included = [
  { icon: BookOpen, label: 'Les livres', detail: 'Votre accès numérique privé' },
  { icon: Utensils, label: 'La table', detail: 'Boissons & buffet de la soirée' },
  { icon: Headphones, label: 'Le casque', detail: 'Pour la silent party' },
  { icon: Users, label: 'Le cercle', detail: 'Rencontres & surprises' },
];

function formatUnit(value: number): string {
  return value.toString().padStart(2, '0');
}

function getCountdown(): Countdown {
  const remaining = Math.max(0, eventDate - Date.now());
  const totalSeconds = Math.floor(remaining / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

function BrandLogo({ size, decorative = false }: { size: number; decorative?: boolean }) {
  return (
    <Image
      src="/images/sip-read-logo.png"
      alt={decorative ? '' : 'Sip & Read'}
      width={1180}
      height={1293}
      sizes={`${size}px`}
      style={{ width: size, height: 'auto' }}
      className="shrink-0"
    />
  );
}

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <BrandLogo size={compact ? 36 : 62} />
      <p className="font-editorial text-sm text-creativity">Une page, une gorgée.</p>
    </div>
  );
}

function CountdownBlock({ countdown }: { countdown: Countdown }) {
  const units = [
    ['jours', countdown.days],
    ['heures', countdown.hours],
    ['minutes', countdown.minutes],
    ['secondes', countdown.seconds],
  ];

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3">
      {units.map(([label, value]) => (
        <div key={label} className="border border-ivory/15 bg-ivory/[0.035] px-2 py-3 text-center backdrop-blur-sm sm:px-4 sm:py-4">
          <p className="font-display text-2xl text-ivory sm:text-3xl">{formatUnit(value as number)}</p>
          <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-soft-text">{label}</p>
        </div>
      ))}
    </div>
  );
}

function Cover({ book, large = false }: { book: Book; large?: boolean }) {
  const labelLines = book.cover_label.split(/\n|\\n/);
  return (
    <div
      className={`cover-art aspect-[0.72] w-full ${large ? 'max-w-[240px]' : 'max-w-[180px]'} shrink-0 p-5 sm:p-6`}
      style={{ background: `linear-gradient(145deg, color-mix(in srgb, ${book.cover_color} 28%, rgb(var(--night-soft))), rgb(var(--night-soft)) 40%, rgb(var(--night)) 86%)` }}
    >
      <div className="cover-orbit" />
      <div className="relative z-[3] flex h-full flex-col justify-between">
        <div className="flex items-start justify-between text-[9px] font-semibold uppercase tracking-[0.2em] text-white">
          <BrandLogo size={28} />
          <span>Saison 02</span>
        </div>
        <div>
          <Crown className="mb-5 h-5 w-5 text-ivory" strokeWidth={1.5} />
          <p className={`font-display leading-[0.88] text-ivory ${large ? 'text-4xl sm:text-5xl' : 'text-3xl'}`}>
            {labelLines.map((line) => <span className="block" key={line}>{line}</span>)}
          </p>
          <p className="mt-3 text-[9px] uppercase tracking-[0.17em] text-ivory">Lecture privée · 2026</p>
        </div>
      </div>
    </div>
  );
}

export function InvitationPage() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!code.trim()) {
      setError('Entrez votre code d’invitation pour continuer.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const accessResponse = await fetch('/api/access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });

      const accessBody = await accessResponse.json();
      if (!accessResponse.ok) {
        setError(accessBody.error ?? 'Impossible de valider ce code.');
        return;
      }

      const contentResponse = await fetch('/api/content');
      const contentBody = await contentResponse.json();
      if (!contentResponse.ok || !Array.isArray(contentBody.books)) {
        setError(contentBody.error ?? 'La bibliothèque est momentanément indisponible.');
        return;
      }

      router.replace('/accueil');
    } catch {
      setError('La connexion a été interrompue. Réessayez dans un instant.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="secret-page page-content royal-gate flex min-h-screen flex-col px-6 py-6 sm:px-10 sm:py-8">
      <RoyalAtmosphere />
      <header className="relative flex items-center justify-between">
        <BrandMark />
        <div className="hidden items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-soft-text sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-creativity shadow-[0_0_12px_rgb(var(--creativity))]" />
          Accès privé
        </div>
      </header>

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 items-center py-12 lg:py-20">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div className="reveal">
            <div className="float-mark royal-emblem mb-8 hidden h-32 w-28 border border-creativity/50 bg-creativity/[0.04] p-4 sm:block">
              <div className="flex h-full flex-col justify-between border border-creativity/20 p-3">
                <div className="flex justify-between text-[8px] uppercase tracking-[0.2em] text-creativity"><BrandLogo size={23} decorative /><span>02</span></div>
                <Sparkles className="h-7 w-7 text-creativity" strokeWidth={1.2} />
                <p className="font-display text-lg leading-none text-ivory">The<br />secret<br />chapter</p>
              </div>
            </div>
            <p className="eyebrow">Invitation saison 02</p>
            <h1 className="mt-6 max-w-3xl font-display royal-title text-[clamp(2.15rem,8vw,5.15rem)] leading-[1.02] text-ivory">
              Entrez dans<br /><span className="text-creativity">le chapitre</span><br /><i>supérieur.</i>
            </h1>
            <p className="mt-7 max-w-md text-sm leading-7 text-soft-text sm:text-base">
              Une soirée de lecture immersive à Cotonou. Des livres, une même fréquence, et quelques secrets réservés aux initiés.
            </p>
            <div className="mt-10 flex items-center gap-4 text-xs text-soft-text">
              <CalendarDays className="h-4 w-4 text-creativity" />
              <span>19 décembre 2026 <span className="mx-2 text-creativity">·</span> dès 17 h</span>
            </div>
          </div>

          <div className="reveal reveal-delay-2 lg:pl-8">
            <div className="royal-panel p-6 shadow-2xl backdrop-blur-md sm:p-8">
              <div className="mb-8 flex items-start justify-between">
                <div>
                  <div className="mb-4 flex h-11 w-11 items-center justify-center border border-creativity/50 text-creativity"><LockKeyhole className="h-5 w-5" strokeWidth={1.5} /></div>
                  <h2 className="font-display text-3xl text-ivory">Le seuil</h2>
                  <p className="mt-2 text-sm leading-6 text-soft-text">Votre code ouvre les portes de la bibliothèque.</p>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-creativity">S2 / 26</span>
              </div>
              <form onSubmit={handleSubmit}>
                <label className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-soft-text" htmlFor="access-code">Code d’invitation</label>
                <input
                  id="access-code"
                  type="password"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="••••••••••"
                  autoComplete="off"
                  className="h-14 w-full border border-ivory/20 bg-night/70 px-4 text-base tracking-[0.22em] text-ivory outline-none transition placeholder:text-soft-text/50 focus:border-energy-light"
                />
                {error && <p className="mt-3 text-xs leading-5 text-creativity">{error}</p>}
                <button disabled={loading} className="royal-button mt-5 flex h-14 w-full items-center justify-between bg-energy px-5 text-xs font-bold uppercase tracking-[0.16em] text-white transition disabled:cursor-wait disabled:opacity-60" type="submit">
                  <span>{loading ? 'Vérification…' : 'Ouvrir le chapitre'}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </form>
              <div className="mt-6 flex items-start gap-3 border-t border-ivory/10 pt-5 text-[11px] leading-5 text-soft-text">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-creativity" />
                <span>L’accès est réservé aux participants de Sip &amp; Read. Votre invitation reste personnelle.</span>
              </div>
            </div>
            <p className="mt-5 text-center text-[10px] uppercase tracking-[0.18em] text-soft-text/70">La saison 2 commence ici</p>
          </div>
        </div>
      </div>

      <footer className="flex flex-col gap-3 border-t border-ivory/10 pt-5 text-[10px] uppercase tracking-[0.16em] text-soft-text sm:flex-row sm:items-center sm:justify-between">
        <span>Cotonou · Bénin</span>
        <span className="flex items-center gap-2">Une expérience <BrandLogo size={26} /></span>
      </footer>
    </main>
  );
}

const guestLinks = [
  { href: '/accueil', label: 'Accueil' },
  { href: '/bibliotheque', label: 'Bibliothèque' },
  { href: '/soiree', label: 'La soirée' },
  { href: '/inclus', label: 'Inclus' },
  { href: '/partenaires', label: 'Sponsors & partenaires' },
  { href: '/contacts', label: 'Contacts' },
];

export function GuestShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="secret-page">
      <div className="page-content flex min-h-screen flex-col">
      <header className="royal-nav fixed inset-x-0 top-0 z-40 max-h-[100dvh] overflow-y-auto border-b border-ivory/10 bg-night/85 px-5 py-4 backdrop-blur-xl sm:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/accueil" onClick={() => setMenuOpen(false)} aria-label="Accueil de Sip &amp; Read"><BrandMark compact /></Link>
          <nav className="hidden items-center gap-8 text-[10px] font-bold uppercase tracking-[0.18em] text-soft-text lg:flex">
            {guestLinks.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined} className="text-energy-light transition hover:text-white aria-[current=page]:text-white">{label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <button onClick={() => setMenuOpen(!menuOpen)} className="flex h-10 w-10 items-center justify-center border border-ivory/15 text-ivory lg:hidden" aria-expanded={menuOpen} aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}>
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="mx-auto mt-4 flex max-w-7xl flex-col gap-1 border-t border-ivory/10 pt-3 lg:hidden">
            {guestLinks.map(({ href, label }) => (
              <Link key={href} href={href} onClick={() => setMenuOpen(false)} aria-current={pathname === href ? 'page' : undefined} className="flex items-center justify-between py-3 text-left text-xs font-bold uppercase tracking-[0.16em] text-energy-light hover:text-white aria-[current=page]:text-white">{label}<ArrowUpRight className="h-4 w-4" /></Link>
            ))}
          </nav>
        )}
      </header>

        <main className="flex-1">{children}</main>
      <footer className="border-t border-ivory/10 px-6 py-8 sm:px-10"><div className="mx-auto flex max-w-7xl flex-col gap-4 text-[10px] uppercase tracking-[0.16em] text-soft-text sm:flex-row sm:items-center sm:justify-between"><BrandMark compact /><span>© 2026 Sip &amp; Read · Saison 2</span><span className="flex items-center gap-2"><Music2 className="h-3.5 w-3.5 text-creativity" /> Même fréquence, autre monde</span></div></footer>

      </div>
    </div>
  );
}

export function GuestHome() {
  const [countdown, setCountdown] = useState<Countdown>(getCountdown());

  useEffect(() => {
    const timer = window.setInterval(() => setCountdown(getCountdown()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const isPast = eventDate <= Date.now();

  return (
    <>
        <section className="relative flex min-h-screen items-end px-6 pb-16 pt-32 sm:px-10 sm:pb-20 lg:items-center lg:pb-12">
          <RoyalAtmosphere />
          <div className="mx-auto grid w-full max-w-7xl gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="reveal">
              <p className="eyebrow">19.12.26 · Cotonou</p>
              <h1 className="mt-7 max-w-4xl font-display royal-title text-[clamp(2.45rem,8.5vw,6.5rem)] leading-[0.98] text-ivory">Le chapitre<br /><span className="text-creativity">supérieur</span><span className="text-creativity">.</span></h1>
              <p className="mt-8 max-w-lg text-base leading-7 text-soft-text sm:text-lg">Une lecture n’est jamais tout à fait silencieuse. Surtout lorsque l’histoire vous attend déjà.</p>
              <Link href="/bibliotheque" className="group mt-9 flex items-center gap-4 text-xs font-bold uppercase tracking-[0.18em] text-energy-light hover:text-white">
                <span className="flex h-11 w-11 items-center justify-center border border-energy-light/60 transition group-hover:bg-energy group-hover:text-white"><ArrowDown className="h-4 w-4" /></span>
                Découvrir la bibliothèque
              </Link>
            </div>
            <div className="relative reveal reveal-delay-2 lg:justify-self-end">
              <div className="absolute -left-5 -top-5 z-10 flex h-20 w-20 -rotate-12 flex-col items-center justify-center rounded-full border border-creativity/70 bg-night text-center text-[9px] font-bold uppercase leading-4 tracking-[0.12em] text-creativity sm:-left-10 sm:-top-8">
                <span>édition</span><span className="font-display text-xl leading-5 text-ivory">02</span><span>exclusive</span>
              </div>
              <div className="royal-panel mx-auto flex aspect-[0.76] max-w-[300px] items-center justify-center border border-ivory/10 bg-night-soft p-6 shadow-[20px_30px_80px_rgba(0,0,0,0.38)] sm:max-w-[360px] sm:p-10">
                <div className="cover-art aspect-[0.72] w-full max-w-[235px] p-5" style={{ background: 'linear-gradient(145deg, rgb(var(--energy)), rgb(var(--night-soft)) 42%, rgb(var(--night)) 86%)' }}>
                  <div className="cover-orbit" />
                  <div className="relative z-[3] flex h-full flex-col justify-between">
                    <div className="flex justify-between text-[9px] font-semibold uppercase tracking-[0.2em] text-white"><BrandLogo size={28} /><span>02</span></div>
                    <div><Sparkles className="mb-6 h-7 w-7 text-ivory" strokeWidth={1.2} /><p className="font-display text-4xl leading-[0.93] text-ivory">The<br />upper<br /><i>chapter</i></p><p className="mt-3 text-[9px] uppercase tracking-[0.18em] text-ivory">Cotonou · 2026</p></div>
                  </div>
                </div>
              </div>
              <p className="mt-5 text-center font-editorial text-sm text-soft-text">Une expérience littéraire immersive</p>
            </div>
          </div>
        </section>

        <section className="border-y border-ivory/10 bg-night-soft/60 px-6 py-8 sm:px-10">
          <div className="mx-auto grid max-w-7xl gap-7 md:grid-cols-[0.8fr_1.2fr] md:items-center">
            <div><p className="eyebrow">La date à retenir</p><p className="mt-4 font-display text-3xl text-ivory">19 décembre 2026 <span className="text-creativity">·</span> 17 h</p></div>
            <div>{isPast ? <p className="font-display text-2xl text-creativity">La soirée a commencé. Bienvenue dans le chapitre.</p> : <CountdownBlock countdown={countdown} />}</div>
          </div>
        </section>

        <BrandStory />
    </>
  );
}

export function LibraryPage() {
  const router = useRouter();
  const [books, setBooks] = useState<Book[] | null>(null);
  const [error, setError] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [readingSize, setReadingSize] = useState<'small' | 'medium' | 'large'>('medium');

  useEffect(() => {
    const controller = new AbortController();
    async function loadBooks() {
      try {
        const response = await fetch('/api/content', { signal: controller.signal });
        if (response.status === 401) {
          router.replace('/');
          return;
        }
        if (!response.ok) {
          setError(true);
          return;
        }
        const { books } = await response.json();
        if (Array.isArray(books)) setBooks(books);
        else setError(true);
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }
    void loadBooks();
    return () => controller.abort();
  }, [router]);

  return (
    <>
        <section id="library" className="scroll-mt-24 px-6 py-24 sm:px-10 sm:py-32">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
              <div>
                <p className="eyebrow">01 · Les ouvrages</p>
                <h1 className="mt-6 font-display text-5xl leading-[0.92] text-ivory sm:text-6xl">Votre bibliothèque<br /><span className="text-creativity">privée.</span></h1>
                <p className="mt-7 max-w-sm text-sm leading-7 text-soft-text">Votre bibliothèque privée est ouverte. Prenez le temps de lire, de noter, de soupçonner. Les pages les plus importantes ne sont pas toujours les plus longues.</p>
                <div className="mt-9 flex items-center gap-3 text-xs text-creativity"><ShieldCheck className="h-4 w-4" /><span>Accès réservé aux invités</span></div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                {!books && (
                  <p role={error ? 'alert' : 'status'} className="text-sm text-soft-text">
                    {error ? 'La bibliothèque est momentanément indisponible.' : 'Chargement des livres…'}
                  </p>
                )}
                {books?.map((book, index) => (
                  <article key={book.id} className="royal-panel royal-book group p-4 transition hover:-translate-y-1 hover:border-creativity/50 hover:bg-ivory/[0.055] sm:p-5">
                    <div className="flex justify-center border-b border-ivory/10 pb-5"><Cover book={book} /></div>
                    <div className="pt-5"><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-creativity">Livre {String(index + 1).padStart(2, '0')}</p><h3 className="mt-3 font-display text-2xl leading-none text-ivory">{book.title}</h3><p className="mt-2 text-xs text-soft-text">{book.author}</p><p className="mt-4 text-sm leading-6 text-soft-text">{book.description}</p><button onClick={() => setSelectedBook(book)} className="mt-6 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.17em] text-energy-light transition hover:text-white"><span className="flex h-8 w-8 items-center justify-center border border-energy-light/60"><BookOpen className="h-3.5 w-3.5" /></span>Ouvrir le livre</button></div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

      {selectedBook && <div className="fixed inset-0 z-50 flex items-end justify-center bg-night/85 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={`Lecture de ${selectedBook.title}`}><div className={`royal-reader flex w-full max-w-3xl flex-col border border-ivory/15 bg-night-soft shadow-2xl ${selectedBook.reader_url ? 'h-[100dvh] min-h-0 rounded-none sm:h-[90dvh] sm:rounded-lg' : 'max-h-[92dvh] overflow-y-auto'}`}><div className="sticky top-0 z-10 flex shrink-0 items-center justify-between gap-3 border-b border-ivory/10 bg-night-soft/95 px-5 py-4 backdrop-blur-md sm:px-7"><div><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-creativity">Lecture privée</p><h2 className="mt-1 break-words font-display text-lg text-ivory sm:text-2xl">{selectedBook.title}</h2></div><button onClick={() => setSelectedBook(null)} className="flex h-11 w-11 shrink-0 items-center justify-center border border-ivory/15 text-ivory transition hover:border-energy-light hover:text-energy-light" aria-label="Fermer"><X className="h-4 w-4" /></button></div>{selectedBook.reader_url ? (
        /^\/api\/content\/[^/]+\/pdf$/.test(selectedBook.reader_url) ? (
          <PdfReader key={selectedBook.id} url={selectedBook.reader_url} />
        ) : (
          <>
            <iframe title={selectedBook.title} src={selectedBook.reader_url} className="min-h-0 w-full flex-1" />
            <a href={selectedBook.reader_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center px-5 text-sm text-energy-light underline">Ouvrir dans un nouvel onglet</a>
          </>
        )
      ) : <div className="grid gap-8 px-6 py-10 sm:grid-cols-[220px_1fr] sm:px-10 sm:py-12"><div className="flex justify-center"><Cover book={selectedBook} large /></div><div className="self-center"><div className="flex items-center gap-2 text-xs text-creativity"><Ticket className="h-4 w-4" /> Accès réservé aux invités</div><h3 className="mt-5 font-display text-4xl leading-none text-ivory">Votre exemplaire<br /><i>arrive bientôt.</i></h3><p className="mt-5 text-sm leading-7 text-soft-text">Le contenu numérique de ce chapitre sera disponible dès que le fichier final et ses droits de diffusion auront été confirmés. Votre accès est déjà activé.</p><div className="mt-8 flex items-center gap-4 border-t border-ivory/10 pt-5"><button onClick={() => setReadingSize(readingSize === 'large' ? 'small' : readingSize === 'small' ? 'medium' : 'large')} className="text-[10px] font-bold uppercase tracking-[0.16em] text-energy-light hover:text-white">Taille du texte · {readingSize}</button><span className="h-1 w-1 rounded-full bg-creativity" /><span className="text-[10px] uppercase tracking-[0.16em] text-soft-text">Format en préparation</span></div></div></div>}</div></div>}
    </>
  );
}

export function EventPage() {
  const surprise = useRef<HTMLParagraphElement>(null);
  const surpriseVisible = useInView(surprise, { once: true, amount: 0.6 });

  return (
    <>
        <section id="event" className="scroll-mt-24 border-y border-ivory/10 bg-ivory/[0.025] px-6 py-24 sm:px-10 sm:py-32">
          <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-24">
            <div><p className="eyebrow">02 · Le rendez-vous</p><h1 className="mt-6 font-display text-5xl leading-[0.9] text-ivory sm:text-7xl">Une histoire<br />à <span className="text-creativity">vivre.</span></h1><p className="mt-7 max-w-md text-base leading-7 text-soft-text">À la nuit tombée, nous nous retrouvons pour lire autrement : ensemble, à voix haute, puis sur la même fréquence.</p><div className="mt-9 flex flex-wrap gap-3"><span className="border border-creativity/40 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-creativity">Dress code · élégance</span><span className="border border-ivory/15 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-soft-text">Cotonou · lieu secret</span></div></div>
            <div className="border-l border-creativity/40 pl-6 sm:pl-10">
              <div className="space-y-0">{schedule.map((item, index) => <div key={item.time} className="group relative grid grid-cols-[68px_1fr] gap-5 border-b border-ivory/10 py-6 first:pt-0 last:border-0"><div className="font-display text-xl text-creativity">{item.time}</div><div><h3 className="font-display text-2xl text-ivory">{item.title}</h3><p className="mt-2 text-sm leading-6 text-soft-text">{item.detail}</p></div>{index < schedule.length - 1 && <span className="absolute -left-[43px] top-[31px] h-2 w-2 rounded-full border border-creativity bg-night" />}</div>)}</div>
              <div className="mt-5 flex items-center gap-3 font-editorial text-sm text-soft-text"><Clock3 className="h-4 w-4 text-creativity" /> Programme indicatif · les détails arrivent en avant-première</div>
            </div>
          </div>
        </section>
        <section className="px-6 pb-16 sm:px-10 sm:pb-24" aria-label="Annonce de fin de soirée">
          <div className="mx-auto max-w-7xl rounded-[1.5rem] bg-creativity px-5 py-10 text-center text-night sm:px-10 sm:py-14">
            <p
              ref={surprise}
              className={`font-display text-3xl leading-tight sm:text-5xl ${surpriseVisible ? 'evening-surprise-reveal' : ''}`}
            >
              Des surprises seront offertes à la fin
            </p>
          </div>
        </section>
    </>
  );
}

export function IncludedPage() {
  return (
    <>
        <section id="included" className="scroll-mt-24 px-6 py-24 sm:px-10 sm:py-32">
          <div className="mx-auto max-w-7xl"><div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><p className="eyebrow">03 · Dans votre invitation</p><h1 className="mt-6 max-w-lg font-display text-5xl leading-[0.9] text-ivory sm:text-6xl">Tout ce qu’il faut pour <i className="text-creativity">changer de monde.</i></h1></div><p className="max-w-xs text-sm leading-6 text-soft-text sm:text-right">Venez comme vous êtes. Repartez avec une histoire à raconter — et peut-être un indice à garder.</p></div><div className="mt-14 grid border-t border-ivory/15 sm:grid-cols-2 lg:grid-cols-4">{included.map(({ icon: Icon, label, detail }) => <div key={label} className="border-b border-ivory/15 py-7 sm:border-r sm:px-6 sm:first:pl-0 lg:border-b-0 lg:first:pl-0 lg:last:border-r-0"><Icon className="h-5 w-5 text-creativity" strokeWidth={1.5} /><h3 className="mt-5 font-display text-2xl text-ivory">{label}</h3><p className="mt-2 text-sm text-soft-text">{detail}</p></div>)}</div></div>
        </section>

        <section className="px-6 pb-24 sm:px-10 sm:pb-32"><div className="mx-auto max-w-7xl border border-creativity/30 bg-creativity/10 px-6 py-12 text-center sm:px-12 sm:py-16"><p className="eyebrow">Le dernier indice</p><h2 className="mx-auto mt-5 max-w-3xl font-display text-4xl leading-tight text-ivory sm:text-6xl">Les meilleures histoires commencent par une invitation.</h2><div className="mx-auto mt-8 flex max-w-md items-center justify-center gap-3 text-sm text-soft-text"><MapPin className="h-4 w-4 text-creativity" /> Cotonou · Bénin <span className="text-creativity">·</span> 19.12.26</div></div></section>
    </>
  );
}
