import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { FileAttachmentPreview } from '../types/survey';

const MAX_FILE_SIZE_MB = 5;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

async function renderPdfFirstPageThumbnail(
  file: File
): Promise<{ dataUrl: string; pageCount: number }> {
  const pdfjsLib = await import('pdfjs-dist');
  if (pdfjsLib.GlobalWorkerOptions.workerSrc !== pdfWorkerUrl) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
  }

  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  try {
    const pageCount = pdf.numPages;
    const page = await pdf.getPage(1);
    const baseViewport = page.getViewport({ scale: 1 });

    // Target ~900px on the longest edge so both small thumbnail and enlarged lightbox preview stay sharp
    const maxEdge = Math.max(baseViewport.width, baseViewport.height, 1);
    const scale = Math.min(2, Math.max(0.5, 900 / maxEdge));
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable');
    }

    // Paint clean white page background so transparent PDFs render crisply
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvas,
      canvasContext: ctx,
      viewport,
    }).promise;

    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    page.cleanup();
    return { dataUrl, pageCount };
  } finally {
    await loadingTask.destroy();
  }
}

export async function createFileAttachmentPreview(
  file: File
): Promise<FileAttachmentPreview> {
  const sizeMb = file.size / (1024 * 1024);
  const roundedSizeMb = Math.round(sizeMb * 100) / 100;
  const valid = sizeMb <= MAX_FILE_SIZE_MB;
  const error = valid
    ? undefined
    : `File size (${Math.round(sizeMb * 10) / 10} MB) exceeds ${MAX_FILE_SIZE_MB} MB maximum limit`;

  const isImage =
    file.type.startsWith('image/') ||
    /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(file.name);
  const isPdf =
    file.type === 'application/pdf' || /\.pdf$/i.test(file.name);

  if (isImage) {
    try {
      const dataUrl = await readFileAsDataUrl(file);
      return {
        name: file.name,
        sizeMb: roundedSizeMb,
        type: file.type,
        dataUrl,
        valid,
        error,
      };
    } catch {
      return {
        name: file.name,
        sizeMb: roundedSizeMb,
        type: file.type,
        valid,
        error,
      };
    }
  }

  if (isPdf) {
    try {
      const { dataUrl, pageCount } = await renderPdfFirstPageThumbnail(file);
      return {
        name: file.name,
        sizeMb: roundedSizeMb,
        type: file.type || 'application/pdf',
        dataUrl,
        pageCount,
        valid,
        error,
      };
    } catch {
      return {
        name: file.name,
        sizeMb: roundedSizeMb,
        type: file.type || 'application/pdf',
        valid,
        error,
      };
    }
  }

  return {
    name: file.name,
    sizeMb: roundedSizeMb,
    type: file.type,
    valid,
    error,
  };
}
