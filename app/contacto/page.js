// app/contacto/page.js — Página de Contacto (Imperio Público)
'use client';
import { useState } from 'react';
import { SITE_CONFIG } from '@/lib/data';

export default function ContactoPage() {
  const [form, setForm] = useState({ nombre: '', email: '', asunto: '', mensaje: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const subject = encodeURIComponent(`[Imperio Público] ${form.asunto} — ${form.nombre}`);
    const body = encodeURIComponent(`Nombre: ${form.nombre}\nCorreo: ${form.email}\nAsunto: ${form.asunto}\n\nMensaje:\n${form.mensaje}`);
    window.location.href = `mailto:imperiopublico@gmail.com?subject=${subject}&body=${body}`;
    await new Promise((r) => setTimeout(r, 600));
    setSent(true);
    setLoading(false);
  };

  return (
    <main className="bg-white text-[#111111]">
      {/* Encabezado contenido */}
      <header className="bg-slate-50 border-b border-gray-200 py-10 md:py-12 mb-10 md:mb-14">
        <div className="max-w-5xl mx-auto px-5 md:px-6">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#bb1b21] mb-2 block">
            Canales Directos
          </span>
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight leading-tight mb-3">
            Contáctanos
          </h1>
          <p className="text-base md:text-lg font-serif text-slate-600 max-w-3xl leading-relaxed">
            Estamos aquí para escucharte. Utiliza nuestros canales oficiales para denuncias, colaboraciones, correcciones o publicidad.
          </p>
        </div>
      </header>

      {/* Grid: Formulario + Información de Contacto */}
      <section className="pb-16 md:pb-20">
        <div className="max-w-5xl mx-auto px-5 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">

            {/* Formulario */}
            <div className="lg:col-span-7">
              {sent ? (
                <div className="text-center py-14 px-6 border border-gray-200 rounded-md">
                  <div className="w-14 h-14 bg-green-600 flex items-center justify-center mx-auto mb-5 rounded-full">
                    <svg width="24" height="24" fill="white" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" /></svg>
                  </div>
                  <h2 className="text-2xl font-black uppercase tracking-tight mb-3">¡Mensaje Enviado!</h2>
                  <p className="text-slate-700 font-serif text-base">
                    Nos pondremos en contacto contigo en las próximas 24 horas.
                  </p>
                  <button
                    type="button"
                    onClick={() => { setSent(false); setForm({ nombre: '', email: '', asunto: '', mensaje: '' }); }}
                    className="mt-6 px-7 py-3.5 bg-[#111111] text-white text-xs font-black uppercase tracking-widest hover:bg-[#bb1b21] transition-all"
                  >
                    Enviar Otro Mensaje
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="nombre" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                        Nombre Completo *
                      </label>
                      <input
                        id="nombre"
                        name="nombre"
                        type="text"
                        value={form.nombre}
                        onChange={handleChange}
                        required
                        placeholder="Tu nombre"
                        className="w-full border border-gray-300 rounded-sm px-4 py-3 text-base font-medium focus:border-[#bb1b21] focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                        Correo Electrónico *
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        placeholder="tu@correo.com"
                        className="w-full border border-gray-300 rounded-sm px-4 py-3 text-base font-medium focus:border-[#bb1b21] focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="asunto" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Asunto *
                    </label>
                    <select
                      id="asunto"
                      name="asunto"
                      value={form.asunto}
                      onChange={handleChange}
                      required
                      className="w-full border border-gray-300 rounded-sm px-4 py-3 text-base font-medium bg-white focus:border-[#bb1b21] focus:outline-none transition-colors"
                    >
                      <option value="">Selecciona un tema</option>
                      <option value="Denuncia o Investigación">Denuncia o Investigación</option>
                      <option value="Quiero Colaborar">Quiero Colaborar</option>
                      <option value="Publicidad">Publicidad</option>
                      <option value="Corrección de Artículo">Corrección de Artículo</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="mensaje" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Mensaje *
                    </label>
                    <textarea
                      id="mensaje"
                      name="mensaje"
                      value={form.mensaje}
                      onChange={handleChange}
                      required
                      rows={5}
                      placeholder="Escribe aquí tu mensaje..."
                      className="w-full border border-gray-300 rounded-sm p-4 text-base font-serif leading-relaxed focus:border-[#bb1b21] focus:outline-none resize-y transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full md:w-auto bg-[#bb1b21] text-white px-10 py-4 text-xs font-black uppercase tracking-widest hover:bg-[#111111] disabled:opacity-60 transition-all rounded-sm"
                  >
                    {loading ? 'Enviando...' : 'Enviar Mensaje'}
                  </button>
                </form>
              )}
            </div>

            {/* Info de contacto */}
            <div className="lg:col-span-5 space-y-8">
              <div className="border-l-4 border-[#bb1b21] pl-5">
                <h2 className="text-[11px] font-black uppercase tracking-widest text-[#bb1b21] mb-2">
                  Correo Oficial del Periódico
                </h2>
                <a href="mailto:imperiopublico@gmail.com" className="text-lg md:text-xl font-black text-[#111111] hover:text-[#bb1b21] transition-colors break-all">
                  imperiopublico@gmail.com
                </a>
                <p className="text-xs text-slate-500 mt-1">Redacción, denuncias, publicidad y correcciones</p>
              </div>

              <div className="border-l-4 border-[#111111] pl-5">
                <h2 className="text-[11px] font-black uppercase tracking-widest text-[#111111] mb-2">
                  Teléfono y Línea Confidencial
                </h2>
                <a href="tel:+18296371008" className="text-lg md:text-xl font-black text-[#111111] hover:text-[#bb1b21] transition-colors">
                  (829) 637-1008
                </a>
                <p className="text-xs font-bold text-slate-700 mt-1">José Vizcaíno · Dirección</p>
              </div>

              <div className="border-l-4 border-slate-300 pl-5">
                <h2 className="text-[11px] font-black uppercase tracking-widest text-slate-600 mb-2">
                  Sitio Web Oficial
                </h2>
                <a href="https://www.imperiopublico.com" className="text-base font-bold text-[#111111] hover:text-[#bb1b21] transition-colors">
                  https://www.imperiopublico.com
                </a>
              </div>

              {/* Horario */}
              <div className="bg-slate-50 p-6 rounded-sm border border-gray-200">
                <h2 className="text-[11px] font-black uppercase tracking-widest text-[#111111] mb-4">
                  Horario de Atención
                </h2>
                <div className="space-y-2 text-sm font-serif text-slate-700">
                  <div className="flex justify-between">
                    <span className="font-bold font-sans text-xs uppercase tracking-wide">Lunes – Viernes</span>
                    <span>8:00 AM – 6:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-bold font-sans text-xs uppercase tracking-wide">Sábado</span>
                    <span>9:00 AM – 1:00 PM</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span className="font-bold font-sans text-xs uppercase tracking-wide">Domingo</span>
                    <span>Cerrado</span>
                  </div>
                </div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#bb1b21] mt-4">
                  Urgencias periodísticas: 24/7
                </p>
              </div>

              {/* Redes Sociales */}
              <div className="border-l-4 border-[#bb1b21] pl-5 pt-1">
                <h2 className="text-[11px] font-black uppercase tracking-widest text-[#bb1b21] mb-4">
                  Síguenos en Redes
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <a href={SITE_CONFIG.social.facebook} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 group" aria-label="Síguenos en Facebook">
                    <div className="w-9 h-9 border border-gray-200 flex items-center justify-center group-hover:bg-[#111111] group-hover:text-white transition-all">
                      <span className="text-[10px] font-black">FB</span>
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider">Facebook</span>
                  </a>
                  <a href={SITE_CONFIG.social.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 group" aria-label="Síguenos en Instagram">
                    <div className="w-9 h-9 border border-gray-200 flex items-center justify-center group-hover:bg-[#111111] group-hover:text-white transition-all">
                      <span className="text-[10px] font-black">IG</span>
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider">Instagram</span>
                  </a>
                  <a href={SITE_CONFIG.social.twitter} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 group" aria-label="Síguenos en X">
                    <div className="w-9 h-9 border border-gray-200 flex items-center justify-center group-hover:bg-[#111111] group-hover:text-white transition-all">
                      <span className="text-[10px] font-black">X</span>
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider">Twitter / X</span>
                  </a>
                  <a href={SITE_CONFIG.social.youtube} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 group" aria-label="Síguenos en YouTube">
                    <div className="w-9 h-9 border border-gray-200 flex items-center justify-center group-hover:bg-[#111111] group-hover:text-white transition-all">
                      <span className="text-[10px] font-black">YT</span>
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider">YouTube</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
