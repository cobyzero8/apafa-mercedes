// js/auth.js
import { supabase } from './config.js';

export async function iniciarSesion(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function cerrarSesion() {
  await supabase.auth.signOut();
  window.location.href = 'login.html';
}

export async function verificarAcceso(rolesPermitidos = []) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    window.location.href = 'login.html';
    return null;
  }

  // 1) Rol específico para APAFA (sin alterar tu tabla perfiles)
  const { data: rolData, error: rolError } = await supabase
    .from('apafa_roles_usuario')
    .select('rol')
    .eq('user_id', session.user.id)
    .eq('activo', true)
    .single();

  if (rolError || !rolData) {
    alert('Tu cuenta no tiene un rol activo asignado en APAFA.');
    await cerrarSesion();
    return null;
  }

  // 2) Nombre desde tu tabla perfiles existente (si existe RLS que lo permita)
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
    alert('No tienes permisos para acceder a este módulo.');
    window.location.href = 'panel.html';
    return null;
  }

  iniciarTemporizadorInactividad();
  return usuario;
}

let timerInactividad;
function iniciarTemporizadorInactividad() {
  const reset = () => {
    clearTimeout(timerInactividad);
    timerInactividad = setTimeout(() => {
      alert('Tu sesión se cerró por 20 minutos de inactividad.');
      cerrarSesion();
    }, 20 * 60 * 1000);
  };

  ['click', 'mousemove', 'keydown', 'scroll', 'touchstart'].forEach(ev =>
    document.addEventListener(ev, reset, { passive: true })
  );
  reset();
}
