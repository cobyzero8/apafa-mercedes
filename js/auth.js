import { supabase } from './config.js';

export async function verificarAcceso() {
  // 1. Si entró como miembro de la Junta (Usuario + PIN)
  const rawOperador = sessionStorage.getItem('apafa_operador');
  if (rawOperador) {
    try {
      const op = JSON.parse(rawOperador);
      if (op?.id && op?.usuario && op?.rol) {
        const nombre = op.nombre || op.nombre_completo || op.usuario;
        return {
          id: op.id,
          nombre,
          nombre_completo: nombre,
          email: `${op.usuario}@apafa.local`,
          rol: op.rol,
          tipo_sesion: 'operador'
        };
      }
    } catch {
      sessionStorage.removeItem('apafa_operador');
    }
  }

  // 2. Si entró como Admin (Supabase Auth)
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) {
    window.location.href = './login.html';
    return null;
  }

  const user = session.user;
  const { data: rolData } = await supabase
    .from('apafa_roles_usuario')
    .select('rol, activo')
    .eq('user_id', user.id)
    .maybeSingle();

  if (rolData && rolData.activo === false) {
    await supabase.auth.signOut();
    window.location.href = './login.html';
    return null;
  }

  const nombreAuth = user.user_metadata?.nombre || user.email || 'Admin';
  return {
    id: user.id,
    nombre: nombreAuth,
    nombre_completo: nombreAuth,
    email: user.email,
    rol: rolData?.activo ? rolData.rol : 'admin',
    tipo_sesion: 'auth'
  };
}

export async function cerrarSesion() {
  sessionStorage.removeItem('apafa_operador');
  await supabase.auth.signOut();
  window.location.href = './login.html';
}
