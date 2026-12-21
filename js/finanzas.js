export function formatearSoles(n) {
  return `S/ ${Number(n || 0).toFixed(2)}`;
}

export function calcularTotalesCaja(movimientos = []) {
  let totalIng = 0;
  let totalEgr = 0;

  for (const m of movimientos || []) {
    const monto = Number(m?.monto || 0);
    if (m?.tipo === 'ingreso') totalIng += monto;
    else if (m?.tipo === 'egreso') totalEgr += monto;
  }

  return {
    totalIng,
    totalEgr,
    saldo: totalIng - totalEgr
  };
}
