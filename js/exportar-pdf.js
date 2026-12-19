export function generarPDFPadronPorGrado(registros, opciones = {}) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const nivelFiltro = opciones.nivel || 'Primaria';
  const tituloEvento = opciones.titulo || `PADRÓN DE PADRES PARA FIRMA (${nivelFiltro.toUpperCase()})`;

  const ordenGrados = [
    '1°', '1ro', '1er', '1° A', '1° B', '1° C',
    '2°', '2do', '2° A', '2° B', '2° C', '2° D',
    '3°', '3er', '3° A', '3° B', '3° C',
    '4°', '4to', '4° A', '4° B', '4° C',
    '5°', '5to', '5° A', '5° B', '5° C',
    '6°', '6to', '6° A', '6° B', '6° C'
  ];

  const pesoGrado = (texto) => {
    const limpio = String(texto || '').trim();
    const idx = ordenGrados.findIndex((g) => limpio.toLowerCase().startsWith(g.toLowerCase()));
    if (idx !== -1) return [0, idx, limpio];
    const numMatch = limpio.match(/\d+/);
    if (numMatch) return [1, parseInt(numMatch[0], 10), limpio];
    return [2, 999, limpio];
  };

  const filtrados = (registros || []).filter((r) => {
    if (!nivelFiltro || nivelFiltro === 'Todos') return true;
    return String(r.nivel || '').toLowerCase() === nivelFiltro.toLowerCase();
  });

  const gruposMap = new Map();
  for (const item of filtrados) {
    const clave = String(item.grado_seccion || 'Sin grado').trim();
    if (!gruposMap.has(clave)) gruposMap.set(clave, []);
    gruposMap.get(clave).push(item);
  }

  const gradosOrdenados = [...gruposMap.keys()].sort((a, b) => {
    const [ta, na, sa] = pesoGrado(a);
    const [tb, nb, sb] = pesoGrado(b);
    if (ta !== tb) return ta - tb;
    if (na !== nb) return na - nb;
    return sa.localeCompare(sb, 'es');
  });

  if (gradosOrdenados.length === 0) {
    doc.setFontSize(13);
    doc.text(`No hay registros para ${nivelFiltro}.`, 105, 30, { align: 'center' });
    doc.save(`Padron_${nivelFiltro}_Mercedes.pdf`);
    return;
  }

  gradosOrdenados.forEach((grado, pageIdx) => {
    if (pageIdx > 0) doc.addPage();

    const lista = [...gruposMap.get(grado)].sort((a, b) =>
      String(a.apellidos_nombres || '').localeCompare(String(b.apellidos_nombres || ''), 'es')
    );

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 0, 0);
    doc.text('APAFA - I.E. NUESTRA SRA. DE LAS MERCEDES', 105, 15, { align: 'center' });

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10.5);
    doc.text(tituloEvento.toUpperCase(), 105, 21.5, { align: 'center' });

    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.text(`Grado / Sección: ${grado}   |   Nivel: ${nivelFiltro}   |   Total: ${lista.length}`, 14, 29);

    const filas = lista.map((row, idx) => [
      idx + 1,
      row.apellidos_nombres || '',
      row.dni || '',
      row.estudiante || '',
      ''
    ]);

    doc.autoTable({
      startY: 33,
      head: [['N.°', 'Apellidos y Nombres (Padre/Apoderado)', 'DNI', 'Estudiante', 'Firma / Huella']],
      body: filas,
      theme: 'grid',
      styles: { fontSize: 8.5, cellPadding: 3, valign: 'middle' },
      headStyles: { fillColor: [255, 0, 0], textColor: [255, 255, 255], halign: 'center' },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 62 },
        2: { cellWidth: 22, halign: 'center' },
        3: { cellWidth: 44 },
        4: { cellWidth: 44, minCellHeight: 13 }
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

  doc.save(`Padron_Firmas_${nivelFiltro}_Mercedes.pdf`);
}
