import { supabase } from './config.js';

export async function iniciarSesion(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function cerrarSesion() {
  await supabase.auth.signOut();
  window.location.replace('./login.html');
}

export async function verificarAcceso(rolesPermitidos = []) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    window.location.replace('./login.html');
    return null;
  }

  const { data: rolData, error: rolError } = await supabase
    .from('apafa_roles_usuario')
    .select('rol')
    .eq('user_id', session.user.id)
    .eq('activo', true)
    .maybeSingle();

  if (rolError || !rolData) {
    await supabase.auth.signOut();
    window.location.replace('./login.html');
    return null;
  }

  const { data: perfilData } = await supabase
    .from('perfiles')
    .select('nombre')
    .eq('id', session.user.id)
    .maybeSingle();

  const usuario = {
    id: session.user.id,
    email: session.user.email,
    nombre_completo: perfilData?.nombre || session.user.email,
    rol: rolData.rol
  };

  if (rolesPermitidos.length > 0 && !rolesPermitidos.includes(usuario.rol)) {
    window.location.replace('./panel.html');
    return null;
  }

  return usuario;
}
