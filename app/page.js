// app/page.js — Portada Imperio Público — Diseño Editorial (NYT / CNN / USA Today)
import Link from 'next/link';
import {
  getDailyTopArticles,
  getLatestArticles,
  getMostReadArticles,
  getArticlesByCategory,
} from '@/lib/serverData';
import { SITE_CONFIG, formatDate, getCategoryBySlug } from '@/lib/data';
import PremiumImage from '@/components/PremiumImage';
import AdUnit from '@/components/AdUnit';

export const revalidate = 3600;

function toTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleTimeString('es-DO', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Santo_Domingo',
  });
}

function isTodayRD(dateStr) {
  if (!dateStr) return false;
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Santo_Domingo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return fmt.format(new Date(dateStr)) === fmt.format(new Date());
}

function CategoryBadge({ category, className = '' }) {
  const cat = getCategoryBySlug(category);
  const label = cat?.label || (category === 'noticias' ? 'Nacional' : category || 'Nacional');
  return (
    <span className={`inline-block text-[0.625rem] font-black uppercase tracking-[0.18em] text-[#C8102E] ${className}`}>
      {label}
    </span>
  );
}

const HOME_SECTIONS = [
  { slug: 'nacional', label: 'Nacional' },
  { slug: 'politica', label: 'Política' },
  { slug: 'policia', label: 'Policía' },
  { slug: 'deportes', label: 'Deportes' },
  { slug: 'economia', label: 'Economía' },
  { slug: 'internacional', label: 'Internacional' },
];

export default async function HomePage() {
  const [
    dailyTop,
    latest,
    mostRead,
    nacional,
    politica,
    policia,
    deportes,
    economia,
    internacional,
  ] = await Promise.all([
    getDailyTopArticles(20, 6),
    getLatestArticles(30),
    getMostReadArticles(5),
    getArticlesByCategory('nacional', 6),
    getArticlesByCategory('politica', 6),
    getArticlesByCategory('policia', 6),
    getArticlesByCategory('deportes', 6),
    getArticlesByCategory('economia', 6),
    getArticlesByCategory('internacional', 6),
  ]);

  const clean = (str) => (typeof str === 'string' ? str.replace(/#+\s*/g, '').trim() : str);
  const sanitize = (art) => ({ ...art, title: clean(art.title), excerpt: clean(art.excerpt) });

  const cleanedTop = dailyTop.map(sanitize);
  const cleanedLatest = latest.map(sanitize);
  const cleanedMostRead = (mostRead.length > 0 ? mostRead : cleanedLatest.slice(1, 6)).map(sanitize);

  const pool = cleanedTop.length >= 15
    ? cleanedTop
    : [...cleanedTop, ...cleanedLatest].filter((a, i, arr) => arr.findIndex((x) => x.id === a.id) === i);

  const hero = pool[0] || null;
  const usedIds = new Set(hero ? [hero.id] : []);

  // "Última Hora" / "En Desarrollo": solo notas publicadas HOY en hora RD
  const todayUpdates = cleanedLatest.filter((a) => isTodayRD(a.publishedAt) && !usedIds.has(a.id)).slice(0, 5);

  // Deduplicar entre bloques de sección
  const sectionRaw = {
    nacional: nacional.map(sanitize),
    politica: politica.map(sanitize),
    policia: policia.map(sanitize),
    deportes: deportes.map(sanitize),
    economia: economia.map(sanitize),
    internacional: internacional.map(sanitize),
  };

  const sectionData = {};
  for (const { slug } of HOME_SECTIONS) {
    const uniqueItems = [];
    for (const art of sectionRaw[slug]) {
      if (!usedIds.has(art.id)) {
        usedIds.add(art.id);
        uniqueItems.push(art);
        if (uniqueItems.length >= 4) break;
      }
    }
    sectionData[slug] = uniqueItems;
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    logo: `${SITE_CONFIG.url}${SITE_CONFIG.logo}`,
    sameAs: [
      SITE_CONFIG.social.facebook,
      SITE_CONFIG.social.instagram,
      SITE_CONFIG.social.twitter,
      SITE_CONFIG.social.youtube,
    ],
  };

  return (
    <div className="bg-white text-[#111111]" style={{ fontFamily: 'var(--font-sans, Inter, sans-serif)' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <main aria-label="Portada" className="max-w-[1280px] mx-auto px-4 md:px-8">

        {/* ══════════════════════════════════════════════════════════════════
            BLOQUE 1 — PORTADA PRINCIPAL (IZQ) + LO MÁS LEÍDO & ÚLTIMA HORA (DER)
        ══════════════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 lg:gap-10 pt-5 pb-6 md:pt-1 md:pb-7 border-b border-[#E5E5E5]">

          {/* ── IZQUIERDA: ARTÍCULO PRINCIPAL 16:9 ── */}
          <div className="lg:border-r border-[#E5E5E5] lg:pr-10">
            {hero && (
              <Link href={`/articulo/${hero.slug}`} className="group block">
                <div className="relative overflow-hidden mb-4 rounded-lg shadow-sm bg-slate-100">
                  <PremiumImage
                    src={hero.image}
                    alt={hero.title}
                    category={hero.category}
                    containerClassName="w-full aspect-video"
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.015]"
                    priority={true}
                    width={1200}
                  />
                  <div className="absolute top-3 left-3">
                    <span className="bg-[#C8102E] text-white text-[10px] font-black uppercase tracking-[0.2em] px-2.5 py-1">
                      {getCategoryBySlug(hero.category)?.label || (hero.category === 'noticias' ? 'Nacional' : hero.category)}
                    </span>
                  </div>
                </div>

                <h1 className="editorial-title text-[1.6rem] sm:text-[1.95rem] md:text-[2.25rem] leading-[1.12] tracking-[-0.02em] text-[#111111] mb-2.5 group-hover:text-[#C8102E] transition-colors line-clamp-2">
                  {hero.title || 'Información en Desarrollo'}
                </h1>

                {hero.excerpt && (
                  <p className="text-[0.95rem] md:text-[1.05rem] leading-[1.55] text-[#444444] mb-3.5 font-serif line-clamp-2 max-w-[700px]">
                    {hero.excerpt}
                  </p>
                )}

                <div className="flex items-center gap-2.5 pt-3 border-t border-[#E5E5E5] text-[11px] text-[#666666] font-semibold">
                  <span className="text-[#111111] font-bold">Por {hero.author || 'Redacción Imperio Público'}</span>
                  <span className="text-[#D4D4D4]">•</span>
                  <span>{formatDate(hero.publishedAt)}</span>
                  <span className="text-[#D4D4D4]">•</span>
                  <span>{toTime(hero.publishedAt)}</span>
                </div>
              </Link>
            )}
          </div>

          {/* ── DERECHA: LO MÁS LEÍDO (1–5) + ÚLTIMA HORA (solo hoy) ── */}
          <aside className="flex flex-col gap-7">
            <div>
              <div className="flex items-center justify-between pb-2 mb-3.5 border-b-2 border-[#111111]">
                <span className="text-[11px] font-black uppercase tracking-[0.25em] text-[#111111]">Lo más leído</span>
                <Link href="/buscar?q=noticias" className="text-[10px] font-bold uppercase tracking-wider text-[#C8102E] hover:underline">
                  Ver todo →
                </Link>
              </div>

              <div className="flex flex-col divide-y divide-[#E5E5E5]">
                {cleanedMostRead.slice(0, 5).map((art, idx) => (
                  <Link
                    key={art.id}
                    href={`/articulo/${art.slug}`}
                    className="group flex items-start gap-3 py-3 first:pt-0 last:pb-0 hover:bg-[#FAFAFA] transition-colors -mx-2 px-2 rounded-sm"
                  >
                    <span className="text-base font-black text-[#C8102E] font-serif tabular-nums leading-none mt-0.5 w-4 shrink-0">
                      {idx + 1}
                    </span>

                    <div className="flex-1 min-w-0">
                      <CategoryBadge category={art.category} className="mb-0.5 block" />
                      <h2 className="text-[0.85rem] font-bold leading-snug tracking-tight text-[#111111] group-hover:text-[#C8102E] transition-colors line-clamp-2">
                        {art.title}
                      </h2>
                      <span className="text-[10px] text-[#888888] font-medium mt-1 block">
                        {formatDate(art.publishedAt)}
                      </span>
                    </div>

                    <div className="w-20 aspect-video flex-shrink-0 overflow-hidden rounded-sm bg-slate-100 shadow-sm">
                      <PremiumImage
                        src={art.image}
                        alt={art.title}
                        category={art.category}
                        containerClassName="w-full h-full"
                        className="w-full h-full object-cover object-center transition-transform group-hover:scale-105 duration-500"
                        width={160}
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {todayUpdates.length > 0 && (
              <div>
                <div className="flex items-center gap-2 pb-2 mb-3 border-b-2 border-[#111111]">
                  <span className="w-2 h-2 bg-[#C8102E] rounded-full animate-pulse" />
                  <span className="text-[11px] font-black uppercase tracking-[0.25em]">Última Hora · Hoy</span>
                </div>

                <div className="relative">
                  <div className="absolute left-[70px] top-0 bottom-0 w-px bg-[#E5E5E5]" />
                  <div>
                    {todayUpdates.map((art) => (
                      <Link
                        key={art.id}
                        href={`/articulo/${art.slug}`}
                        className="group flex gap-3 items-start py-2.5 border-b border-[#F0F0F0] last:border-0 hover:bg-[#FAFAFA] -mx-2 px-2 rounded-sm transition-colors"
                      >
                        <div className="w-16 shrink-0 text-right">
                          <span className="text-[10px] font-black text-[#C8102E] tabular-nums whitespace-nowrap block mt-0.5">
                            {toTime(art.publishedAt)}
                          </span>
                        </div>
                        <div className="shrink-0 w-2 h-2 rounded-full bg-[#C8102E] mt-1.5 relative z-10 ring-2 ring-white" />
                        <div className="flex-1 min-w-0">
                          <CategoryBadge category={art.category} className="mb-0.5 block" />
                          <h3 className="text-[0.8rem] font-bold leading-snug group-hover:text-[#C8102E] transition-colors line-clamp-2 text-[#111111]">
                            {art.title}
                          </h3>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* ── AD BANNER (debajo de la noticia principal, colapsa si no hay anuncio) ── */}
        <AdUnit format="leaderboard" slot="home_top" className="mx-auto block text-center my-4" />

        {/* ══════════════════════════════════════════════════════════════════
            BLOQUE 2 — SECCIONES EDITORIALES (solo secciones con noticias)
        ══════════════════════════════════════════════════════════════════ */}
        <div className="divide-y divide-[#E5E5E5]">
          {HOME_SECTIONS.map(({ slug, label }) => {
            const items = sectionData[slug] || [];
            if (items.length === 0) return null;
            return (
              <section key={slug} className="py-7">
                <div className="flex items-center justify-between pb-2 mb-5 border-b-2 border-[#111111]">
                  <h2 className="text-sm font-black uppercase tracking-[0.2em] text-[#111111] flex items-center gap-2">
                    <span className="w-1.5 h-4 bg-[#C8102E] inline-block" />
                    {label}
                  </h2>
                  <Link
                    href={`/categoria/${slug}`}
                    className="text-[11px] font-bold uppercase tracking-wider text-[#C8102E] hover:underline"
                  >
                    Ver más →
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {items.map((art) => (
                    <Link key={art.id} href={`/articulo/${art.slug}`} className="group block">
                      <div className="overflow-hidden mb-3 rounded-sm bg-slate-100 shadow-sm">
                        <PremiumImage
                          src={art.image}
                          alt={art.title}
                          category={art.category}
                          containerClassName="aspect-video w-full"
                          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          width={480}
                        />
                      </div>
                      <CategoryBadge category={art.category} className="mb-1 block" />
                      <h3 className="card-title text-[0.95rem] leading-snug text-[#111111] group-hover:text-[#C8102E] transition-colors line-clamp-2 mb-2">
                        {art.title}
                      </h3>
                      <div className="flex items-center gap-2 text-[10px] text-[#777777] font-medium">
                        <span>Por {art.author || 'Redacción'}</span>
                        <span>•</span>
                        <span>{formatDate(art.publishedAt)}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

      </main>
    </div>
  );
}
