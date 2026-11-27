const values = [
  { name: 'Convivialité', description: 'Une table où chacun a sa place', color: 'bg-energy text-white' },
  { name: 'Créativité', description: 'Oser des formes et des idées', color: 'bg-creativity text-night' },
  { name: 'Littérature', description: 'La page au cœur de tout', color: 'bg-night text-ivory' },
  { name: 'Détente', description: 'Prendre le temps, souffler', color: 'bg-white text-night' },
  { name: 'Jeunesse', description: 'De l’énergie, sans être enfantin', color: 'bg-creativity text-night' },
  { name: 'Partage', description: 'Lire, goûter, échanger', color: 'bg-night text-ivory' },
  { name: 'Découverte', description: 'De nouveaux livres, de nouvelles voix', color: 'bg-white text-night' },
  { name: 'Élégance', description: 'Contemporaine, jamais compassée', color: 'bg-energy text-white' },
];

export function BrandStory() {
  return (
    <section aria-labelledby="brand-story-title" className="bg-ivory px-6 py-14 text-night sm:px-10 sm:py-20">
      <div className="mx-auto max-w-7xl">
        <header className="max-w-2xl">
          <h2 id="brand-story-title" className="font-display text-4xl sm:text-6xl">L’esprit Sip &amp; Read</h2>
          <p className="mt-4 leading-relaxed">Un événement littéraire convivial où l’on lit, découvre, déguste et échange ensemble.</p>
        </header>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="flex min-h-36 flex-col justify-center gap-3 rounded-[1.5rem] bg-energy p-6 text-white">
            <p className="font-display text-3xl font-semibold">SIP &amp; READ</p>
            <p className="text-sm">Siroter et lire, en même temps.</p>
          </div>
          <div className="flex min-h-36 items-center rounded-[1.5rem] bg-night p-6 text-ivory">
            <p className="font-display text-3xl font-semibold leading-tight">« Découvrez, dégustez, rêvez. »</p>
          </div>
          <div className="flex min-h-36 items-center rounded-[1.5rem] bg-creativity p-6 text-night">
            <p className="font-editorial text-3xl leading-tight">« Une page,<br />une gorgée. »</p>
          </div>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <div>
            <h3 className="font-display text-2xl">Notre promesse</h3>
            <p className="mt-2 max-w-xl leading-relaxed">SIP &amp; READ associe lecture, découverte, boissons, gourmandises, échanges et expérience collective. On vient avec un livre, on repart avec des idées, des rencontres et un verre à la main.</p>
          </div>
          <div>
            <h3 className="font-display text-2xl">Notre style</h3>
            <p className="mt-2 max-w-xl leading-relaxed">Audacieux, abstrait, graphique, chaleureux et immédiatement reconnaissable. Jamais enfantin, jamais institutionnel&nbsp;: une élégance contemporaine, joyeuse et accessible.</p>
          </div>
        </div>

        <h3 className="mb-4 mt-10 font-display text-2xl">Nos valeurs</h3>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {values.map(({ name, description, color }) => (
            <li key={name} className={`rounded-[1.25rem] p-5 ${color}`}>
              <h4 className="font-display text-xl font-semibold">{name}</h4>
              <p className="mt-1 text-sm leading-relaxed">{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
