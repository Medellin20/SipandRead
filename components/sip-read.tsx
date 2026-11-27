'use client';

import { RoyalAtmosphere } from '@/components/royal-atmosphere';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { type FormEvent, type ReactNode, useEffect, useState } from 'react';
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

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${compact ? 'scale-90 origin-left' : ''}`}>
      <div className="relative flex h-10 w-10 items-center justify-center border border-[#d4af37]/70 text-[#f5f0e8]">
        <span className="font-display text-xl leading-none">S</span>
        <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center bg-[#9b1838] text-[9px] font-bold text-[#f5f0e8]">2</span>
      </div>
      <div className="leading-none">
        <p className="font-display text-lg tracking-wide text-[#f5f0e8]">Sip &amp; Read</p>
        <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.3em] text-[#d4af37]">Le chapitre supérieur</p>
      </div>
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
        <div key={label} className="border border-[#f5f0e8]/15 bg-[#f5f0e8]/[0.035] px-2 py-3 text-center backdrop-blur-sm sm:px-4 sm:py-4">
          <p className="font-display text-2xl text-[#f5f0e8] sm:text-3xl">{formatUnit(value as number)}</p>
          <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#a7a3ad]">{label}</p>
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
      style={{ background: `linear-gradient(145deg, ${book.cover_color}, #580F28 40%, #050508 86%)` }}
    >
      <div className="cover-orbit" />
      <div className="relative z-[3] flex h-full flex-col justify-between">
        <div className="flex items-start justify-between text-[9px] font-semibold uppercase tracking-[0.2em] text-[#f5f0e8]/80">
          <span>Sip &amp; Read</span>
          <span>Saison 02</span>
        </div>
        <div>
          <Crown className="mb-5 h-5 w-5 text-[#f5f0e8]" strokeWidth={1.5} />
          <p className={`font-display leading-[0.88] text-[#f5f0e8] ${large ? 'text-4xl sm:text-5xl' : 'text-3xl'}`}>
            {labelLines.map((line) => <span className="block" key={line}>{line}</span>)}
          </p>
          <p className="mt-3 text-[9px] uppercase tracking-[0.17em] text-[#f5f0e8]/75">Lecture privée · 2026</p>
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
        <div className="hidden items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a7a3ad] sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-[#9b1838] shadow-[0_0_12px_#9b1838]" />
          Accès privé
        </div>
      </header>

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 items-center py-12 lg:py-20">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div className="reveal">
            <div className="float-mark royal-emblem mb-8 hidden h-32 w-28 border border-[#d4af37]/50 bg-[#d4af37]/[0.04] p-4 sm:block">
              <div className="flex h-full flex-col justify-between border border-[#d4af37]/20 p-3">
                <div className="flex justify-between text-[8px] uppercase tracking-[0.2em] text-[#d4af37]"><span>S&amp;R</span><span>02</span></div>
                <Sparkles className="h-7 w-7 text-[#d4af37]" strokeWidth={1.2} />
                <p className="font-display text-lg leading-none text-[#f5f0e8]">The<br />secret<br />chapter</p>
              </div>
            </div>
            <p className="eyebrow">Invitation saison 02</p>
            <h1 className="mt-6 max-w-3xl font-display royal-title text-[clamp(2.15rem,8vw,5.15rem)] leading-[1.02] text-[#f5f0e8]">
              Entrez dans<br /><span className="text-[#d4af37]">le chapitre</span><br /><i>supérieur.</i>
            </h1>
            <p className="mt-7 max-w-md text-sm leading-7 text-[#a7a3ad] sm:text-base">
              Une soirée de lecture immersive à Cotonou. Deux livres, une même fréquence, et quelques secrets réservés aux initiés.
            </p>
            <div className="mt-10 flex items-center gap-4 text-xs text-[#a7a3ad]">
              <CalendarDays className="h-4 w-4 text-[#d4af37]" />
              <span>19 décembre 2026 <span className="mx-2 text-[#d4af37]">·</span> dès 17 h</span>
            </div>
          </div>

          <div className="reveal reveal-delay-2 lg:pl-8">
            <div className="royal-panel p-6 shadow-2xl backdrop-blur-md sm:p-8">
              <div className="mb-8 flex items-start justify-between">
                <div>
                  <div className="mb-4 flex h-11 w-11 items-center justify-center border border-[#d4af37]/50 text-[#d4af37]"><LockKeyhole className="h-5 w-5" strokeWidth={1.5} /></div>
                  <h2 className="font-display text-3xl text-[#f5f0e8]">Le seuil</h2>
                  <p className="mt-2 text-sm leading-6 text-[#a7a3ad]">Votre code ouvre les portes de la bibliothèque.</p>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d4af37]">S2 / 26</span>
              </div>
              <form onSubmit={handleSubmit}>
                <label className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#a7a3ad]" htmlFor="access-code">Code d’invitation</label>
                <input
                  id="access-code"
                  type="password"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="••••••••••"
                  autoComplete="off"
                  className="h-14 w-full border border-[#f5f0e8]/20 bg-[#050508]/70 px-4 text-base tracking-[0.22em] text-[#f5f0e8] outline-none transition placeholder:text-[#a7a3ad]/50 focus:border-[#d4af37]"
                />
                {error && <p className="mt-3 text-xs leading-5 text-[#ef9ca4]">{error}</p>}
                <button disabled={loading} className="royal-button mt-5 flex h-14 w-full items-center justify-between bg-[#d4af37] px-5 text-xs font-bold uppercase tracking-[0.16em] text-[#050508] transition hover:bg-[#e8c98a] disabled:cursor-wait disabled:opacity-60" type="submit">
                  <span>{loading ? 'Vérification…' : 'Ouvrir le chapitre'}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </form>
              <div className="mt-6 flex items-start gap-3 border-t border-[#f5f0e8]/10 pt-5 text-[11px] leading-5 text-[#a7a3ad]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#d4af37]" />
                <span>L’accès est réservé aux participants de Sip &amp; Read. Votre invitation reste personnelle.</span>
              </div>
            </div>
            <p className="mt-5 text-center text-[10px] uppercase tracking-[0.18em] text-[#a7a3ad]/70">La saison 2 commence ici</p>
          </div>
        </div>
      </div>

      <footer className="flex flex-col gap-3 border-t border-[#f5f0e8]/10 pt-5 text-[10px] uppercase tracking-[0.16em] text-[#a7a3ad] sm:flex-row sm:items-center sm:justify-between">
        <span>Cotonou · Bénin</span>
        <span>Une expérience Sip &amp; Read</span>
      </footer>
    </main>
  );
}

const guestLinks = [
  { href: '/accueil', label: 'Accueil' },
  { href: '/bibliotheque', label: 'Bibliothèque' },
  { href: '/soiree', label: 'La soirée' },
  { href: '/inclus', label: 'Inclus' },
];

export function GuestShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="secret-page">
      <div className="page-content flex min-h-screen flex-col">
      <header className="royal-nav fixed inset-x-0 top-0 z-40 border-b border-[#f5f0e8]/10 bg-[#050508]/85 px-5 py-4 backdrop-blur-xl sm:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/accueil" onClick={() => setMenuOpen(false)} aria-label="Accueil"><BrandMark compact /></Link>
          <nav className="hidden items-center gap-8 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a7a3ad] md:flex">
            {guestLinks.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined} className="transition hover:text-[#f5f0e8] aria-[current=page]:text-[#e8c98a]">{label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <button onClick={() => setMenuOpen(!menuOpen)} className="flex h-10 w-10 items-center justify-center border border-[#f5f0e8]/15 text-[#f5f0e8] md:hidden" aria-label="Ouvrir le menu">
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="mx-auto mt-4 flex max-w-7xl flex-col gap-1 border-t border-[#f5f0e8]/10 pt-3 md:hidden">
            {guestLinks.map(({ href, label }) => (
              <Link key={href} href={href} onClick={() => setMenuOpen(false)} aria-current={pathname === href ? 'page' : undefined} className="flex items-center justify-between py-3 text-left text-xs font-bold uppercase tracking-[0.16em] text-[#a7a3ad] aria-[current=page]:text-[#e8c98a]">{label}<ArrowUpRight className="h-4 w-4 text-[#d4af37]" /></Link>
            ))}
          </nav>
        )}
      </header>

        <main className="flex-1">{children}</main>
      <footer className="border-t border-[#f5f0e8]/10 px-6 py-8 sm:px-10"><div className="mx-auto flex max-w-7xl flex-col gap-4 text-[10px] uppercase tracking-[0.16em] text-[#a7a3ad] sm:flex-row sm:items-center sm:justify-between"><BrandMark compact /><span>© 2026 Sip &amp; Read · Saison 2</span><span className="flex items-center gap-2"><Music2 className="h-3.5 w-3.5 text-[#d4af37]" /> Même fréquence, autre monde</span></div></footer>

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
              <h1 className="mt-7 max-w-4xl font-display royal-title text-[clamp(2.45rem,8.5vw,6.5rem)] leading-[0.98] text-[#f5f0e8]">Le chapitre<br /><span className="text-[#d4af37]">supérieur</span><span className="text-[#9b1838]">.</span></h1>
              <p className="mt-8 max-w-lg text-base leading-7 text-[#a7a3ad] sm:text-lg">Une lecture n’est jamais tout à fait silencieuse. Surtout lorsque l’histoire vous attend déjà.</p>
              <Link href="/bibliotheque" className="group mt-9 flex items-center gap-4 text-xs font-bold uppercase tracking-[0.18em] text-[#f5f0e8]">
                <span className="flex h-11 w-11 items-center justify-center border border-[#d4af37]/60 transition group-hover:bg-[#d4af37] group-hover:text-[#050508]"><ArrowDown className="h-4 w-4" /></span>
                Découvrir la bibliothèque
              </Link>
            </div>
            <div className="relative reveal reveal-delay-2 lg:justify-self-end">
              <div className="absolute -left-5 -top-5 z-10 flex h-20 w-20 -rotate-12 flex-col items-center justify-center rounded-full border border-[#d4af37]/70 bg-[#050508] text-center text-[9px] font-bold uppercase leading-4 tracking-[0.12em] text-[#d4af37] sm:-left-10 sm:-top-8">
                <span>édition</span><span className="font-display text-xl leading-5 text-[#f5f0e8]">02</span><span>exclusive</span>
              </div>
              <div className="royal-panel mx-auto flex aspect-[0.76] max-w-[300px] items-center justify-center border border-[#f5f0e8]/10 bg-[#121218] p-6 shadow-[20px_30px_80px_rgba(0,0,0,0.38)] sm:max-w-[360px] sm:p-10">
                <div className="cover-art aspect-[0.72] w-full max-w-[235px] p-5" style={{ background: 'linear-gradient(145deg, #9b1838, #580F28 42%, #050508 86%)' }}>
                  <div className="cover-orbit" />
                  <div className="relative z-[3] flex h-full flex-col justify-between">
                    <div className="flex justify-between text-[9px] font-semibold uppercase tracking-[0.2em] text-[#f5f0e8]/80"><span>Sip &amp; Read</span><span>02</span></div>
                    <div><Sparkles className="mb-6 h-7 w-7 text-[#f5f0e8]" strokeWidth={1.2} /><p className="font-display text-4xl leading-[0.93] text-[#f5f0e8]">The<br />upper<br /><i>chapter</i></p><p className="mt-3 text-[9px] uppercase tracking-[0.18em] text-[#f5f0e8]/75">Cotonou · 2026</p></div>
                  </div>
                </div>
              </div>
              <p className="mt-5 text-center text-[10px] uppercase tracking-[0.23em] text-[#a7a3ad]">Une expérience littéraire immersive</p>
            </div>
          </div>
        </section>

        <section className="border-y border-[#f5f0e8]/10 bg-[#121218]/60 px-6 py-8 sm:px-10">
          <div className="mx-auto grid max-w-7xl gap-7 md:grid-cols-[0.8fr_1.2fr] md:items-center">
            <div><p className="eyebrow">La date à retenir</p><p className="mt-4 font-display text-3xl text-[#f5f0e8]">19 décembre 2026 <span className="text-[#d4af37]">·</span> 17 h</p></div>
            <div>{isPast ? <p className="font-display text-2xl text-[#d4af37]">La soirée a commencé. Bienvenue dans le chapitre.</p> : <CountdownBlock countdown={countdown} />}</div>
          </div>
        </section>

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
                <h1 className="mt-6 font-display text-5xl leading-[0.92] text-[#f5f0e8] sm:text-6xl">Deux livres.<br /><i>Un seul</i><br /><span className="text-[#d4af37]">secret.</span></h1>
                <p className="mt-7 max-w-sm text-sm leading-7 text-[#a7a3ad]">Votre bibliothèque privée est ouverte. Prenez le temps de lire, de noter, de soupçonner. Les pages les plus importantes ne sont pas toujours les plus longues.</p>
                <div className="mt-9 flex items-center gap-3 text-xs text-[#d4af37]"><ShieldCheck className="h-4 w-4" /><span>Accès réservé aux invités</span></div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                {!books && (
                  <p role={error ? 'alert' : 'status'} className="text-sm text-[#a7a3ad]">
                    {error ? 'La bibliothèque est momentanément indisponible.' : 'Chargement des livres…'}
                  </p>
                )}
                {books?.map((book, index) => (
                  <article key={book.id} className="royal-panel royal-book group p-4 transition hover:-translate-y-1 hover:border-[#d4af37]/50 hover:bg-[#f5f0e8]/[0.055] sm:p-5">
                    <div className="flex justify-center border-b border-[#f5f0e8]/10 pb-5"><Cover book={book} /></div>
                    <div className="pt-5"><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#d4af37]">Livre 0{index + 1}</p><h3 className="mt-3 font-display text-2xl leading-none text-[#f5f0e8]">{book.title}</h3><p className="mt-2 text-xs text-[#a7a3ad]">{book.author}</p><p className="mt-4 text-sm leading-6 text-[#a7a3ad]">{book.description}</p><button onClick={() => setSelectedBook(book)} className="mt-6 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.17em] text-[#f5f0e8] transition group-hover:text-[#d4af37]"><span className="flex h-8 w-8 items-center justify-center border border-[#d4af37]/60"><BookOpen className="h-3.5 w-3.5" /></span>Ouvrir le livre</button></div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

      {selectedBook && <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#050508]/85 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={`Lecture de ${selectedBook.title}`}><div className="royal-reader max-h-[92vh] w-full max-w-3xl overflow-y-auto border border-[#f5f0e8]/15 bg-[#121218] shadow-2xl"><div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#f5f0e8]/10 bg-[#121218]/95 px-5 py-4 backdrop-blur-md sm:px-7"><div><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#d4af37]">Lecture privée</p><h2 className="mt-1 font-display text-2xl text-[#f5f0e8]">{selectedBook.title}</h2></div><button onClick={() => setSelectedBook(null)} className="flex h-9 w-9 items-center justify-center border border-[#f5f0e8]/15 text-[#f5f0e8] transition hover:border-[#d4af37] hover:text-[#d4af37]" aria-label="Fermer"><X className="h-4 w-4" /></button></div>{selectedBook.reader_url ? <iframe title={selectedBook.title} src={selectedBook.reader_url} className="h-[70vh] w-full" /> : <div className="grid gap-8 px-6 py-10 sm:grid-cols-[220px_1fr] sm:px-10 sm:py-12"><div className="flex justify-center"><Cover book={selectedBook} large /></div><div className="self-center"><div className="flex items-center gap-2 text-xs text-[#d4af37]"><Ticket className="h-4 w-4" /> Accès réservé aux invités</div><h3 className="mt-5 font-display text-4xl leading-none text-[#f5f0e8]">Votre exemplaire<br /><i>arrive bientôt.</i></h3><p className="mt-5 text-sm leading-7 text-[#a7a3ad]">Le contenu numérique de ce chapitre sera disponible dès que le fichier final et ses droits de diffusion auront été confirmés. Votre accès est déjà activé.</p><div className="mt-8 flex items-center gap-4 border-t border-[#f5f0e8]/10 pt-5"><button onClick={() => setReadingSize(readingSize === 'large' ? 'small' : readingSize === 'small' ? 'medium' : 'large')} className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#d4af37]">Taille du texte · {readingSize}</button><span className="h-1 w-1 rounded-full bg-[#d4af37]" /><span className="text-[10px] uppercase tracking-[0.16em] text-[#a7a3ad]">Format en préparation</span></div></div></div>}</div></div>}
    </>
  );
}

export function EventPage() {
  return (
        <section id="event" className="scroll-mt-24 border-y border-[#f5f0e8]/10 bg-[#f5f0e8]/[0.025] px-6 py-24 sm:px-10 sm:py-32">
          <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-24">
            <div><p className="eyebrow">02 · Le rendez-vous</p><h1 className="mt-6 font-display text-5xl leading-[0.9] text-[#f5f0e8] sm:text-7xl">Une histoire<br />à <span className="text-[#d4af37]">vivre.</span></h1><p className="mt-7 max-w-md text-base leading-7 text-[#a7a3ad]">À la nuit tombée, nous nous retrouvons pour lire autrement : ensemble, à voix haute, puis sur la même fréquence.</p><div className="mt-9 flex flex-wrap gap-3"><span className="border border-[#d4af37]/40 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#d4af37]">Dress code · élégance</span><span className="border border-[#f5f0e8]/15 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#a7a3ad]">Cotonou · lieu secret</span></div></div>
            <div className="border-l border-[#d4af37]/40 pl-6 sm:pl-10">
              <div className="space-y-0">{schedule.map((item, index) => <div key={item.time} className="group relative grid grid-cols-[68px_1fr] gap-5 border-b border-[#f5f0e8]/10 py-6 first:pt-0 last:border-0"><div className="font-display text-xl text-[#d4af37]">{item.time}</div><div><h3 className="font-display text-2xl text-[#f5f0e8]">{item.title}</h3><p className="mt-2 text-sm leading-6 text-[#a7a3ad]">{item.detail}</p></div>{index < schedule.length - 1 && <span className="absolute -left-[43px] top-[31px] h-2 w-2 rounded-full border border-[#d4af37] bg-[#050508]" />}</div>)}</div>
              <div className="mt-5 flex items-center gap-3 text-xs text-[#a7a3ad]"><Clock3 className="h-4 w-4 text-[#d4af37]" /> Programme indicatif · les détails arrivent en avant-première</div>
            </div>
          </div>
        </section>

  );
}

export function IncludedPage() {
  return (
    <>
        <section id="included" className="scroll-mt-24 px-6 py-24 sm:px-10 sm:py-32">
          <div className="mx-auto max-w-7xl"><div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><p className="eyebrow">03 · Dans votre invitation</p><h1 className="mt-6 max-w-lg font-display text-5xl leading-[0.9] text-[#f5f0e8] sm:text-6xl">Tout ce qu’il faut pour <i className="text-[#d4af37]">changer de monde.</i></h1></div><p className="max-w-xs text-sm leading-6 text-[#a7a3ad] sm:text-right">Venez comme vous êtes. Repartez avec une histoire à raconter — et peut-être un indice à garder.</p></div><div className="mt-14 grid border-t border-[#f5f0e8]/15 sm:grid-cols-2 lg:grid-cols-4">{included.map(({ icon: Icon, label, detail }) => <div key={label} className="border-b border-[#f5f0e8]/15 py-7 sm:border-r sm:px-6 sm:first:pl-0 lg:border-b-0 lg:first:pl-0 lg:last:border-r-0"><Icon className="h-5 w-5 text-[#d4af37]" strokeWidth={1.5} /><h3 className="mt-5 font-display text-2xl text-[#f5f0e8]">{label}</h3><p className="mt-2 text-sm text-[#a7a3ad]">{detail}</p></div>)}</div></div>
        </section>

        <section className="px-6 pb-24 sm:px-10 sm:pb-32"><div className="mx-auto max-w-7xl border border-[#d4af37]/30 bg-[#9b1838]/10 px-6 py-12 text-center sm:px-12 sm:py-16"><p className="eyebrow">Le dernier indice</p><h2 className="mx-auto mt-5 max-w-3xl font-display text-4xl leading-tight text-[#f5f0e8] sm:text-6xl">Les meilleures histoires commencent par une invitation.</h2><div className="mx-auto mt-8 flex max-w-md items-center justify-center gap-3 text-sm text-[#a7a3ad]"><MapPin className="h-4 w-4 text-[#d4af37]" /> Cotonou · Bénin <span className="text-[#d4af37]">·</span> 19.12.26</div></div></section>
    </>
  );
}
