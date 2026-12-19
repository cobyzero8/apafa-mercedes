export function generarPDFListaActa(evento, asistencias) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('APAFA - COLEGIO MERCEDES', 105, 16, { align: 'center' });
  doc.setFontSize(10);
  doc.text(`LISTA DE ASISTENCIA PARA ACTA: ${evento.titulo.toUpperCase()}`, 105, 22, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Fecha: ${evento.fecha} | Inicio: ${evento.hora_inicio}`, 105, 28, { align: 'center' });

  const filas = [...asistencias]
    .sort((a, b) => a.padres.apellidos_nombres.localeCompare(b.padres.apellidos_nombres))
    .map((item, i) => [
      i + 1,
      item.padres.apellidos_nombres,
      item.padres.dni,
      item.estado.toUpperCase(),
      ''
    ]);

  doc.autoTable({
    startY: 34,
    head: [['N.°', 'Apellidos y Nombres', 'DNI', 'Estado', 'Firma / Huella']],
    body: filas,
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 3, valign: 'middle' },
    columnStyles: { 4: { cellWidth: 52, minCellHeight: 13 } }
  });

  doc.save(`Acta_${evento.fecha}_${evento.titulo.replace(/\s+/g, '_')}.pdf`);
}
