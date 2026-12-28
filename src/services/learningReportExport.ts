export interface UnitReportRow {
  unitNumber: number;
  title: string;
  attempts: number;
  correct: number;
  accuracy: number | null;
}

export interface PartReportRow {
  partNumber: number;
  title: string;
  isReviewPart: boolean;
  statusLabel: string;
  bestScoreLabel: string;
}

export interface DifficultyReportRow {
  level: 1 | 2 | 3;
  label: string;
  mastered: number;
  totalInBank: number;
}

export interface LearningReportExportData {
  studentName: string;
  className: string;
  grade?: 4 | 5;
  email?: string;
  reportDateVi: string;
  officialAttempts: number;
  officialCorrect: number;
  officialWrong: number;
  officialAccuracy: number;
  completedPartsCount: number;
  totalGradedParts: number;
  completedUnitsCount?: number;
  bestCombo: number;
  xp: number;
  extendedAttempts: number;
  extendedCorrect: number;
  extendedAccuracy: number;
  extendedMasteredCount: number;
  extendedTotalInBank: number;
  extendedByDifficulty: DifficultyReportRow[];
  labAttempts: number;
  labAccuracy: number | null;
  speakingDone: number;
  flashcardUnits: number;
  unitRows: UnitReportRow[];
  suggestedUnitNumbers: number[];
  partRows: PartReportRow[];
}

function sanitizeFileSlug(text: string): string {
  return (
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 32) || 'HocSinh'
  );
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 2500);
}

function getUnitRemarkVi(attempts: number, accuracy: number | null): string {
  if (attempts === 0 || accuracy === null) return 'Chưa luyện';
  if (accuracy >= 85) return 'Rất tốt';
  if (accuracy >= 70) return 'Khá — ôn thêm để đạt 90%+';
  return 'Cần củng cố từ vựng & ngữ pháp';
}

export async function exportLearningReportToDocx(data: LearningReportExportData): Promise<string> {
  const {
    AlignmentType,
    BorderStyle,
    Document,
    HeadingLevel,
    Packer,
    Paragraph,
    ShadingType,
    Table,
    TableCell,
    TableRow,
    TextRun,
    WidthType,
  } = await import('docx');

  const makeTableCell = (
    text: string,
    options?: {
      bold?: boolean;
      shaded?: boolean;
      align?: (typeof AlignmentType)[keyof typeof AlignmentType];
      widthPct?: number;
    }
  ) =>
    new TableCell({
      width: options?.widthPct ? { size: options.widthPct, type: WidthType.PERCENTAGE } : undefined,
      shading: options?.shaded
        ? { type: ShadingType.CLEAR, fill: 'EFF6FF', color: 'auto' }
        : undefined,
      margins: { top: 80, bottom: 80, left: 110, right: 110 },
      children: [
        new Paragraph({
          alignment: options?.align ?? AlignmentType.LEFT,
          children: [
            new TextRun({
              text,
              bold: Boolean(options?.bold),
              size: 20,
              font: 'Arial',
            }),
          ],
        }),
      ],
    });

  const gradeNum = data.grade ?? 4;
  const dateSlug = data.reportDateVi.replace(/\//g, '-');
  const nameSlug = sanitizeFileSlug(data.studentName);
  const filename = `Bao_Cao_Hoc_Tap_TA${gradeNum}_${nameSlug}_${dateSlug}.docx`;

  const thinBorder = {
    style: BorderStyle.SINGLE,
    size: 4,
    color: 'CBD5E1',
  };
  const tableBorders = {
    top: thinBorder,
    bottom: thinBorder,
    left: thinBorder,
    right: thinBorder,
    insideHorizontal: thinBorder,
    insideVertical: thinBorder,
  };

  const infoTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: tableBorders,
    rows: [
      new TableRow({
        children: [
          makeTableCell('Học sinh', { bold: true, shaded: true, widthPct: 24 }),
          makeTableCell(data.studentName, { bold: true, widthPct: 36 }),
          makeTableCell('Lớp', { bold: true, shaded: true, widthPct: 16 }),
          makeTableCell(data.className, { bold: true, widthPct: 24 }),
        ],
      }),
      new TableRow({
        children: [
          makeTableCell('Email Google', { bold: true, shaded: true }),
          makeTableCell(data.email || '—'),
          makeTableCell('Ngày lập', { bold: true, shaded: true }),
          makeTableCell(data.reportDateVi),
        ],
      }),
    ],
  });

  const hk1Rows = data.unitRows.filter((u) => u.unitNumber <= 10);
  const hk2Rows = data.unitRows.filter((u) => u.unitNumber >= 11);
  const summarizeSemester = (rows: UnitReportRow[]) => {
    const practiced = rows.filter((r) => r.attempts > 0);
    const totalAttempts = rows.reduce((sum, r) => sum + r.attempts, 0);
    const totalCorrect = rows.reduce((sum, r) => sum + r.correct, 0);
    const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;
    return {
      practicedCount: practiced.length,
      totalCount: rows.length,
      totalAttempts,
      totalCorrect,
      accuracy,
    };
  };
  const hk1Summary = summarizeSemester(hk1Rows);
  const hk2Summary = summarizeSemester(hk2Rows);

  const isGrade5 = gradeNum === 5;
  const showPartSection = !isGrade5 && data.partRows.length > 0;
  const completedUnitsSummary =
    data.completedUnitsCount ?? data.unitRows.filter((u) => u.attempts > 0).length;

  const summaryTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: tableBorders,
    rows: [
      new TableRow({
        children: [
          makeTableCell('Hạng mục đánh giá', { bold: true, shaded: true, widthPct: 48 }),
          makeTableCell('Kết quả hiện tại', { bold: true, shaded: true, widthPct: 52 }),
        ],
      }),
      new TableRow({
        children: [
          makeTableCell(
            isGrade5
              ? '1. Ôn tập Trọng tâm & Đề kiểm tra Lớp 5'
              : '1. Đề cương chính thức (25 Phần)',
            { bold: true }
          ),
          makeTableCell(
            `${data.officialAttempts} lượt trả lời (Đúng ${data.officialCorrect} / Sai ${data.officialWrong}) · Chính xác: ${
              data.officialAttempts > 0 ? `${data.officialAccuracy}%` : 'Chưa có dữ liệu'
            }`
          ),
        ],
      }),
      new TableRow({
        children: [
          makeTableCell(
            isGrade5 ? 'Hoàn thành theo Unit SGK Lớp 5' : 'Hoàn thành theo Part đề cương'
          ),
          makeTableCell(
            isGrade5
              ? `${completedUnitsSummary} / ${data.unitRows.length || 20} Unit`
              : `${data.completedPartsCount} / ${data.totalGradedParts} phần chấm điểm`
          ),
        ],
      }),
      new TableRow({
        children: [
          makeTableCell('2. Ngân hàng Mở rộng SGK (20 Unit)', { bold: true }),
          makeTableCell(
            `${data.extendedAttempts} lượt luyện · Chính xác: ${
              data.extendedAttempts > 0 ? `${data.extendedAccuracy}%` : 'Chưa có dữ liệu'
            } · Chinh phục ${data.extendedMasteredCount}/${data.extendedTotalInBank} câu`
          ),
        ],
      }),
      new TableRow({
        children: [
          makeTableCell('Tiến độ theo học kỳ (HK1 & HK2)'),
          makeTableCell(
            `HK1 (Unit 1–10): ${hk1Summary.practicedCount}/${hk1Summary.totalCount} Unit${
              hk1Summary.accuracy !== null ? ` (${hk1Summary.accuracy}%)` : ''
            }  |  HK2 (Unit 11–20): ${hk2Summary.practicedCount}/${hk2Summary.totalCount} Unit${
              hk2Summary.accuracy !== null ? ` (${hk2Summary.accuracy}%)` : ''
            }`
          ),
        ],
      }),
      new TableRow({
        children: [
          makeTableCell('Tiến độ theo độ khó mở rộng'),
          makeTableCell(
            data.extendedByDifficulty
              .map((d) => `${d.label}: ${d.mastered}/${d.totalInBank}`)
              .join('  |  ')
          ),
        ],
      }),
      new TableRow({
        children: [
          makeTableCell('3. Thực hành tương tác & Phòng Phonics', { bold: true }),
          makeTableCell(
            `${data.labAttempts} lượt${
              data.labAccuracy !== null ? ` (${data.labAccuracy}% đúng)` : ''
            } · Luyện nói: ${data.speakingDone}/20 Unit · Flashcards: ${data.flashcardUnits}/20 Unit`
          ),
        ],
      }),
      new TableRow({
        children: [
          makeTableCell('Chuỗi đúng liên tiếp & Điểm thưởng XP'),
          makeTableCell(`Chuỗi tốt nhất: ${data.bestCombo} câu · XP tích lũy: ${data.xp} XP`),
        ],
      }),
    ],
  });

  const unitTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: tableBorders,
    rows: [
      new TableRow({
        children: [
          makeTableCell('HK', { bold: true, shaded: true, align: AlignmentType.CENTER, widthPct: 8 }),
          makeTableCell('Unit', { bold: true, shaded: true, widthPct: 12 }),
          makeTableCell('Chủ đề bài học', { bold: true, shaded: true, widthPct: 34 }),
          makeTableCell('Số lượt', { bold: true, shaded: true, align: AlignmentType.CENTER, widthPct: 12 }),
          makeTableCell('Tỉ lệ đúng', { bold: true, shaded: true, align: AlignmentType.CENTER, widthPct: 12 }),
          makeTableCell('Nhận xét', { bold: true, shaded: true, widthPct: 22 }),
        ],
      }),
      ...data.unitRows.map(
        (u) =>
          new TableRow({
            children: [
              makeTableCell(u.unitNumber <= 10 ? 'HK1' : 'HK2', {
                bold: true,
                shaded: u.unitNumber >= 11,
                align: AlignmentType.CENTER,
              }),
              makeTableCell(`Unit ${u.unitNumber}`, { bold: true }),
              makeTableCell(u.title),
              makeTableCell(
                u.attempts > 0 ? `${u.correct}/${u.attempts}` : '0',
                { align: AlignmentType.CENTER }
              ),
              makeTableCell(
                u.accuracy !== null ? `${u.accuracy}%` : '—',
                { bold: u.accuracy !== null, align: AlignmentType.CENTER }
              ),
              makeTableCell(getUnitRemarkVi(u.attempts, u.accuracy)),
            ],
          })
      ),
    ],
  });

  const partTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: tableBorders,
    rows: [
      new TableRow({
        children: [
          makeTableCell('Phần', { bold: true, shaded: true, widthPct: 14 }),
          makeTableCell('Nội dung phần ôn', { bold: true, shaded: true, widthPct: 50 }),
          makeTableCell('Trạng thái', { bold: true, shaded: true, widthPct: 20 }),
          makeTableCell('Điểm cao nhất', { bold: true, shaded: true, align: AlignmentType.RIGHT, widthPct: 16 }),
        ],
      }),
      ...data.partRows.map(
        (p) =>
          new TableRow({
            children: [
              makeTableCell(`Part ${p.partNumber}`, { bold: true }),
              makeTableCell(p.title),
              makeTableCell(p.statusLabel),
              makeTableCell(p.bestScoreLabel, { bold: true, align: AlignmentType.RIGHT }),
            ],
          })
      ),
    ],
  });

  const adviceText =
    data.suggestedUnitNumbers.length > 0
      ? `Gợi ý ôn tập ưu tiên cho phụ huynh: Nên cho con ôn lại Từ vựng & Ngữ pháp ở ${data.suggestedUnitNumbers
          .map((n) => `Unit ${n}`)
          .join(', ')} và luyện lại các câu trong Sổ tay Câu sai để đạt trên 85%.`
      : isGrade5
        ? 'Nhận xét chung: Con đang giữ tiến độ học tập rất tốt. Hãy duy trì luyện đều 10–15 phút mỗi ngày để chinh phục trọn bộ 20 Unit SGK Tiếng Anh Lớp 5 (HK1 & HK2) và bộ đề Review 1–4.'
        : 'Nhận xét chung: Con đang giữ tiến độ học tập rất tốt. Hãy duy trì luyện đều 10–15 phút mỗi ngày để chinh phục trọn bộ 20 Unit SGK (HK1 & HK2) và 25 Phần Đề cương.';

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: `ĐỘI CHIẾN BINH · TIẾNG ANH LỚP ${gradeNum} – GLOBAL SUCCESS (HK1 & HK2)`,
                bold: true,
                color: isGrade5 ? '0F766E' : '0369A1',
                size: 20,
                font: 'Arial',
              }),
            ],
          }),
          new Paragraph({
            text: 'BÁO CÁO KẾT QUẢ HỌC TẬP',
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),
          infoTable,
          new Paragraph({
            text: 'I. TỔNG QUAN KẾT QUẢ HỌC TẬP',
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 120 },
          }),
          summaryTable,
          new Paragraph({
            spacing: { before: 160, after: 160 },
            children: [
              new TextRun({
                text: adviceText,
                italics: true,
                size: 20,
                font: 'Arial',
              }),
            ],
          }),
          new Paragraph({
            text: 'II. ĐỘ THÀNH THẠO THEO 20 UNIT SGK (HK1 & HK2)',
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 180, after: 120 },
          }),
          unitTable,
          ...(showPartSection
            ? [
                new Paragraph({
                  text: 'III. TIẾN ĐỘ 25 PHẦN ĐỀ CƯƠNG HK1',
                  heading: HeadingLevel.HEADING_2,
                  spacing: { before: 240, after: 120 },
                }),
                partTable,
              ]
            : []),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 240 },
            children: [
              new TextRun({
                text: `Tiếng Anh Lớp ${gradeNum} – Global Success (HK1 & HK2) · Đội Chiến binh (Created by FB Sương Bạch)`,
                italics: true,
                color: '64748B',
                size: 18,
                font: 'Arial',
              }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  triggerBlobDownload(blob, filename);
  return filename;
}

export function exportLearningReportToPrintableHtml(data: LearningReportExportData): string {
  const gradeNum = data.grade ?? 4;
  const dateSlug = data.reportDateVi.replace(/\//g, '-');
  const nameSlug = sanitizeFileSlug(data.studentName);
  const filename = `Ban_In_PDF_Bao_Cao_TA${gradeNum}_${nameSlug}_${dateSlug}.html`;

  const hk1Rows = data.unitRows.filter((u) => u.unitNumber <= 10);
  const hk2Rows = data.unitRows.filter((u) => u.unitNumber >= 11);

  const summarizeSemester = (rows: UnitReportRow[]) => {
    const practiced = rows.filter((r) => r.attempts > 0);
    const totalAttempts = rows.reduce((sum, r) => sum + r.attempts, 0);
    const totalCorrect = rows.reduce((sum, r) => sum + r.correct, 0);
    const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;
    return {
      practicedCount: practiced.length,
      totalCount: rows.length,
      totalAttempts,
      totalCorrect,
      accuracy,
    };
  };

  const hk1Summary = summarizeSemester(hk1Rows);
  const hk2Summary = summarizeSemester(hk2Rows);

  const renderUnitRowHtml = (u: UnitReportRow) => {
    const pct = u.accuracy ?? 0;
    const barColor =
      u.accuracy === null
        ? '#cbd5e1'
        : u.accuracy >= 80
          ? '#16a34a'
          : u.accuracy >= 50
            ? '#f59e0b'
            : '#ef4444';
    return `
        <tr>
          <td><strong>Unit ${u.unitNumber}</strong></td>
          <td>${escapeHtml(u.title)}</td>
          <td class="num">${u.attempts > 0 ? `${u.correct}/${u.attempts}` : '0'}</td>
          <td class="num"><strong>${u.accuracy !== null ? `${u.accuracy}%` : '—'}</strong></td>
          <td>
            <div class="bar"><div class="bar-fill" style="width:${pct}%;background:${barColor};"></div></div>
          </td>
          <td>${escapeHtml(getUnitRemarkVi(u.attempts, u.accuracy))}</td>
        </tr>`;
  };

  const unitRowsHtml = [
    hk1Rows.length > 0
      ? `<tr class="sem-row"><td colspan="6"><strong>HỌC KỲ I (Unit 1 – Unit 10)</strong> · Đã luyện ${hk1Summary.practicedCount}/${hk1Summary.totalCount} Unit${
          hk1Summary.accuracy !== null ? ` · Chính xác TB: ${hk1Summary.accuracy}%` : ''
        }</td></tr>`
      : '',
    ...hk1Rows.map(renderUnitRowHtml),
    hk2Rows.length > 0
      ? `<tr class="sem-row hk2"><td colspan="6"><strong>HỌC KỲ II (Unit 11 – Unit 20)</strong> · Đã luyện ${hk2Summary.practicedCount}/${hk2Summary.totalCount} Unit${
          hk2Summary.accuracy !== null ? ` · Chính xác TB: ${hk2Summary.accuracy}%` : ''
        }</td></tr>`
      : '',
    ...hk2Rows.map(renderUnitRowHtml),
  ].join('');

  const partBoxesHtml = data.partRows
    .map((p) => {
      const cls = p.isReviewPart
        ? 'part-box review'
        : p.statusLabel === 'Hoàn thành'
          ? 'part-box done'
          : p.statusLabel === 'Đang làm'
            ? 'part-box progress'
            : 'part-box';
      return `<div class="${cls}"><div class="p-num">P${p.partNumber}</div><div class="p-val">${escapeHtml(
        p.bestScoreLabel
      )}</div></div>`;
    })
    .join('');

  const isGrade5 = gradeNum === 5;
  const showPartSection = !isGrade5 && data.partRows.length > 0;
  const completedUnitsSummary =
    data.completedUnitsCount ?? data.unitRows.filter((u) => u.attempts > 0).length;

  const adviceHtml =
    data.suggestedUnitNumbers.length > 0
      ? `<div class="advice"><strong>Gợi ý ôn tập ưu tiên:</strong> Phụ huynh nên cho con ôn lại Từ vựng &amp; Ngữ pháp ở <strong>${escapeHtml(
          data.suggestedUnitNumbers.map((n) => `Unit ${n}`).join(', ')
        )}</strong> và luyện lại Sổ tay Câu sai để nâng tỉ lệ đúng lên trên 85%.</div>`
      : isGrade5
        ? `<div class="advice ok"><strong>Nhận xét chung:</strong> Con đang giữ tiến độ học tập rất tốt! Hãy duy trì luyện đều 10–15 phút mỗi ngày để chinh phục trọn vẹn 20 Unit SGK Tiếng Anh Lớp 5 (HK1 &amp; HK2) và bộ đề Review 1–4.</div>`
        : `<div class="advice ok"><strong>Nhận xét chung:</strong> Con đang giữ tiến độ học tập rất tốt! Hãy duy trì luyện đều 10–15 phút mỗi ngày để chinh phục trọn vẹn 20 Unit SGK (HK1 &amp; HK2) và 25 Phần Đề cương.</div>`;

  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Báo cáo Học tập Tiếng Anh ${gradeNum} — ${escapeHtml(data.studentName)}</title>
  <style>
    @page { size: A4 portrait; margin: 12mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px 16px 40px;
      background: #f1f5f9;
      color: #0f172a;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      font-size: 13.5px;
      line-height: 1.55;
    }
    .toolbar {
      max-width: 820px;
      margin: 0 auto 16px;
      background: #0f1e3f;
      color: #fff;
      padding: 12px 18px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .toolbar span { font-size: 13px; color: #e2e8f0; }
    .print-btn {
      background: #0284c7;
      color: #fff;
      border: 0;
      border-radius: 10px;
      padding: 9px 18px;
      font-weight: 700;
      font-size: 13.5px;
      cursor: pointer;
    }
    .print-btn:hover { background: #0369a1; }
    .sheet {
      max-width: 820px;
      margin: 0 auto;
      background: #fff;
      border: 1px solid #cbd5e1;
      border-radius: 16px;
      padding: 28px 32px;
    }
    .header {
      text-align: center;
      border-bottom: 2px solid #0f1e3f;
      padding-bottom: 14px;
      margin-bottom: 18px;
    }
    .brand {
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.7px;
      color: #0369a1;
      text-transform: uppercase;
    }
    h1 { margin: 6px 0 2px; font-size: 22px; color: #0f1e3f; }
    .meta {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px 18px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 12px 16px;
      margin-bottom: 18px;
      font-size: 13px;
    }
    h2 {
      font-size: 15px;
      color: #0f1e3f;
      margin: 20px 0 10px;
      border-left: 4px solid #0284c7;
      padding-left: 10px;
    }
    .kpis {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px;
    }
    .kpi {
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 10px 12px;
      background: #fcfdfe;
    }
    .kpi-label { font-size: 11.5px; color: #64748b; font-weight: 700; }
    .kpi-val { font-size: 20px; font-weight: 800; color: #0f1e3f; margin-top: 2px; }
    .kpi-sub { font-size: 11.5px; color: #475569; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
    th, td { border: 1px solid #cbd5e1; padding: 7px 9px; text-align: left; }
    th { background: #f1f5f9; color: #334155; font-weight: 800; }
    tr.sem-row td {
      background: #e0f2fe;
      color: #0369a1;
      font-size: 12px;
      padding: 6px 10px;
    }
    tr.sem-row.hk2 td {
      background: #ede9fe;
      color: #5b21b6;
    }
    td.num, th.num { text-align: center; font-variant-numeric: tabular-nums; }
    .bar { height: 8px; background: #e2e8f0; border-radius: 999px; overflow: hidden; min-width: 70px; }
    .bar-fill { height: 100%; border-radius: 999px; }
    .advice {
      margin-top: 12px;
      padding: 11px 14px;
      border-radius: 10px;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      color: #1e3a8a;
      font-size: 13px;
    }
    .advice.ok { background: #ecfdf5; border-color: #a7f3d0; color: #065f46; }
    .parts-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 7px;
    }
    .part-box {
      border: 1px solid #bae6fd;
      background: #f0f9ff;
      border-radius: 8px;
      padding: 6px;
      text-align: center;
    }
    .part-box.done { border-color: #86efac; background: #ecfdf5; color: #065f46; }
    .part-box.progress { border-color: #d8b4fe; background: #faf5ff; color: #6b21a8; }
    .part-box.review { border-color: #fcd34d; background: #fffbeb; color: #92400e; }
    .p-num { font-weight: 800; font-size: 12px; }
    .p-val { font-size: 11.5px; font-weight: 700; }
    .footer {
      margin-top: 22px;
      padding-top: 10px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      font-size: 11.5px;
      color: #64748b;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { border: 0; border-radius: 0; padding: 0; max-width: none; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span>Mở bằng Chrome/Safari và bấm nút bên phải để In hoặc chọn <strong>Lưu dưới dạng PDF</strong>.</span>
    <button class="print-btn" onclick="window.print()">In / Lưu thành PDF</button>
  </div>

  <div class="sheet">
    <div class="header">
      <div class="brand">Đội Chiến binh · Tiếng Anh Lớp ${gradeNum} – Global Success (HK1 &amp; HK2)</div>
      <h1>BÁO CÁO KẾT QUẢ HỌC TẬP</h1>
    </div>

    <div class="meta">
      <div>Học sinh: <strong>${escapeHtml(data.studentName)}</strong></div>
      <div>Lớp: <strong>${escapeHtml(data.className)}</strong></div>
      <div>Email: <strong>${escapeHtml(data.email || '—')}</strong></div>
      <div>Ngày lập báo cáo: <strong>${escapeHtml(data.reportDateVi)}</strong></div>
    </div>

    <h2>${
      isGrade5
        ? '1. Kết quả Ôn tập Trọng tâm &amp; Đề kiểm tra Lớp 5'
        : '1. Kết quả Đề cương chính thức (25 Phần)'
    }</h2>
    <div class="kpis">
      <div class="kpi">
        <div class="kpi-label">Tổng lượt trả lời</div>
        <div class="kpi-val">${data.officialAttempts}</div>
        <div class="kpi-sub">Đúng ${data.officialCorrect} · Sai ${data.officialWrong}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Tỉ lệ chính xác</div>
        <div class="kpi-val" style="color:#059669;">${data.officialAttempts > 0 ? `${data.officialAccuracy}%` : '—'}</div>
        <div class="kpi-sub">${isGrade5 ? 'Trên câu ôn tập chuẩn Lớp 5' : 'Trên câu đề cương chuẩn'}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">${isGrade5 ? 'Hoàn thành theo Unit' : 'Hoàn thành theo Part'}</div>
        <div class="kpi-val" style="color:${isGrade5 ? '#0d9488' : '#0284c7'};">${
          isGrade5
            ? `${completedUnitsSummary}/${data.unitRows.length || 20}`
            : `${data.completedPartsCount}/${data.totalGradedParts}`
        }</div>
        <div class="kpi-sub">${isGrade5 ? 'Unit SGK Lớp 5 (HK1 & HK2)' : 'Đề cương HK1'}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Chuỗi đúng &amp; XP</div>
        <div class="kpi-val" style="color:#7c3aed;">${data.bestCombo}</div>
        <div class="kpi-sub">XP thưởng: ${data.xp}</div>
      </div>
    </div>

    <h2>2. Ngân hàng Mở rộng SGK (20 Unit) &amp; Thực hành tương tác</h2>
    <div class="kpis">
      <div class="kpi">
        <div class="kpi-label">Lượt luyện mở rộng</div>
        <div class="kpi-val">${data.extendedAttempts}</div>
        <div class="kpi-sub">Đúng ${data.extendedCorrect} lượt</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Chính xác (Mở rộng)</div>
        <div class="kpi-val" style="color:#059669;">${data.extendedAttempts > 0 ? `${data.extendedAccuracy}%` : '—'}</div>
        <div class="kpi-sub">Chinh phục ${data.extendedMasteredCount}/${data.extendedTotalInBank} câu</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Thực hành &amp; Phonics</div>
        <div class="kpi-val">${data.labAttempts}</div>
        <div class="kpi-sub">${data.labAccuracy !== null ? `${data.labAccuracy}% đúng` : 'Chưa làm'}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Luyện nói &amp; Flashcard</div>
        <div class="kpi-val">${data.speakingDone}/20</div>
        <div class="kpi-sub">Flashcard: ${data.flashcardUnits}/20 Unit</div>
      </div>
    </div>

    <h2>3. Độ thành thạo theo 20 Unit SGK (HK1 &amp; HK2)</h2>
    <table>
      <thead>
        <tr>
          <th>Unit</th>
          <th>Chủ đề bài học</th>
          <th class="num">Đúng/Tổng</th>
          <th class="num">Tỉ lệ</th>
          <th>Tiến độ</th>
          <th>Nhận xét</th>
        </tr>
      </thead>
      <tbody>
        ${unitRowsHtml}
      </tbody>
    </table>
    ${adviceHtml}

    ${
      showPartSection
        ? `<h2>4. Bản đồ tiến độ 25 Phần Đề cương</h2>
    <div class="parts-grid">${partBoxesHtml}</div>`
        : ''
    }

    <div class="footer">
      <span>Tiếng Anh Lớp ${gradeNum} – Global Success (HK1 &amp; HK2) · Đội Chiến binh</span>
      <span>Created by FB Sương Bạch</span>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  triggerBlobDownload(blob, filename);
  return filename;
}
