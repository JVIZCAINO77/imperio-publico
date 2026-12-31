// app/nosotros/page.js — Sobre Nosotros (Imperio Público)
import Link from 'next/link';

export const dynamic = 'force-static';

export const metadata = {
  title: 'Sobre Nosotros | Imperio Público — Periodismo Dominicano',
  description: 'Imperio Público es un medio digital independiente dominicano fundado en 2024 para hacer periodismo veraz y responsable. Conoce nuestra historia, misión, visión, valores y equipo.',
  alternates: { canonical: 'https://imperiopublico.com/nosotros' },
};

// Tarjetas de equipo listas para llenar cuando el dueño apruebe los perfiles finales
const TEAM_SLOTS = [1, 2, 3, 4, 5, 6];

const PRINCIPLES = [
  { title: 'Veracidad ante todo', desc: 'Publicamos solo información verificada. Ante la duda, preferimos esperar a la confirmación antes que publicar una primicia equivocada.' },
  { title: 'Independencia editorial', desc: 'Imperio Público no pertenece a ningún partido político, grupo empresarial ni entidad gubernamental. Nuestras decisiones las toma la redacción.' },
  { title: 'Corrección transparente', desc: 'Cuando cometemos un error, lo corregimos de forma explícita y visible indicando qué cambió y por qué.' },
  { title: 'Protección de fuentes', desc: 'Protegemos a nuestras fuentes confidenciales. La reserva de identidad es un compromiso editorial inquebrantable.' },
  { title: 'Contexto y pluralidad', desc: 'Buscamos las versiones de todos los involucrados para que el lector pueda formarse su propio criterio informado.' },
  { title: 'Interés público', desc: 'Nuestra agenda se guía por lo que impacta directamente al ciudadano dominicano dentro y fuera del país.' },
];

export default function NosotrosPage() {
  return (
    <main className="bg-white text-[#111111]">
      {/* Cabecera contenida */}
      <header className="bg-slate-50 border-b border-gray-200 py-10 md:py-12">
        <div className="max-w-5xl mx-auto px-5 md:px-6">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#bb1b21] mb-2 block">
            Nuestra Identidad
          </span>
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight leading-tight text-[#111111] mb-3">
            Sobre <span className="text-[#bb1b21]">Nosotros</span>
          </h1>
          <p className="text-base md:text-lg font-serif text-slate-600 max-w-3xl leading-relaxed">
            Imperio Público es un medio digital independiente dominicano dedicado al periodismo veraz,
            oportuno y comprometido con la realidad de nuestra gente desde 2024.
          </p>
        </div>
      </header>

      {/* Historia + Espacio para imagen de la redacción */}
      <section className="py-12 md:py-14 border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-5 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#bb1b21] mb-2 block">
                Nuestra Historia
              </span>
              <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight mb-5">
                Un medio nacido del compromiso
              </h2>
              <div className="space-y-4 font-serif text-base md:text-[17px] text-slate-700 leading-relaxed">
                <p>
                  <strong>Cuándo se creó:</strong> Imperio Público nació en <strong>2024</strong> como una iniciativa editorial digital en Santo Domingo, República Dominicana, con registro oficial de Nombre Comercial ante la ONAPI (Núm. 931539).
                </p>
                <p>
                  <strong>Para qué se creó:</strong> Surgió de la convicción de que la ciudadanía merece información clara, verificada y directa sobre política, economía, seguridad, deportes y actualidad nacional e internacional, sin sensacionalismo ni intereses partidarios.
                </p>
                <p>
                  <strong>Nuestro compromiso:</strong> Trabajar cada día con rigor periodístico, respeto a la verdad y cercanía con los dominicanos dentro y fuera del país, manteniendo la transparencia y la corrección oportuna como pilares.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              {/* Espacio reservado 16:9 para fotografía futura de la redacción */}
              <div className="aspect-video w-full rounded-lg border-2 border-dashed border-gray-300 bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
                <svg className="w-10 h-10 text-slate-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-xs font-black uppercase tracking-widest text-slate-500">
                  Imagen de la Redacción
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Espacio horizontal 16:9 reservado para fotografía oficial del equipo.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Misión / Visión / Valores */}
      <section className="py-12 md:py-14 border-b border-gray-100 bg-slate-50">
        <div className="max-w-5xl mx-auto px-5 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border-l-4 border-[#bb1b21] pl-5 bg-white p-6 shadow-xs">
              <h2 className="text-[11px] font-black uppercase tracking-[0.25em] text-[#bb1b21] mb-3">Misión</h2>
              <p className="text-base font-serif text-slate-800 leading-relaxed">
                Proveer información veraz, oportuna y accesible a todos los dominicanos, fiscalizando el poder y contribuyendo al debate democrático informado.
              </p>
            </div>
            <div className="border-l-4 border-[#111111] pl-5 bg-white p-6 shadow-xs">
              <h2 className="text-[11px] font-black uppercase tracking-[0.25em] text-[#111111] mb-3">Visión</h2>
              <p className="text-base font-serif text-slate-800 leading-relaxed">
                Ser el portal de noticias de referencia de la República Dominicana y la diáspora dominicana, reconocido por su excelencia editorial e independencia.
              </p>
            </div>
            <div className="border-l-4 border-slate-400 pl-5 bg-white p-6 shadow-xs">
              <h2 className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-800 mb-3">Valores</h2>
              <ul className="space-y-1.5">
                {['Veracidad', 'Objetividad', 'Independencia editorial', 'Responsabilidad social', 'Transparencia', 'Pluralismo'].map((v) => (
                  <li key={v} className="text-sm font-serif text-slate-800 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#bb1b21] rounded-full shrink-0" />
                    {v}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Equipo Editorial — Tarjetas listas para llenar */}
      <section className="py-12 md:py-14 border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-5 md:px-6">
          <div className="mb-8">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#bb1b21] mb-2 block">
              El Personal de Imperio Público
            </span>
            <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Equipo Editorial</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TEAM_SLOTS.map((slot) => (
              <div key={slot} className="bg-slate-50 border border-gray-200 rounded-md p-6 flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full border-2 border-dashed border-gray-300 bg-white flex items-center justify-center mb-4 text-slate-300">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h3 className="text-sm font-black uppercase tracking-tight text-slate-700">
                  Nombre por asignar
                </h3>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#bb1b21] mt-1">
                  Cargo por asignar
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Principios Editoriales */}
      <section className="py-12 md:py-14 border-b border-gray-100 bg-slate-50">
        <div className="max-w-5xl mx-auto px-5 md:px-6">
          <div className="mb-8">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#bb1b21] mb-2 block">Ética Periodística</span>
            <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Principios Editoriales</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="bg-white border border-gray-200 p-6 hover:border-[#bb1b21] transition-colors">
                <h3 className="text-sm font-black uppercase tracking-tight text-[#111111] mb-2">{p.title}</h3>
                <p className="text-sm font-serif text-slate-600 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Correcciones */}
      <section className="py-12 border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-5 md:px-6">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#bb1b21] mb-2 block">Transparencia</span>
          <h2 className="text-2xl font-black uppercase tracking-tight mb-5">Política de Correcciones</h2>
          <div className="space-y-4 font-serif text-base text-slate-700 leading-relaxed">
            <p>Cuando detectamos un error factual en una publicación, procedemos de la siguiente manera:</p>
            <ol className="list-decimal pl-6 space-y-2">
              <li>Añadimos una nota de corrección visible al artículo original indicando qué se corrigió y cuándo.</li>
              <li>Mantenemos la trazabilidad editorial sin borrar la nota silenciosamente.</li>
              <li>En errores significativos, publicamos una aclaración editorial explícita.</li>
            </ol>
            <p>
              Para reportar un error escribe a{' '}
              <a href="mailto:imperiopublico@gmail.com" className="text-[#bb1b21] font-bold hover:underline">
                imperiopublico@gmail.com
              </a>{' '}
              con el asunto &quot;Corrección&quot;.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 bg-[#111111] text-white text-center">
        <div className="max-w-2xl mx-auto px-5 md:px-6">
          <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight mb-3">¿Tienes una historia que contar?</h2>
          <p className="text-slate-300 font-serif text-base mb-6">
            Si tienes una denuncia, información de interés público o quieres colaborar, escríbenos.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/contacto" className="inline-block bg-[#bb1b21] text-white px-8 py-3.5 text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all">
              Contáctanos
            </Link>
            <a href="mailto:imperiopublico@gmail.com" className="inline-block border border-white text-white px-8 py-3.5 text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all">
              Escribir a Redacción
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
