export function generarPDFPadronPrimaria(registros, opciones = {}) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const modo = opciones.modo || 'grado';
  const gradoFiltro = opciones.grado || '';
  const seccionFiltro = opciones.seccion || '';
  const tituloBase = opciones.titulo || 'PADRÓN DE PADRES PARA FIRMA - PRIMARIA';

  const extraerNumeroGrado = (texto) => {
    const m = String(texto || '').match(/[1-6]/);
    return m ? parseInt(m[0], 10) : 99;
  };

  const extraerSeccion = (texto, seccionGuardada) => {
    if (seccionGuardada) return String(seccionGuardada).trim().toUpperCase();
    const m = String(texto || '').match(/\b([A-Za-z])\b/);
    return m ? m[1].toUpperCase() : 'SIN SECCIÓN';
  };

  const filtrados = (registros || []).filter((r) => {
    const num = extraerNumeroGrado(r.grado_seccion);
    const sec = extraerSeccion(r.grado_seccion, r.seccion);
    if (gradoFiltro && String(num) !== String(gradoFiltro)) return false;
    if (seccionFiltro && sec !== seccionFiltro.toUpperCase()) return false;
    return true;
  });

  const gruposMap = new Map();
  for (const item of filtrados) {
    const num = extraerNumeroGrado(item.grado_seccion);
    const sec = extraerSeccion(item.grado_seccion, item.seccion);
    const clave = modo === 'seccion'
      ? `${num}° Grado - Sección ${sec}`
      : `${num}° Grado (Total Primaria)`;

    if (!gruposMap.has(clave)) gruposMap.set(clave, []);
    gruposMap.get(clave).push({ ...item, _gradoNum: num, _seccion: sec });
  }

  const clavesOrdenadas = [...gruposMap.keys()].sort((a, b) => a.localeCompare(b, 'es'));

  if (clavesOrdenadas.length === 0) {
    doc.setFontSize(13);
    doc.text('No hay registros de Primaria para la selección actual.', 105, 30, { align: 'center' });
    doc.save('Padron_Primaria_Mercedes.pdf');
    return;
  }

  clavesOrdenadas.forEach((clave, pageIdx) => {
    if (pageIdx > 0) doc.addPage();

    const lista = [...gruposMap.get(clave)].sort((a, b) =>
      String(a.apellidos_nombres || '').localeCompare(String(b.apellidos_nombres || ''), 'es')
    );

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 0, 0);
    doc.text('APAFA - I.E. NUESTRA SRA. DE LAS MERCEDES', 105, 15, { align: 'center' });

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10.5);
    doc.text(tituloBase.toUpperCase(), 105, 21.5, { align: 'center' });

    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.text(`Nivel: Primaria   |   ${clave}   |   Total: ${lista.length}`, 14, 29);

    const filas = lista.map((row, idx) => [
      idx + 1,
      row.apellidos_nombres || '',
      row.dni || '',
      row.estudiante || '',
      row.grado_seccion || `${row._gradoNum}° ${row._seccion}`,
      ''
    ]);

    doc.autoTable({
      startY: 33,
      head: [['N.°', 'Apellidos y Nombres', 'DNI', 'Estudiante', 'Grado/Sec.', 'Firma / Huella']],
      body: filas,
      theme: 'grid',
      styles: { fontSize: 8.5, cellPadding: 3, valign: 'middle' },
      headStyles: { fillColor: [255, 0, 0], textColor: [255, 255, 255], halign: 'center' },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 56 },
        2: { cellWidth: 21, halign: 'center' },
        3: { cellWidth: 37 },
        4: { cellWidth: 20, halign: 'center' },
        5: { cellWidth: 38, minCellHeight: 13 }
      },
      margin: { left: 14, right: 14 }
    });

    let yFirma = doc.lastAutoTable.finalY + 18;
    if (yFirma > 272) {
      doc.addPage();
      yFirma = 35;
    }

    doc.setFontSize(8.5);
    doc.line(18, yFirma, 68, yFirma);
    doc.line(80, yFirma, 130, yFirma);
    doc.line(142, yFirma, 192, yFirma);
    doc.text('Delegado / Tutor', 43, yFirma + 4.5, { align: 'center' });
    doc.text('Secretario APAFA', 105, yFirma + 4.5, { align: 'center' });
    doc.text('Fiscalizador Vigilancia', 167, yFirma + 4.5, { align: 'center' });
  });

  const sufijo = modo === 'seccion' ? 'Por_Secciones' : 'Total_Por_Grados';
  doc.save(`Padron_Primaria_${sufijo}_Mercedes.pdf`);
}

export function generarPDFListaActa(evento, asistencias) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const titulo = String(evento?.titulo || 'REUNIÓN').toUpperCase();
  const fecha = evento?.fecha || '—';
  const horaInicio = evento?.hora_inicio || '--:--';
  const tipo = String(evento?.tipo || 'ASAMBLEA').toUpperCase();

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 0, 0);
  doc.text('APAFA - I.E. NUESTRA SRA. DE LAS MERCEDES', 105, 16, { align: 'center' });

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(11);
  doc.text(`LISTA DE ASISTENCIA PARA ACTA: ${titulo}`, 105, 23, { align: 'center' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Fecha: ${fecha}   |   Hora inicio: ${horaInicio}   |   Tipo: ${tipo}`, 105, 29, { align: 'center' });

  const lista = Array.isArray(asistencias) ? asistencias : [];
  const ordenados = [...lista].sort((a, b) =>
    String(a?.padres?.apellidos_nombres || '').localeCompare(String(b?.padres?.apellidos_nombres || ''), 'es')
  );

  const filas = ordenados.map((item, index) => [
    index + 1,
    item?.padres?.apellidos_nombres || '—',
    item?.padres?.dni || '—',
    item?.hora_entrada
      ? new Date(item.hora_entrada).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })
      : '--:--',
    String(item?.estado || '—').toUpperCase(),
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

  doc.save(`Lista_Acta_${fecha}_${titulo.replace(/\s+/g, '_')}.pdf`);
}
