'use client';
import Image from 'next/image';
import { useState, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CATEGORIES } from '@/lib/data';
import * as ga from '@/lib/analytics';
import ServiceWidgets from './ServiceWidgets';
import MobileMenu from './MobileMenu';
import MegaMenu from './MegaMenu';

const NAV_MAIN = ['politica', 'policia', 'deportes', 'economia', 'internacional', 'tecnologia', 'entretenimiento'];

export default function Header({ activeCategories = [] }) {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isExtraOpen, setIsExtraOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [tickerItems, setTickerItems] = useState([]);

  const currentDate = useSyncExternalStore(
    () => () => {},
    () => {
      const now = new Date();
      const dateStr = now.toLocaleDateString('es-DO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      return dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
    },
    () => ''
  );

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isMenuOpen]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchTicker = async () => {
      try {
        const res = await fetch('/api/articles/latest?limit=6', { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data)) {
          const nowMs = Date.now();
          const recent = data.filter((item) => {
            if (!item?.publishedAt) return false;
            return nowMs - new Date(item.publishedAt).getTime() < 24 * 60 * 60 * 1000;
          });
          setTickerItems(recent);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Ticker fetch error:', err);
        }
      }
    };
    const timer = setTimeout(fetchTicker, 1200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      ga.event({ action: 'search', category: 'engagement', label: searchQuery.trim() });
      router.push(`/buscar?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const activeSet = new Set(activeCategories);
  const navCategories = CATEGORIES
    .filter((cat) => {
      if (!NAV_MAIN.includes(cat.slug)) return false;
      return activeCategories.length > 0 ? activeSet.has(cat.slug) : true;
    })
    .sort((a, b) => NAV_MAIN.indexOf(a.slug) - NAV_MAIN.indexOf(b.slug));

  const todayHeadline = tickerItems[0] || null;

  return (
    <header className="sticky top-0 z-[100] w-full bg-white shadow-sm">
      {/* 1. Barra principal compacta blanca: hamburguesa + logo pequeño + buscador */}
      <div className="w-full bg-white border-b border-gray-200">
        <div className="max-w-[1280px] mx-auto px-3 md:px-8 h-12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              id="nav-extra-toggle"
              onClick={() => {
                if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                  setIsMenuOpen((v) => !v);
                } else {
                  setIsExtraOpen((v) => !v);
                }
              }}
              aria-expanded={isExtraOpen || isMenuOpen}
              aria-haspopup="true"
              aria-label="Menú de navegación"
              className="flex items-center justify-center w-8 h-8 rounded bg-[#111111] text-white hover:bg-[#bb1b21] transition-colors shrink-0"
            >
              <svg width="16" height="13" viewBox="0 0 22 17" fill="none">
                <rect y="0" width="22" height="2.6" rx="1.3" fill="#fff" />
                <rect y="7" width="22" height="2.6" rx="1.3" fill="#fff" />
                <rect y="14" width="22" height="2.6" rx="1.3" fill="#fff" />
              </svg>
            </button>

            <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity shrink-0">
              <div className="relative h-7 w-7 shrink-0">
                <Image
                  src="/icon.png"
                  alt="Logo Imperio Público"
                  fill
                  priority
                  sizes="28px"
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-base md:text-lg font-black tracking-tight text-[#0f0f0f] font-serif">
                  Imperio<span className="text-[#bb1b21]">Público</span>
                </span>
                <span className="hidden sm:block text-[8px] font-semibold text-gray-500 italic tracking-wide border-t border-[#bb1b21] pt-0.5 mt-0.5">
                  La Autoridad de la Actualidad
                </span>
              </div>
            </Link>
          </div>

          <form
            onSubmit={handleSearch}
            className="flex items-center bg-gray-100 rounded-full px-3 py-1 border border-transparent focus-within:border-[#bb1b21] focus-within:bg-white transition-all shrink-0"
          >
            <input
              type="text"
              placeholder="Buscar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent outline-none text-xs font-medium text-gray-800 w-24 sm:w-40 md:w-48 transition-all placeholder:text-gray-400"
            />
            <button
              type="submit"
              className="ml-1.5 text-gray-700 hover:text-[#bb1b21] transition-colors"
              aria-label="Ejecutar búsqueda"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </form>
        </div>
      </div>

      {/* 2. Barra roja de secciones con letras blancas */}
      {navCategories.length > 0 && (
        <nav aria-label="Secciones principales" className="w-full bg-[#bb1b21] text-white">
          <div className="max-w-[1280px] mx-auto px-2 md:px-8">
            <ul className="flex items-center md:justify-center overflow-x-auto no-scrollbar gap-1 md:gap-4 py-1">
              {navCategories.map((cat) => (
                <li key={cat.slug} className="shrink-0">
                  <Link
                    href={`/categoria/${cat.slug}`}
                    className="block px-2.5 py-0.5 text-[12px] md:text-[13px] font-bold text-white/95 hover:text-white hover:underline underline-offset-4 transition-all whitespace-nowrap"
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}

      {/* 3. Línea fina de última hora en móvil (solo si hay notas de hoy) */}
      {todayHeadline && (
        <div className="md:hidden bg-[#111111] text-white px-3 py-1 flex items-center gap-2 text-[11px]">
          <span className="bg-[#bb1b21] text-white text-[9px] font-black uppercase px-1.5 py-0.5 rounded-[2px] shrink-0">
            Última Hora
          </span>
          <span className="text-[10px] font-bold text-red-400 tabular-nums shrink-0">
            {new Date(todayHeadline.publishedAt).toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit' })}
          </span>
          <Link href={`/articulo/${todayHeadline.slug}`} className="truncate font-medium hover:underline">
            {todayHeadline.title}
          </Link>
        </div>
      )}

      {/* 4. Línea fina de utilidad en escritorio: fecha, Santo Domingo, hora, dólar/euro, Nosotros y Contacto */}
      <div className="border-b border-gray-200 bg-slate-50 hidden md:block">
        <div className="max-w-[1280px] mx-auto px-5 md:px-8 h-7 flex items-center justify-between gap-4 text-[11px]">
          <span className="font-semibold text-gray-700 whitespace-nowrap shrink-0">
            {currentDate}
          </span>
          <div className="flex items-center gap-4 shrink-0">
            <ServiceWidgets />
            <div className="h-3.5 w-px bg-gray-300" />
            <div className="flex items-center gap-3 text-[10px] font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap">
              <Link href="/nosotros" className="hover:text-[#bb1b21] transition-colors">Nosotros</Link>
              <Link href="/contacto" className="hover:text-[#bb1b21] transition-colors">Contacto</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mega Menu */}
      <MegaMenu isOpen={isExtraOpen} onClose={() => setIsExtraOpen(false)} activeCategories={activeCategories} />

      {/* Mobile Menu Drawer */}
      <MobileMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} tickerItems={tickerItems} activeCategories={activeCategories} />
    </header>
  );
}
