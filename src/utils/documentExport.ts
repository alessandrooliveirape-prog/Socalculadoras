import { DocumentTemplateDef } from '../data/documentsCatalog';

export interface DocumentExportMeta {
  protocol: string;
  orderId: string;
}

function escapeHtmlDoc(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildDocumentPlainText(
  docDef: DocumentTemplateDef,
  values: Record<string, string>,
  meta?: DocumentExportMeta
): string {
  const sections = docDef.renderSections(values);
  const lines: string[] = [
    docDef.title.toUpperCase(),
    `Emitido via Brasil Calculadoras (${meta?.protocol || 'MODO PRÉVIA'})`,
    '============================================================',
    '',
  ];

  sections.forEach((sec) => {
    lines.push(sec.heading);
    sec.paragraphs.forEach((p) => {
      lines.push(p);
    });
    lines.push('');
  });

  lines.push('ASSINATURAS:');
  lines.push(`__________________________________________`);
  lines.push(docDef.signatureLabels.partyA);
  lines.push('');
  lines.push(`__________________________________________`);
  lines.push(docDef.signatureLabels.partyB);

  if (docDef.signatureLabels.showWitnesses) {
    lines.push('');
    lines.push('TESTEMUNHAS (Art. 784, III, CPC):');
    lines.push('1) ______________________________  CPF: __________________');
    lines.push('2) ______________________________  CPF: __________________');
  }

  lines.push('');
  lines.push('Dica: Pode ser assinado em papel ou gratuitamente via gov.br/assinatura');
  return lines.join('\n');
}

export async function exportDocumentToPDF(
  docDef: DocumentTemplateDef,
  values: Record<string, string>,
  meta: DocumentExportMeta
): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const sections = docDef.renderSections(values);
  const nowBR = new Date().toLocaleString('pt-BR');

  const drawPageFooter = (pageNum: number) => {
    doc.setDrawColor(203, 213, 225);
    doc.line(15, 278, 195, 278);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`Protocolo: ${meta.protocol} | Pedido: ${meta.orderId.slice(0, 14)}`, 15, 283);
    doc.setFont('Helvetica', 'normal');
    doc.text(`Brasil Calculadoras (www.brasilcalculadoras.com.br) • Pág. ${pageNum}`, 195, 283, {
      align: 'right',
    });
  };

  // Top dark header
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 34, 'F');
  doc.setFillColor(16, 185, 129);
  doc.rect(0, 34, 210, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(13.5);
  const titleLines = doc.splitTextToSize(docDef.title.toUpperCase(), 140);
  doc.text(titleLines.slice(0, 2), 15, 13);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  doc.text(`Emitido em ${nowBR} • Protocolo Verificável: ${meta.protocol}`, 15, 28);

  doc.setFillColor(16, 185, 129);
  doc.roundedRect(158, 11, 38, 8, 1.5, 1.5, 'F');
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text('DOCUMENTO PRONTO', 177, 16.2, { align: 'center' });

  let pageNum = 1;
  let y = 46;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > 268) {
      drawPageFooter(pageNum);
      doc.addPage();
      pageNum += 1;
      y = 20;
    }
  };

  sections.forEach((sec) => {
    ensureSpace(18);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(sec.heading, 15, y);
    y += 2.5;
    doc.setDrawColor(226, 232, 240);
    doc.line(15, y, 195, y);
    y += 5.5;

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9.8);
    doc.setTextColor(30, 41, 59);

    sec.paragraphs.forEach((para) => {
      const lines = doc.splitTextToSize(para, 180);
      lines.forEach((line: string) => {
        ensureSpace(6);
        doc.text(line, 15, y);
        y += 5.1;
      });
      y += 2.5;
    });

    y += 3;
  });

  // Signatures Block
  ensureSpace(docDef.signatureLabels.showWitnesses ? 56 : 36);
  y += 4;
  doc.setDrawColor(203, 213, 225);
  doc.line(15, y, 195, y);
  y += 10;

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);

  doc.line(15, y + 6, 95, y + 6);
  doc.text(docDef.signatureLabels.partyA, 15, y + 11);

  doc.line(112, y + 6, 195, y + 6);
  doc.text(docDef.signatureLabels.partyB, 112, y + 11);
  y += 20;

  if (docDef.signatureLabels.showWitnesses) {
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('TESTEMUNHAS (Art. 784, III, CPC):', 15, y);
    y += 10;
    doc.setFont('Helvetica', 'normal');
    doc.line(15, y, 95, y);
    doc.text('Testemunha 1 (Nome e CPF)', 15, y + 4.5);
    doc.line(112, y, 195, y);
    doc.text('Testemunha 2 (Nome e CPF)', 112, y + 4.5);
    y += 12;
  }

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(15, y, 180, 11, 1.5, 1.5, 'FD');
  doc.setFontSize(7.8);
  doc.setTextColor(71, 85, 105);
  doc.text(
    'Dica: Este PDF pode ser assinado no papel em 2 vias ou gratuitamente de forma digital pelo celular em assinador.iti.br (Gov.br).',
    18,
    y + 6.8
  );

  // Page 2 / Annex: Checklist
  if (docDef.checklist.length > 0) {
    drawPageFooter(pageNum);
    doc.addPage();
    pageNum += 1;
    y = 22;

    doc.setFillColor(239, 246, 255);
    doc.roundedRect(15, y - 5, 180, 14, 2, 2, 'F');
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 64, 175);
    doc.text('ANEXO PRÁTICO — CHECKLIST DE CONFERÊNCIA E ORIENTAÇÕES', 19, y + 4);
    y += 18;

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    docDef.checklist.forEach((tip, i) => {
      const tipLines = doc.splitTextToSize(`${i + 1}. ${tip}`, 176);
      doc.text(tipLines, 17, y);
      y += tipLines.length * 5.2 + 4;
    });
  }

  drawPageFooter(pageNum);
  doc.save(`${docDef.slug}-${meta.protocol}.pdf`);
}

export function exportDocumentToDoc(
  docDef: DocumentTemplateDef,
  values: Record<string, string>,
  meta: DocumentExportMeta
): void {
  const sections = docDef.renderSections(values);
  const nowBR = new Date().toLocaleString('pt-BR');

  const sectionsHtml = sections
    .map(
      (sec) => `
      <h2 style="font-size:12pt;color:#0f172a;border-bottom:1px solid #cbd5e1;padding-bottom:4px;margin-top:18pt;">
        ${escapeHtmlDoc(sec.heading)}
      </h2>
      ${sec.paragraphs
        .map(
          (p) =>
            `<p style="font-size:11pt;line-height:1.55;color:#1e293b;text-align:justify;margin:6pt 0;">${escapeHtmlDoc(p).replace(/\n/g, '<br/>')}</p>`
        )
        .join('')}
    `
    )
    .join('');

  const witnessesHtml = docDef.signatureLabels.showWitnesses
    ? `
      <p style="font-size:10pt;font-weight:bold;margin-top:24pt;">TESTEMUNHAS (Art. 784, III, CPC):</p>
      <table style="width:100%;margin-top:18pt;border-collapse:collapse;">
        <tr>
          <td style="width:48%;border-top:1px solid #334155;padding-top:4pt;font-size:9.5pt;">1) Nome e CPF</td>
          <td style="width:4%;"></td>
          <td style="width:48%;border-top:1px solid #334155;padding-top:4pt;font-size:9.5pt;">2) Nome e CPF</td>
        </tr>
      </table>
    `
    : '';

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtmlDoc(docDef.title)}</title>
  <style>
    body { font-family: Arial, Calibri, sans-serif; margin: 2cm; color: #0f172a; }
  </style>
</head>
<body>
  <h1 style="font-size:14pt;text-align:center;text-transform:uppercase;margin-bottom:4pt;">
    ${escapeHtmlDoc(docDef.title)}
  </h1>
  <p style="font-size:8.5pt;text-align:center;color:#64748b;margin-top:0;margin-bottom:18pt;">
    Brasil Calculadoras • Protocolo: ${escapeHtmlDoc(meta.protocol)} • Emitido em ${escapeHtmlDoc(nowBR)}
  </p>

  ${sectionsHtml}

  <table style="width:100%;margin-top:36pt;border-collapse:collapse;">
    <tr>
      <td style="width:48%;border-top:1px solid #334155;padding-top:4pt;font-size:10pt;text-align:center;">
        ${escapeHtmlDoc(docDef.signatureLabels.partyA)}
      </td>
      <td style="width:4%;"></td>
      <td style="width:48%;border-top:1px solid #334155;padding-top:4pt;font-size:10pt;text-align:center;">
        ${escapeHtmlDoc(docDef.signatureLabels.partyB)}
      </td>
    </tr>
  </table>

  ${witnessesHtml}
</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${docDef.slug}-${meta.protocol}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
