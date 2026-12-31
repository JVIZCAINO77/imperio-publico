// app/admin/articulos/actions.js — Gestión de Artículos (Imperio Público 2.0)
'use server';

import { createClient } from '@/lib/supabase/server';
import { createClient as createServiceClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';

/**
 * Borrar un artículo de la base de datos
 * @param {string} id - El ID del artículo
 */
export async function deleteArticle(id) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Debes iniciar sesión para realizar esta acción.');
  }

  // 1. Verificar permisos de Administrador
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profileError || profile?.role !== 'admin') {
    throw new Error('Solo los administradores pueden borrar artículos.');
  }

  // 2. Ejecutar borrado con service role (bypassa RLS si está activo)
  const serviceClient = createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
  const { data: deleted, error } = await serviceClient
    .from('articles')
    .delete()
    .eq('id', id)
    .select('slug, category')
    .single();

  if (error) {
    throw new Error(`Error al borrar: ${error.message}`);
  }

  // 3. Revalidar rutas para actualizar la UI y el sitio público
  revalidatePath('/admin/articulos');
  revalidatePath('/admin');
  revalidatePath('/');
  if (deleted?.category) revalidatePath(`/categoria/${deleted.category}`);
  if (deleted?.slug) revalidatePath(`/articulo/${deleted.slug}`);
  revalidatePath('/feed.xml');
  revalidatePath('/news-sitemap.xml');
  revalidatePath('/sitemap.xml');
  
  return { success: true };
}
