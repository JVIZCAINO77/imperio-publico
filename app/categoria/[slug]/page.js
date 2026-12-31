// app/categoria/[slug]/page.js — Página de Categoría (Imperio Público 2.0)
import { notFound } from 'next/navigation';
import { getArticlesByCategory } from '@/lib/serverData';
import { getCategoryBySlug, CATEGORIES, SITE_CONFIG } from '@/lib/data';
import ArticleCard from '@/components/ArticleCard';
import AdUnit from '@/components/AdUnit';

// ISR de respaldo: 1 hora — se purga bajo demanda al publicar en esta categoría
export const revalidate = 3600;

// Pre-renderiza las 12 categorías en build time (SSG).
// Se sirven desde el CDN de Vercel como HTML estático — carga instantánea.
export function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ slug: cat.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) return { title: 'Categoría no encontrada' };

  const articles = await getArticlesByCategory(slug, 1);
  const title = `${cat.label} — Imperio Público`;
  const description = `Últimas noticias de ${cat.label} en Imperio Público. Información veraz, análisis editorial y cobertura en tiempo real sobre ${cat.label.toLowerCase()} en República Dominicana y el mundo.`;

  return {
    title,
    description,
    ...(articles.length === 0 ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      canonical: `${SITE_CONFIG.url}/categoria/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `https://imperiopublico.com/categoria/${slug}`,
      siteName: 'Imperio Público',
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: `${cat.label} — Imperio Público` }],
      type: 'website',
      locale: 'es_DO',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const articles = await getArticlesByCategory(slug, 20);
  const cat = getCategoryBySlug(slug);

  if (!cat) notFound();

  const heroArticles = articles.slice(0, 2);
  const remainingArticles = articles.slice(2);

  return (
    <main className="bg-white min-h-screen">
      
      <div className="max-w-[1280px] mx-auto px-4 md:px-8 pt-0 pb-14">
        {/* Banda fina y discreta de Categoría */}
        <div className="border-b border-gray-200 py-2 mb-5 flex items-center justify-between gap-2">
          <h1 className="text-xs md:text-sm font-black uppercase tracking-[0.22em] text-[#bb1b21] flex items-center gap-2">
            <span className="w-1.5 h-3.5 bg-[#bb1b21] inline-block" />
            {cat.label}
          </h1>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Imperio Público
          </span>
        </div>

        {heroArticles.length > 0 ? (
          <div className="flex flex-col gap-8">
             {/* First Highlight */}
             <div className="border-b border-gray-100 pt-0 pb-12">
                <ArticleCard article={heroArticles[0]} variant="hero" />
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
                {/* Main Feed */}
                <div className="lg:col-span-8 flex flex-col gap-6">
                   {/* Second Highlight (Wide) */}
                   {heroArticles[1] && <ArticleCard article={heroArticles[1]} variant="wide" />}
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8">
                      {remainingArticles.map(a => (
                        <ArticleCard key={a.id} article={a} variant="medium" />
                      ))}
                   </div>
                </div>

                {/* Sidebar */}
                <aside className="lg:col-span-4 border-l border-gray-100 pl-0 lg:pl-16 space-y-12">
                   <div className="sticky top-32 space-y-12">
                      <div className="bg-white p-0">
                         <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-black mb-8 pb-3 border-b border-gray-100 italic">Tendencias en {cat.label}</h2>
                         <div className="space-y-4">
                            {remainingArticles.slice(0, 6).map(a => (
                              <ArticleCard key={a.id} article={a} variant="minimal" />
                            ))}
                         </div>
                      </div>
                      <AdUnit format="rectangle" slot="category_top" />
                   </div>
                </aside>
             </div>
          </div>
        ) : (
          <div className="py-10 text-center text-slate-500 border-b border-gray-100">
            <p className="text-sm font-semibold">No hay publicaciones recientes en {cat.label} todavía.</p>
          </div>
        )}
      </div>
    </main>
  );
}
