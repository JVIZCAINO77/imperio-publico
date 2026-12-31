// app/politica-editorial/page.js — Política Editorial (Imperio Público)
export const dynamic = 'force-static';

export const metadata = {
  title: 'Política Editorial | Imperio Público',
  description: 'Conoce los principios, procesos y estándares editoriales que rigen la producción de contenido periodístico en Imperio Público. Transparencia total sobre cómo trabajamos.',
  alternates: { canonical: 'https://imperiopublico.com/politica-editorial' },
};

export default function PoliticaEditorialPage() {
  return (
    <main className="bg-white min-h-screen text-[#111111]">
      <header className="bg-slate-50 border-b border-gray-200 py-10 md:py-12">
        <div className="max-w-4xl mx-auto px-5 md:px-6">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#bb1b21] mb-2 block">Cómo Trabajamos</span>
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight leading-tight mb-3">
            Política <span className="text-[#bb1b21]">Editorial</span>
          </h1>
          <p className="text-base md:text-lg font-serif text-slate-600 leading-relaxed">
            Este documento describe los estándares, procesos y principios éticos que rigen toda
            la producción periodística de Imperio Público.
          </p>
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mt-3">
            Última actualización: Diciembre 2026
          </p>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-5 md:px-6 py-12 space-y-12">
        <section>
          <h2 className="text-xl font-black uppercase tracking-tight mb-4 border-l-4 border-[#bb1b21] pl-4">
            1. Independencia Editorial
          </h2>
          <div className="space-y-3 font-serif text-base md:text-[17px] text-slate-700 leading-relaxed pl-5">
            <p>Imperio Público es un medio de comunicación digital independiente. No pertenece ni está afiliado a ningún partido político, organización gubernamental, grupo empresarial ni institución religiosa de la República Dominicana o del exterior.</p>
            <p>Las decisiones sobre qué noticias publicar, cómo enfocarlas y qué fuentes consultar las toma exclusivamente el equipo editorial, sin interferencia de anunciantes ni patrocinadores.</p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-black uppercase tracking-tight mb-4 border-l-4 border-[#bb1b21] pl-4">
            2. Proceso de Verificación de la Información
          </h2>
          <div className="space-y-3 font-serif text-base md:text-[17px] text-slate-700 leading-relaxed pl-5">
            <p>Antes de publicar cualquier noticia, seguimos este proceso:</p>
            <ol className="list-decimal pl-6 space-y-2">
              <li><strong>Identificación de fuentes primarias:</strong> Buscamos documentos oficiales, declaraciones directas y testimonios de primera mano.</li>
              <li><strong>Contraste con múltiples fuentes</strong> en noticias de alto impacto.</li>
              <li><strong>Consulta a los aludidos:</strong> Cuando una noticia involucra a una persona o institución, buscamos su versión.</li>
              <li><strong>Revisión editorial:</strong> Verificamos la coherencia entre titular, bajada, foto, pie de foto y contenido.</li>
              <li><strong>Autoría visible:</strong> Cada artículo identifica claramente a su autor o sección responsable.</li>
            </ol>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-black uppercase tracking-tight mb-4 border-l-4 border-[#bb1b21] pl-4">
            3. Conflictos de Interés
          </h2>
          <div className="space-y-3 font-serif text-base md:text-[17px] text-slate-700 leading-relaxed pl-5">
            <p>Los periodistas y editores de Imperio Público declaran cualquier relación personal, económica o política que pueda influir en una cobertura y se apartan de ella cuando exista conflicto de interés.</p>
            <p>No aceptamos pagos, regalos ni beneficios de fuentes, instituciones o empresas que puedan comprometer nuestra independencia.</p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-black uppercase tracking-tight mb-4 border-l-4 border-[#bb1b21] pl-4">
            4. Fuentes y Atribución
          </h2>
          <div className="space-y-3 font-serif text-base md:text-[17px] text-slate-700 leading-relaxed pl-5">
            <ul className="list-disc pl-6 space-y-2">
              <li>Identificamos las fuentes siempre que sea posible y éticamente viable.</li>
              <li>Citamos a los medios u organismos originales cuando una información proviene de fuentes oficiales o agencias.</li>
              <li>No publicamos rumores como hechos confirmados.</li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-black uppercase tracking-tight mb-4 border-l-4 border-[#bb1b21] pl-4">
            5. Correcciones y Actualizaciones
          </h2>
          <div className="space-y-3 font-serif text-base md:text-[17px] text-slate-700 leading-relaxed pl-5">
            <ol className="list-decimal pl-6 space-y-2">
              <li>El artículo se corrige de inmediato cuando se detecta un error factual.</li>
              <li>Añadimos una nota visible indicando qué se corrigió y cuándo.</li>
              <li>Nunca ocultamos errores significativos: preservamos la trazabilidad editorial.</li>
            </ol>
            <p>
              Para reportar un error:{' '}
              <a href="mailto:imperiopublico@gmail.com" className="text-[#bb1b21] font-bold hover:underline">
                imperiopublico@gmail.com
              </a>
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-black uppercase tracking-tight mb-4 border-l-4 border-[#bb1b21] pl-4">
            6. Publicidad y Contenido Patrocinado
          </h2>
          <div className="space-y-3 font-serif text-base md:text-[17px] text-slate-700 leading-relaxed pl-5">
            <p>Imperio Público distingue claramente entre contenido periodístico y contenido publicitario. Los anunciantes no tienen influencia sobre nuestras decisiones editoriales.</p>
          </div>
        </section>

        <section className="bg-slate-50 p-6 md:p-8 border-l-4 border-[#bb1b21]">
          <h2 className="text-lg font-black uppercase tracking-tight mb-2">¿Preguntas sobre esta política?</h2>
          <p className="font-serif text-slate-700 mb-3">
            Si deseas reportar una observación o consulta editorial, contáctanos directamente:
          </p>
          <p className="text-sm font-bold">
            <span className="text-[#bb1b21] uppercase tracking-wider text-[11px]">Correo oficial:</span>{' '}
            <a href="mailto:imperiopublico@gmail.com" className="hover:text-[#bb1b21] transition-colors">
              imperiopublico@gmail.com
            </a>
          </p>
        </section>
      </div>
    </main>
  );
}
