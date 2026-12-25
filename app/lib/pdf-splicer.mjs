import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export function parsePageRanges(spec, maxPages) {
  const limit = Math.max(0, Number(maxPages) || 0);
  if (!limit) return [];
  const raw = String(spec || '').trim();
  if (!raw) return Array.from({ length: limit }, (_, i) => i);

  const indices = [];
  const seen = new Set();
  for (const part of raw.split(',')) {
    const token = part.trim();
    if (!token) continue;
    const match = token.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw new Error(`Invalid page range: "${token}"`);
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    if (start < 1 || end < start || end > limit) {
      throw new Error(`Page range "${token}" is out of bounds (1–${limit}).`);
    }
    for (let page = start; page <= end; page += 1) {
      const idx = page - 1;
      if (!seen.has(idx)) {
        seen.add(idx);
        indices.push(idx);
      }
    }
  }
  return indices;
}

export async function inspectPdfPageCount(bytes) {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  return doc.getPageCount();
}

export async function buildWorksheetPdf({
  items = [],
  layout = 'QMS',
  title = 'FocusED Custom Worksheet',
  includeCover = true,
  includeBubbleSheet = false,
  bubbleCount = 40,
}) {
  if (!items.length) throw new Error('Add at least one PDF item to build a worksheet.');
  const mode = ['QQ', 'MS', 'QMS'].includes(layout) ? layout : 'QMS';
  const out = await PDFDocument.create();
  const font = await out.embedFont(StandardFonts.Helvetica);
  const bold = await out.embedFont(StandardFonts.HelveticaBold);

  if (includeCover) {
    const page = out.addPage([595.28, 841.89]);
    page.drawText('FOCUSED WORKSHEET', { x: 54, y: 740, size: 11, font: bold, color: rgb(0.17, 0.21, 0.82) });
    page.drawText(String(title || 'Custom Worksheet').slice(0, 80), { x: 54, y: 702, size: 24, font: bold, color: rgb(0.06, 0.09, 0.16) });
    page.drawText(`Layout: ${mode === 'QMS' ? 'Interleaved Questions + Mark Scheme' : mode === 'QQ' ? 'Questions Only' : 'Mark Scheme Only'}`, { x: 54, y: 668, size: 12, font, color: rgb(0.3, 0.35, 0.42) });
    page.drawText(`Generated locally in your browser · ${new Date().toLocaleDateString()}`, { x: 54, y: 648, size: 10, font, color: rgb(0.45, 0.5, 0.58) });
    page.drawText('Name: ____________________________________   Date: _________________', { x: 54, y: 580, size: 11, font, color: rgb(0.2, 0.24, 0.3) });
    page.drawText('Score: __________ / __________   Target Time: _____________________', { x: 54, y: 550, size: 11, font, color: rgb(0.2, 0.24, 0.3) });
  }

  const loaded = new Map();
  const loadOnce = async (id, bytes) => {
    if (!loaded.has(id)) {
      loaded.set(id, await PDFDocument.load(bytes, { ignoreEncryption: true }));
    }
    return loaded.get(id);
  };

  const appendPages = async (docId, bytes, rangeSpec) => {
    const src = await loadOnce(docId, bytes);
    const idxs = parsePageRanges(rangeSpec, src.getPageCount());
    if (!idxs.length) return;
    const copied = await out.copyPages(src, idxs);
    copied.forEach(p => out.addPage(p));
  };

  if (mode === 'QQ' || mode === 'QMS') {
    for (const item of items) {
      if (item.qpBytes) await appendPages(item.qpId, item.qpBytes, item.qpRange);
      if (mode === 'QMS' && item.msBytes) await appendPages(item.msId, item.msBytes, item.msRange);
    }
  } else {
    for (const item of items) {
      if (item.msBytes) await appendPages(item.msId, item.msBytes, item.msRange);
    }
  }

  if (includeBubbleSheet) {
    const total = Math.max(10, Math.min(80, Number(bubbleCount) || 40));
    const page = out.addPage([595.28, 841.89]);
    page.drawText('MCQ ANSWER SHEET', { x: 54, y: 790, size: 14, font: bold, color: rgb(0.06, 0.09, 0.16) });
    page.drawText('Shade one circle per question (A, B, C, or D).', { x: 54, y: 770, size: 10, font, color: rgb(0.35, 0.4, 0.48) });
    const cols = 2;
    const perCol = Math.ceil(total / cols);
    for (let i = 0; i < total; i += 1) {
      const col = Math.floor(i / perCol);
      const row = i % perCol;
      const baseX = col === 0 ? 64 : 320;
      const y = 735 - row * 28;
      if (y < 54) break;
      page.drawText(`${i + 1}.`, { x: baseX, y: y - 4, size: 10, font: bold, color: rgb(0.1, 0.14, 0.22) });
      ['A', 'B', 'C', 'D'].forEach((letter, j) => {
        const cx = baseX + 42 + j * 38;
        page.drawCircle({ x: cx, y, size: 9, borderWidth: 1, borderColor: rgb(0.25, 0.3, 0.38) });
        page.drawText(letter, { x: cx - 3.3, y: y - 3.3, size: 8, font, color: rgb(0.25, 0.3, 0.38) });
      });
    }
  }

  return out.save();
}
