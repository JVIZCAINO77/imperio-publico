// app/articulo/[slug]/page.js — Estructura Editorial SSR 2.0
import { getArticleBySlug, getRelatedArticles, getAllArticles } from '@/lib/serverData';
import { sanitizeHtml, stripHtml } from '@/lib/sanitize'; // Fix C1 + I5
import ReadingProgressBar from '@/components/ReadingProgressBar';
// SocialShare eliminado por decisión editorial (panel flotante lateral)
// import SocialShare from '@/components/SocialShare';
import AudioReader from '@/components/AudioReader';
import AdUnit from '@/components/AdUnit';
import NewsletterBox from '@/components/NewsletterBox';
import ArticleCard from '@/components/ArticleCard';
import { formatDate, getCategoryBySlug, parseTags, SITE_CONFIG, calculateReadingTime, CATEGORIES } from '@/lib/data';

import Image from 'next/image';
import Link from 'next/link';
import PremiumImage from '@/components/PremiumImage';
import ViewCounter from '@/components/ViewCounter';
import { notFound } from 'next/navigation';

export const revalidate = 86400; // ISR: 24 horas — los artículos publicados no cambian; se purga bajo demanda si se editan.

// C-2: Pre-render los 100 slugs más recientes en build para eliminar cold-starts
export async function generateStaticParams() {
  const articles = await getAllArticles();
  return articles.slice(0, 100).map(a => ({ slug: a.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) return { title: 'Noticia no encontrada | Imperio Público' };

  const tags = Array.isArray(article.tags) ? article.tags : [];

  return {
    title: `${article.title} | ${SITE_CONFIG.name}`,
    description: article.excerpt || article.content?.substring(0, 160),
    keywords: tags.join(', '),
    openGraph: {
      title: article.title,
      description: article.excerpt,
      url: `${SITE_CONFIG.url}/articulo/${slug}`,
      siteName: SITE_CONFIG.name,
      // OG image dinámica con diseño de marca — aumenta CTR en redes sociales
      images: [{
        url: `${SITE_CONFIG.url}/api/og?slug=${slug}`,
        width: 1080,
        height: 1350,
        alt: article.title,
      }],
      type: 'article',
      publishedTime: article.publishedAt,
      modifiedTime: article.updated_at || article.publishedAt,
      authors: [article.author || SITE_CONFIG.name],
      section: article.category,
      tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.excerpt,
      // I-2: fallback a imagen OG dinámica si article.image es null
      images: [article.image || `${SITE_CONFIG.url}/api/og?slug=${slug}`],
      site: SITE_CONFIG.twitterHandle,
    },
    alternates: {
      canonical: `${SITE_CONFIG.url}/articulo/${slug}`,
    },
    robots: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  };
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) notFound();

  // Artículos relacionados: primero de la misma categoría, luego generales
  // I-4: pedir 9 para tener 6 únicos en sidebar y 3 distintos en sección inferior
  const related = await getRelatedArticles(article.id, article.category, 9);

  const cleanText = (str) => {
    if (!str) return '';
    return str
      .replace(/#+/g, '')
      .replace(/_{1,}/g, '')
      .replace(/\\+n/g, ' ')
      .trim();
  };

  const displayTitle = cleanText(article.title);
  const displayExcerpt = cleanText(article.excerpt);

  // Procesamiento de párrafos más robusto
  // Fix I2: regex mejorados para limpiar bloques SEO generados por el bot
  const paragraphs = (article.content || '')
    .replace(/\\+n/g, '\n')
    // Fix I2: elimina bloques de etiquetas SEO al FINAL del contenido con variantes de espaciado
    .replace(/\n[\s\*]*(?:etiquetas?\s*(?:seo)?|palabras?\s*claves?|keywords?)\s*:?[\s\S]*$/i, '')
    .split('\n')
    .map(p => p.trim())
    .filter(p => p !== '' && p !== '---')
    .map(p => p.replace(/^#+\s*/g, ''));

  // Normalize tags: handles array, Postgres {"a","b"}, JSON ["a","b"] or plain comma-string
  const tagsList = parseTags(article.tags);

  const articleUrl = `${SITE_CONFIG.url}/articulo/${article.slug}`;
  // I-3: stripHtml para no contar tags HTML como palabras en el JSON-LD
  const wordCount = article.content ? stripHtml(article.content).split(/\s+/).filter(Boolean).length : 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": articleUrl
    },
    "url": articleUrl,
    "headline": displayTitle,
    "description": displayExcerpt,
    "image": [
      {
        "@type": "ImageObject",
        "url": article.image,
        "width": 1200,
        "height": 630
      }
    ],
    "datePublished": article.publishedAt,
    "dateModified": article.updated_at || article.publishedAt,
    "author": [{
      "@type": "Person",
      "name": article.author || "Redacción Imperio Público",
      "url": SITE_CONFIG.url
    }],
    "publisher": {
      "@type": "Organization",
      "name": SITE_CONFIG.name,
      "url": SITE_CONFIG.url,
      "logo": {
        "@type": "ImageObject",
        "url": `${SITE_CONFIG.url}${SITE_CONFIG.logo}`,
        "width": 200,
        "height": 60
      }
    },
    "keywords": tagsList.join(', '),
    "articleSection": article.category,
    "inLanguage": "es-DO",
    "wordCount": wordCount,
    "isAccessibleForFree": true,
    "isPartOf": {
      "@type": "WebSite",
      "name": SITE_CONFIG.name,
      "url": SITE_CONFIG.url
    }
  };

  const sectionLabel = getCategoryBySlug(article.category)?.label || 'Nacional';
  const exactDateTime = article.publishedAt
    ? new Date(article.publishedAt).toLocaleString('es-DO', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'America/Santo_Domingo',
      })
    : '';

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="bg-background min-h-screen transition-colors duration-500">
        <ReadingProgressBar title={displayTitle} />
        {/* SocialShare eliminado — panel flotante lateral */}
        {/* Contador de vistas — invisible, fire & forget */}
        <ViewCounter slug={article.slug} />

        <div className="max-w-6xl mx-auto px-5 md:px-6 py-5 md:py-8">

          {/* 1. CABECERA EDITORIAL COMPACTA (estilo referencia El Nuevo Diario) */}
          <header className="mb-6 border-b border-slate-200 pb-5">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <Link
                href={`/categoria/${article.category || 'noticias'}`}
                className="bg-[#C8102E] text-white px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-black transition-colors"
              >
                {sectionLabel}
              </Link>
              {article.trending && (
                <span className="flex items-center gap-1.5 bg-black text-white px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.2em]">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></span>
                  Tendencia
                </span>
              )}
              {article.featured && !article.trending && (
                <span className="bg-slate-900 text-white px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.2em]">
                  Impacto
                </span>
              )}
            </div>

            <h1 className="editorial-title text-[1.75rem] sm:text-[2.1rem] md:text-[2.5rem] lg:text-[2.75rem] leading-[1.12] tracking-[-0.02em] font-black text-black mb-3">
              {displayTitle}
            </h1>

            {displayExcerpt && (
              <p className="text-[1.0625rem] md:text-[1.1875rem] font-serif text-slate-600 leading-[1.5] line-clamp-2 max-w-4xl mb-4">
                {displayExcerpt}
              </p>
            )}

            {/* Firma, avatar, fecha/hora exacta y tiempo de lectura compactos arriba */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
              <div className="flex items-center gap-2.5">
                {article.author_avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={article.author_avatar}
                    alt={article.author || 'Autor'}
                    className="w-8 h-8 rounded-full object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-[11px] font-black uppercase">
                    {(article.author?.[0] || 'I')}
                  </div>
                )}
                <span className="font-bold text-slate-900">
                  Por {article.author || 'Redacción Imperio Público'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-500">
                <time dateTime={article.publishedAt}>{exactDateTime}</time>
                <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                <span className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  {calculateReadingTime(article.content)} min de lectura
                </span>
              </div>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">

            <div className="lg:col-span-8 space-y-6">

              <figure className="mb-6 group">
                <PremiumImage
                  src={article.image || null}
                  alt={article.imageAlt || article.title}
                  category={article.category}
                  containerClassName="w-full aspect-video bg-slate-100 rounded-xl overflow-hidden shadow-md border border-slate-100"
                  className="w-full h-full object-cover object-center transition-transform group-hover:scale-[1.01] duration-700"
                  priority={true}
                  width={1200}
                />
                {article.imageAlt && (
                  <figcaption className="mt-2.5 text-left text-xs md:text-[13px] italic text-slate-500 leading-snug">
                    {article.imageAlt}
                  </figcaption>
                )}
              </figure>

              <AudioReader title={displayTitle} excerpt={displayExcerpt} text={stripHtml(article.content)} />

              <div className="prose-news pt-4">
                {article.content?.trim().startsWith('<') ? (
                  // Fix C1: sanitizar HTML antes de renderizar — elimina XSS stored
                  <div
                    className="article-html-content"
                    dangerouslySetInnerHTML={{
                      __html: sanitizeHtml(
                        article.content
                          .replace(/\\+n/g, '<br/>')
                          .replace(/#+\s*/g, '')
                          .replace(/<p[^>]*>(?:\s|&nbsp;)*<\/p>/gi, '')
                          .replace(/<p([^>]*)>/, (match, attrs) => {
                            return `<p class="paragraph-text"${attrs}>`;
                          })
                      )
                    }}
                  />
                ) : (
                  <div className="">
                    {paragraphs.map((rawP, i) => {
                      const isSubheading = rawP.startsWith('##');
                      const p = rawP.replace(/#+/g, '').replace(/_/g, '').trim();
                      if (p.length === 0) return null;

                      const imgMatch = p.trim().match(/^!\[(.*?)\]\((.*?)\)$/);
                      if (imgMatch) {
                        const alt = imgMatch[1];
                        const src = imgMatch[2];
                        return (
                          <figure key={i} className="my-10 -mx-4 md:-mx-8">
                            <PremiumImage
                              src={src}
                              alt={alt}
                              containerClassName="w-full shadow-xl border border-slate-100 rounded-xl"
                              className="w-full h-auto object-contain block mx-auto"
                            />
                            {alt && <figcaption className="mt-3 px-4 text-center overline-label !text-slate-400">Figura: {alt}</figcaption>}
                          </figure>
                        );
                      }

                      if (isSubheading) {
                        return (
                          <h2 key={i} className="text-2xl md:text-3xl font-black text-black uppercase tracking-tighter mt-10 mb-4 border-l-4 border-red-600 pl-4 italic">
                            {p}
                          </h2>
                        );
                      }

                      // C-1: sanitizar el HTML inline generado por markdown antes de renderizar
                      const formattedText = sanitizeHtml(
                        p
                          .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold">$1</strong>')
                          .replace(/\*(.*?)\*/g, '<em class="italic text-slate-500">$1</em>')
                      );

                      return (
                        <div key={i} className="relative">
                          <div
                            className="paragraph-text"
                            dangerouslySetInnerHTML={{ __html: formattedText }}
                          />
                          {/* M-3: Ad en párrafo 3 — da más contexto antes de interrumpir */}
                          {i === 2 && <AdUnit format="in-article" slot="article_mid" className="my-6 py-4 border-y border-slate-100" />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* SECCIÓN DE TEMAS Y AUTOR */}
              <div className="mt-12 space-y-8 border-t border-slate-100 pt-8">
                {article.source_link && (
                  <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-sm border-l-4 border-slate-300">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Fuente:</span>
                    <a
                      href={article.source_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-bold text-red-600 hover:underline uppercase tracking-tight flex items-center gap-1"
                    >
                      {article.source_name || (article.source_link.includes('deultimominuto') ? 'De Último Minuto' : article.source_link.includes('desenredandodr') ? 'Desenredando RD' : 'Ver Fuente Original')}
                      <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                    </a>
                  </div>
                )}

                {tagsList.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-black text-white px-2 py-1 text-[10px] font-black uppercase tracking-widest leading-none">TEMAS:</span>
                    <div className="flex flex-wrap gap-2">
                      {tagsList.map((tag, idx) => (
                        <Link
                          key={idx}
                          href={`/buscar?q=${encodeURIComponent(tag)}`}
                          className="border border-slate-200 px-3 py-1 text-[10px] font-bold text-slate-500 uppercase hover:bg-red-600 hover:text-white hover:border-red-600 transition-all"
                        >
                          #{tag}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <div className="bg-slate-50 border border-slate-100 px-5 py-4 rounded-sm flex items-center gap-4">
                  <div className="relative w-11 h-11 flex-shrink-0">
                    {article.author_avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={article.author_avatar}
                        alt={article.author}
                        className="w-full h-full rounded-full object-cover border border-slate-200"
                        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                      />
                    ) : null}
                    <div className={`w-full h-full bg-slate-200 flex items-center justify-center text-slate-500 font-black text-sm rounded-full ${article.author_avatar ? 'hidden' : 'flex'}`}>
                      {article.author?.[0] || 'A'}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black text-slate-900 uppercase tracking-wide">
                      {article.author || 'Redacción Imperio Público'}
                    </p>
                    <p className="text-xs text-slate-500 font-serif italic line-clamp-2">
                      {article.author_bio || 'Equipo editorial de Imperio Público.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <aside className="lg:col-span-4 border-l border-gray-100 lg:pl-12">
              <div className="sticky top-32">
                <h2 className="section-title w-full">Lo más reciente</h2>
                <div className="space-y-8 mt-8">
                  {/* I-4: primeros 6 para el sidebar */}
                  {related.slice(0, 6).map((a, idx) => (
                    <Link key={a.id} href={`/articulo/${a.slug}`} className="group flex gap-5 items-start border-b border-slate-50 pb-6 last:border-0">
                      <span className="text-4xl font-black text-slate-100 font-serif group-hover:text-red-600 transition-colors leading-none">{idx + 1}</span>
                      <div>
                        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 block mb-2">{getCategoryBySlug(a.category)?.label}</span>
                        <h3 className="text-[13px] font-black uppercase tracking-tight leading-tight group-hover:underline">{a.title}</h3>
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="mt-16">
                  <AdUnit format="rectangle" slot="article_sidebar" />
                </div>
              </div>
            </aside>
          </div>

          {/* ── COMPARTE ESTA NOTICIA — WhatsApp + Redes ──────────────── */}
          <div className="mt-8 mb-4">
            <div className="bg-slate-50 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6">
              <div className="flex-1 text-center md:text-left">
                <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-400 mb-1">¿Te gustó esta noticia?</p>
                <p className="text-xl font-black text-slate-900 leading-tight">Compártela con tus amigos</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 justify-center">
                {/* WhatsApp */}
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(displayTitle + ' — ' + SITE_CONFIG.url + '/articulo/' + article.slug)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm px-5 py-3 rounded-xl transition-all hover:scale-105 shadow-lg shadow-emerald-500/30"
                  title="Compartir en WhatsApp"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                  WhatsApp
                </a>
                {/* Facebook */}
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SITE_CONFIG.url + '/articulo/' + article.slug)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-black text-sm px-5 py-3 rounded-xl transition-all hover:scale-105 shadow-lg shadow-blue-600/30"
                  title="Compartir en Facebook"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>
                  Facebook
                </a>
                {/* X / Twitter */}
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(displayTitle)}&url=${encodeURIComponent(SITE_CONFIG.url + '/articulo/' + article.slug)}&via=imperiopublico`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-black hover:bg-gray-900 text-white font-black text-sm px-5 py-3 rounded-xl transition-all hover:scale-105 shadow-lg shadow-black/20"
                  title="Compartir en X (Twitter)"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.932zm-1.292 19.49h2.039L6.486 3.24H4.298l13.311 17.403z" /></svg>
                  X
                </a>
                {/* Instagram — abre perfil de Imperio Público */}
                <a
                  href="https://www.instagram.com/imperiopublico/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-white font-black text-sm px-5 py-3 rounded-xl transition-all hover:scale-105 shadow-lg"
                  style={{ background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)' }}
                  title="Ver en Instagram"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" /></svg>
                  Instagram
                </a>
              </div>
            </div>
          </div>

          <section className="mt-20 pt-10 border-t-4 border-black">
            <h2 className="text-4xl font-black uppercase tracking-tighter mb-10 italic">Más Noticias Relacionadas</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* I-4: artículos 6-9, distintos a los del sidebar */}
              {related.slice(6, 9).map(a => (
                <ArticleCard key={a.id} article={a} variant="medium" className="bg-slate-50 p-6 border border-gray-100" />
              ))}
            </div>
          </section>

        </div>
      </article>

      {/* Newsletter - Full Width and Edge to Edge */}
      <div className="w-full">
        <NewsletterBox />
      </div>
    </>
  );
}
