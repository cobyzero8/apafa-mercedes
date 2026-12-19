import { supabase } from './config.js';

export async function verificarAcceso() {
  // 1. Si entró como miembro de la Junta (Usuario + PIN)
  const rawOperador = sessionStorage.getItem('apafa_operador');
  if (rawOperador) {
    try {
      const op = JSON.parse(rawOperador);
      if (op?.usuario && op?.rol) {
        return {
          id: op.id,
          nombre_completo: op.nombre || op.usuario,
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

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('nombre')
    .eq('id', user.id)
    .maybeSingle();

  return {
    id: user.id,
    nombre_completo: perfil?.nombre || user.email,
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
