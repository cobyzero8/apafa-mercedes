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

  const { data: perfil, error } = await supabase
    .from('perfiles')
    .select('nombre_completo, rol')
    .eq('id', session.user.id)
    .single();

  if (error || !perfil) {
    await cerrarSesion();
    return null;
  }

  if (rolesPermitidos.length > 0 && !rolesPermitidos.includes(perfil.rol)) {
    alert('No tienes permisos para acceder a este módulo.');
    window.location.href = 'panel.html';
    return null;
  }

  iniciarTemporizadorInactividad();
  return perfil;
}

// Cierre automático por inactividad (20 minutos)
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
