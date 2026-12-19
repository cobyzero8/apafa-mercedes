export function generarPDFListaActa(evento, asistencias) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 0, 0);
  doc.text('APAFA - I.E. NUESTRA SRA. DE LAS MERCEDES', 105, 16, { align: 'center' });

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(11);
  doc.text(`LISTA DE ASISTENCIA PARA ACTA: ${evento.titulo.toUpperCase()}`, 105, 23, { align: 'center' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Fecha: ${evento.fecha}   |   Hora inicio: ${evento.hora_inicio}   |   Tipo: ${evento.tipo.toUpperCase()}`, 105, 29, { align: 'center' });

  const ordenados = [...asistencias].sort((a, b) =>
    a.padres.apellidos_nombres.localeCompare(b.padres.apellidos_nombres)
  );

  const filas = ordenados.map((item, index) => [
    index + 1,
    item.padres.apellidos_nombres,
    item.padres.dni,
    item.hora_entrada ? new Date(item.hora_entrada).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }) : '--:--',
    item.estado.toUpperCase(),
    ''
  ]);

  doc.autoTable({
    startY: 35,
    head: [['N.°', 'Apellidos y Nombres', 'DNI', 'Entrada', 'Estado', 'Firma / Huella']],
    body: filas,
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 3, valign: 'middle' },
    headStyles: { fillColor: [255, 0, 0], textColor: [255, 255, 255], halign: 'center' },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 62 },
      2: { cellWidth: 22, halign: 'center' },
      3: { cellWidth: 18, halign: 'center' },
      4: { cellWidth: 22, halign: 'center' },
      5: { cellWidth: 48, minCellHeight: 13 }
    },
    margin: { left: 14, right: 14 }
  });

  let yFinal = doc.lastAutoTable.finalY + 25;
  if (yFinal > 270) {
    doc.addPage();
    yFinal = 40;
  }

  doc.setFontSize(9);
  doc.line(20, yFinal, 70, yFinal);
  doc.line(80, yFinal, 130, yFinal);
  doc.line(140, yFinal, 190, yFinal);

  doc.text('Presidente APAFA', 45, yFinal + 5, { align: 'center' });
  doc.text('Secretario de Actas', 105, yFinal + 5, { align: 'center' });
  doc.text('Consejo de Vigilancia', 165, yFinal + 5, { align: 'center' });

  doc.save(`Lista_Acta_${evento.fecha}_${evento.titulo.replace(/\s+/g, '_')}.pdf`);
}
