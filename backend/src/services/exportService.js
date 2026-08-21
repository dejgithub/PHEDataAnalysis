/**
 * exportService.js - Excel + PDF report generation.
 * Excel workbooks mirror the original file: OCATScore, Summary and Chart sheets.
 */

const XLSX = require('xlsx');
const PDFDocument = require('pdfkit');
const engine = require('../calculations');

function aoaToSheet(aoa, widths) {
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  if (widths) ws['!cols'] = widths.map((w) => ({ wch: w }));
  return ws;
}

/**
 * Build a workbook equivalent to the original Excel output.
 */
function buildOcatWorkbook(records, { language = 'en' } = {}) {
  const wb = XLSX.utils.book_new();
  const scored = engine.calculateOCATForRecords(records);
  const qSummary = engine.calculateQuestionSummary(records);
  const catSummary = engine.calculateCategorySummary(records);
  const questions = language === 'om' ? engine.QUESTIONS.map((q) => ({ ...q, text: q.om })) : engine.QUESTIONS.map((q) => ({ ...q, text: q.en }));
  const catLabel = (c) => (language === 'om' ? c.om : c.en);

  // ---- OCATScore sheet ----
  const ocatAoa = [
    ['Annex 3: OCAT Score of CBOs'],
    [],
    ['Branch Name', 'District Name', 'Zone', 'Wereda', 'Kebele', 'Name of CBO',
      ...engine.CATEGORIES.map((c) => `${catLabel(c)} (/20)`),
      'Total score out of 100', 'Average OCAT Score in 100%', 'Rank'],
  ];
  for (const s of scored) {
    const rec = records.find((r) => r.id === s.pheDataId) || {};
    ocatAoa.push([
      rec.branch || '', rec.district || '', rec.zone || '', rec.woreda || '', rec.kebele || '', rec.cboName || '',
      s.governance, s.finance, s.business, s.forestManagement, s.womenEmpowerment,
      s.totalScore, Math.round(s.averageScore * 100) / 100, s.rank,
    ]);
  }
  XLSX.utils.book_append_sheet(wb, aoaToSheet(ocatAoa, [18, 16, 16, 16, 14, 30, 14, 14, 14, 14, 14, 12, 12, 8]), 'OCATScore');

  // ---- Summary sheet ----
  const summaryAoa = [['Question', 'N', 'SUM', 'AVERAGE']];
  let qi = 0;
  for (const cat of engine.CATEGORIES) {
    summaryAoa.push([catLabel(cat), '', '', '']);
    for (let i = 0; i < 10; i++) {
      const qs = qSummary.questions[qi++];
      summaryAoa.push([questions[qi - 1].text, qSummary.n, qs.sum, Math.round(qs.average * 1000) / 1000]);
    }
  }
  XLSX.utils.book_append_sheet(wb, aoaToSheet(summaryAoa, [80, 8, 10, 12]), 'Summary');

  // ---- Chart sheet (category aggregate) ----
  const chartAoa = [['CBO CAPACITY SCORE AGGREGATE BY SECTION', 'N', 'Sum', 'Average', 'Priority/Level']];
  for (const row of catSummary) {
    chartAoa.push([catLabel({ en: row.en, om: row.om }), row.n, row.sum, Math.round(row.average * 100) / 100, row.priority]);
  }
  chartAoa.push(['Total', catSummary[0]?.n || 0, catSummary.reduce((a, r) => a + r.sum, 0),
    Math.round(catSummary.reduce((a, r) => a + r.average, 0) * 100) / 100, '']);
  XLSX.utils.book_append_sheet(wb, aoaToSheet(chartAoa, [45, 8, 10, 12, 14]), 'Chart');

  // ---- ActiveData sheet (question scores per record) ----
  const activeAoa = [questions.map((q) => q.text)];
  for (const rec of records) {
    const ocat = engine.calculateOCAT(rec);
    activeAoa.push(ocat.questionScores);
  }
  XLSX.utils.book_append_sheet(wb, aoaToSheet(activeAoa, Array(50).fill(14)), 'ActiveData');

  return wb;
}

function workbookToBuffer(wb) {
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

/**
 * Selected-records export (data table).
 */
function buildRecordsWorkbook(records) {
  const wb = XLSX.utils.book_new();
  const header = ['ID', 'Region', 'Branch', 'District', 'Zone', 'Woreda', 'Kebele', 'CBO Name',
    'Establishment Year', 'CBO Age', 'Forest Area (ha)', 'Total Members', 'Male', 'Female',
    'Collection Date', 'Governance/20', 'Finance/20', 'Business/20', 'Forest Mgmt/20', 'Women/20',
    'Total/100', 'Average/20', 'Rank'];
  const rows = records.map((r) => [
    r.id, r.region, r.branch, r.district, r.zone, r.woreda, r.kebele, r.cboName,
    r.establishmentYear, r.cboAge, r.forestAreaHa, r.totalMembers, r.maleMembers, r.femaleMembers,
    r.collectionDate ? new Date(r.collectionDate).toISOString().slice(0, 10) : '',
    r.ocatScore?.governance ?? '', r.ocatScore?.finance ?? '', r.ocatScore?.business ?? '',
    r.ocatScore?.forestManagement ?? '', r.ocatScore?.womenEmpowerment ?? '',
    r.ocatScore?.totalScore ?? '', r.ocatScore ? Math.round(r.ocatScore.averageScore * 100) / 100 : '',
    r.ocatScore?.rank ?? '',
  ]);
  XLSX.utils.book_append_sheet(wb, aoaToSheet([header, ...rows], [6, 14, 14, 14, 14, 14, 14, 28, 10, 8, 12, 10, 8, 8, 14, 12, 12, 12, 12, 12, 10, 10, 7]), 'PHEData');
  return wb;
}

/**
 * Printable PDF report (landscape A4).
 */
function buildPdfBuffer({ title, subtitle, dashboard, catSummary, scored, records }) {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 36, info: { Title: title } });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));

    doc.fontSize(16).font('Helvetica-Bold').text(title, { align: 'center' });
    doc.moveDown(0.2);
    doc.fontSize(9).font('Helvetica').fillColor('#555')
      .text(subtitle || '', { align: 'center' })
      .text(`Generated: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`, { align: 'center' })
      .moveDown(1);

    // KPI block
    const kpis = [
      ['Assessments', String(dashboard.totalAssessments)],
      ['Avg OCAT', `${dashboard.averageOcat}`],
      ['Highest', `${dashboard.highestScore}`],
      ['Lowest', `${dashboard.lowestScore}`],
    ];
    const colW = (doc.page.width - 72) / 4;
    let x = 36;
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#111');
    kpis.forEach(([label, value]) => {
      doc.rect(x, doc.y, colW - 10, 40).lineWidth(0.5).stroke('#cccccc');
      doc.fillColor('#666').fontSize(8).text(label.toUpperCase(), x + 8, doc.y + 6);
      doc.fillColor('#111').fontSize(15).text(value, x + 8, doc.y + 18);
      x += colW;
    });
    doc.moveDown(3);

    // Category aggregate table
    doc.fillColor('#111').fontSize(11).font('Helvetica-Bold').text('CBO Capacity Score Aggregate by Section');
    doc.moveDown(0.4);
    const tCols = [220, 60, 60, 70, 80];
    const drawRow = (cells, bold = false) => {
      let cx = 36;
      doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(9);
      cells.forEach((cell, i) => {
        doc.text(String(cell), cx, doc.y, { width: tCols[i], lineBreak: false });
        cx += tCols[i];
      });
      doc.moveDown(0.55);
    };
    drawRow(['Section', 'N', 'Sum', 'Average', 'Priority'], true);
    catSummary.forEach((row) => drawRow([row.en, row.n, row.sum, Math.round(row.average * 100) / 100, row.priority]));
    doc.moveDown(0.6);

    // Region comparison
    doc.font('Helvetica-Bold').fontSize(11).text('Region Comparison (average total score)');
    doc.moveDown(0.4);
    drawRow(['Region', 'CBOs', 'Avg Total'], true);
    dashboard.regionComparison.slice(0, 14).forEach((r) => drawRow([r.label, r.count, r.averageTotal]));
    doc.moveDown(0.5);

    // OCAT score list
    doc.addPage();
    doc.font('Helvetica-Bold').fontSize(11).text('OCAT Scores by CBO');
    doc.moveDown(0.4);
    const oCols = [30, 150, 90, 90, 55, 55, 55, 55, 55, 55, 40];
    const drawORow = (cells, bold = false) => {
      let cx = 36;
      doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(8);
      cells.forEach((cell, i) => {
        doc.text(String(cell), cx, doc.y, { width: oCols[i], lineBreak: false });
        cx += oCols[i];
      });
      doc.moveDown(0.5);
    };
    drawORow(['#', 'CBO', 'Zone', 'Woreda', 'Gov', 'Fin', 'Bus', 'For', 'Wom', 'Tot', 'Rk'], true);
    scored.forEach((s, idx) => {
      const rec = records.find((r) => r.id === s.pheDataId) || {};
      drawORow([idx + 1, (rec.cboName || '').slice(0, 34), (rec.zone || '').slice(0, 20), (rec.woreda || '').slice(0, 20),
        s.governance, s.finance, s.business, s.forestManagement, s.womenEmpowerment, s.totalScore, s.rank]);
    });

    doc.end();
  });
}

module.exports = { buildOcatWorkbook, workbookToBuffer, buildRecordsWorkbook, buildPdfBuffer };
