import { jsPDF } from 'jspdf';
import { SurveyConfiguration } from '../types/survey';

const NAVY: [number, number, number] = [29, 53, 87];
const CERULEAN: [number, number, number] = [69, 123, 157];
const POWDER: [number, number, number] = [168, 218, 220];
const CRIMSON: [number, number, number] = [230, 57, 70];

function sanitizeFilename(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${slug || 'survey'}-unanswered.pdf`;
}

export function downloadUnansweredSurveyPdf(survey: SurveyConfiguration): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'letter',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 48;
  const marginTop = 48;
  const marginBottom = 56;
  const contentWidth = pageWidth - marginX * 2;

  let y = marginTop;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - marginBottom) {
      doc.addPage();
      y = marginTop;
    }
  };

  // Header brand + count
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...CERULEAN);
  doc.text('SURVEYSAIL', marginX, y);

  const countLabel = `${survey.questions.length} ${
    survey.questions.length === 1 ? 'Question' : 'Questions'
  }`;
  doc.setFont('helvetica', 'normal');
  doc.text(countLabel, pageWidth - marginX, y, { align: 'right' });
  y += 22;

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.setTextColor(...NAVY);
  const titleLines = doc.splitTextToSize(
    survey.metadata.title || 'Untitled Survey',
    contentWidth
  );
  doc.text(titleLines, marginX, y);
  y += titleLines.length * 23 + 4;

  // Description
  if (survey.metadata.description) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(...CERULEAN);
    const descLines = doc.splitTextToSize(
      survey.metadata.description,
      contentWidth
    );
    doc.text(descLines, marginX, y);
    y += descLines.length * 14 + 10;
  }

  // Name & Date write-in strip
  doc.setDrawColor(...POWDER);
  doc.setLineWidth(0.75);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 22;

  const halfWidth = (contentWidth - 24) / 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...NAVY);
  doc.text('Name:', marginX, y);
  doc.setDrawColor(...CERULEAN);
  doc.line(marginX + 38, y + 2, marginX + halfWidth, y + 2);

  const dateX = marginX + halfWidth + 24;
  doc.text('Date:', dateX, y);
  doc.line(dateX + 34, y + 2, pageWidth - marginX, y + 2);
  y += 14;

  // Thick bottom header rule
  doc.setDrawColor(...NAVY);
  doc.setLineWidth(1.5);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 20;

  // Questions
  survey.questions.forEach((q, idx) => {
    const titleText = `${idx + 1}. ${q.title}${q.required ? ' *' : ''}`;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    const qTitleLines = doc.splitTextToSize(titleText, contentWidth - 76);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const qDescLines = q.description
      ? doc.splitTextToSize(q.description, contentWidth - 24)
      : [];

    // Estimate block height to avoid awkward mid-question splits
    let bodyHeight = 20;
    if (q.type === 'MC' || q.type === 'RADIO') {
      bodyHeight = 18 + (q.options?.length || 0) * 19;
    } else if (q.type === 'DDL') {
      const rows = Math.ceil((q.options?.length || 0) / 2);
      bodyHeight = 18 + rows * 19;
    } else if (q.type === 'TEXT') {
      bodyHeight = q.textSubtype === 'multiline' ? 92 : 30;
    } else if (q.type === 'ATTACHMENT') {
      bodyHeight = 52;
    }

    const totalBlockHeight =
      18 +
      qTitleLines.length * 15 +
      (qDescLines.length > 0 ? qDescLines.length * 13 + 4 : 0) +
      bodyHeight +
      14;

    ensureSpace(totalBlockHeight);

    const cardStartY = y;
    const innerX = marginX + 12;
    let cursorY = cardStartY + 18;

    // Question title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(...NAVY);
    doc.text(qTitleLines, innerX, cursorY);

    // Required / Optional tag on top right
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    if (q.required) {
      doc.setTextColor(...CRIMSON);
      doc.text('REQUIRED', pageWidth - marginX - 12, cursorY, {
        align: 'right',
      });
    } else {
      doc.setTextColor(...CERULEAN);
      doc.text('OPTIONAL', pageWidth - marginX - 12, cursorY, {
        align: 'right',
      });
    }

    cursorY += qTitleLines.length * 15;

    // Helper description
    if (qDescLines.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(...CERULEAN);
      doc.text(qDescLines, innerX, cursorY);
      cursorY += qDescLines.length * 13 + 4;
    }

    cursorY += 4;

    // Answer area by question type
    if (q.type === 'MC') {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(...CERULEAN);
      doc.text('Check all that apply:', innerX, cursorY);
      cursorY += 15;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(...NAVY);
      doc.setDrawColor(...NAVY);
      doc.setLineWidth(1);

      (q.options || []).forEach((opt) => {
        doc.rect(innerX + 2, cursorY - 9, 10, 10);
        const optLines = doc.splitTextToSize(opt, contentWidth - 46);
        doc.text(optLines, innerX + 20, cursorY);
        cursorY += Math.max(18, optLines.length * 14 + 4);
      });
    } else if (q.type === 'RADIO') {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(...CERULEAN);
      doc.text('Select one option:', innerX, cursorY);
      cursorY += 15;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(...NAVY);
      doc.setDrawColor(...NAVY);
      doc.setLineWidth(1);

      (q.options || []).forEach((opt) => {
        doc.circle(innerX + 7, cursorY - 4, 5);
        const optLines = doc.splitTextToSize(opt, contentWidth - 46);
        doc.text(optLines, innerX + 20, cursorY);
        cursorY += Math.max(18, optLines.length * 14 + 4);
      });
    } else if (q.type === 'DDL') {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(...CERULEAN);
      doc.text('Circle or mark one choice:', innerX, cursorY);
      cursorY += 15;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(...NAVY);
      doc.setDrawColor(...NAVY);
      doc.setLineWidth(1);

      const colWidth = (contentWidth - 36) / 2;
      const opts = q.options || [];
      for (let i = 0; i < opts.length; i += 2) {
        const leftOpt = opts[i];
        const rightOpt = opts[i + 1];

        doc.circle(innerX + 7, cursorY - 4, 5);
        const leftLines = doc.splitTextToSize(leftOpt, colWidth - 26);
        doc.text(leftLines, innerX + 20, cursorY);

        let rightLines: string[] = [];
        if (rightOpt) {
          const rightX = innerX + colWidth + 12;
          doc.circle(rightX + 7, cursorY - 4, 5);
          rightLines = doc.splitTextToSize(rightOpt, colWidth - 26);
          doc.text(rightLines, rightX + 20, cursorY);
        }

        const maxLines = Math.max(leftLines.length, rightLines.length, 1);
        cursorY += Math.max(18, maxLines * 14 + 4);
      }
    } else if (q.type === 'TEXT') {
      doc.setDrawColor(...CERULEAN);
      doc.setLineWidth(0.75);
      const lineCount = q.textSubtype === 'multiline' ? 4 : 1;
      for (let i = 0; i < lineCount; i++) {
        cursorY += 20;
        doc.line(innerX, cursorY, pageWidth - marginX - 12, cursorY);
      }
      cursorY += 10;
    } else if (q.type === 'ATTACHMENT') {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...NAVY);
      doc.text(
        `File Attachment (Max ${q.maxFileSizeMb || 5} MB)`,
        innerX,
        cursorY
      );
      cursorY += 16;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(...CERULEAN);
      doc.setDrawColor(...NAVY);
      doc.setLineWidth(1);
      doc.rect(innerX + 2, cursorY - 8, 9, 9);
      doc.text('Attached', innerX + 16, cursorY);

      doc.rect(innerX + 76, cursorY - 8, 9, 9);
      doc.text('Not Applicable', innerX + 90, cursorY);

      doc.text('File / Ref:', innerX + 178, cursorY);
      doc.setDrawColor(...CERULEAN);
      doc.setLineWidth(0.75);
      doc.line(innerX + 226, cursorY + 2, pageWidth - marginX - 14, cursorY + 2);
      cursorY += 14;
    }

    const cardHeight = cursorY - cardStartY + 4;
    doc.setDrawColor(...POWDER);
    doc.setLineWidth(0.9);
    doc.roundedRect(marginX, cardStartY, contentWidth, cardHeight, 6, 6);

    y = cardStartY + cardHeight + 12;
  });

  // Add page footers to every page
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    const footerY = pageHeight - 30;
    doc.setDrawColor(...POWDER);
    doc.setLineWidth(0.75);
    doc.line(marginX, footerY - 12, pageWidth - marginX, footerY - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...CERULEAN);
    doc.text('* Indicates a required question', marginX, footerY);
    doc.text(
      `Page ${p} of ${totalPages}  ·  © 2026 SurveySail Inc.`,
      pageWidth - marginX,
      footerY,
      { align: 'right' }
    );
  }

  doc.save(sanitizeFilename(survey.metadata.title || 'survey'));
}
