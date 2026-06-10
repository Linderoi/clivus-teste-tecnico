import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('ENTREGA_CLIVUS_COMPLETA/documentacao');
const files = fs.readdirSync(root).filter((file) => file.endsWith('.md'));

const PAGE_W = 595;
const PAGE_H = 842;
const MARGIN_X = 48;
const MARGIN_Y = 46;
const LINE_H = 15;
const MAX_CHARS = 92;

function latinSafe(text) {
  return text
    .replaceAll('—', '-')
    .replaceAll('–', '-')
    .replaceAll('“', '"')
    .replaceAll('”', '"')
    .replaceAll('‘', "'")
    .replaceAll('’', "'")
    .replaceAll('✓', 'OK')
    .replaceAll('•', '-')
    .replaceAll('≈', '~')
    .replace(/[^\u0009\u000a\u000d\u0020-\u00ff]/g, '');
}

function stripMarkdown(line) {
  return latinSafe(line)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\>\s+/, '')
    .trimEnd();
}

function wrap(text, max = MAX_CHARS) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    if (!word) continue;
    if ((current + ' ' + word).trim().length > max) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = (current + ' ' + word).trim();
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

function parseBlocks(markdown) {
  const blocks = [];
  let inCode = false;
  for (const raw of markdown.split(/\r?\n/)) {
    const line = stripMarkdown(raw);
    if (raw.startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (inCode) {
      blocks.push({ text: line, font: 'regular', size: 9, indent: 14, gap: 0 });
      continue;
    }
    if (!line.trim()) {
      blocks.push({ text: '', font: 'regular', size: 11, indent: 0, gap: 7 });
      continue;
    }
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      blocks.push({
        text: heading[2],
        font: 'bold',
        size: level === 1 ? 20 : level === 2 ? 15 : 12,
        indent: 0,
        gap: level === 1 ? 15 : 10,
      });
      continue;
    }
    if (line.startsWith('- ')) {
      blocks.push({ text: `- ${line.slice(2)}`, font: 'regular', size: 10.5, indent: 12, gap: 0 });
      continue;
    }
    blocks.push({ text: line, font: 'regular', size: 10.5, indent: 0, gap: 3 });
  }
  return blocks;
}

function pdfEscape(text) {
  const bytes = Buffer.from(latinSafe(text), 'latin1');
  let out = '';
  for (const byte of bytes) {
    if (byte === 0x28 || byte === 0x29 || byte === 0x5c) out += `\\${String.fromCharCode(byte)}`;
    else if (byte === 0x0a) out += '\\n';
    else if (byte === 0x0d) out += '\\r';
    else out += String.fromCharCode(byte);
  }
  return out;
}

function paginate(blocks) {
  const pages = [];
  let commands = [];
  let y = PAGE_H - MARGIN_Y;
  const newPage = () => {
    pages.push(commands.join('\n'));
    commands = [];
    y = PAGE_H - MARGIN_Y;
  };
  const addLine = (text, font, size, indent) => {
    if (y < MARGIN_Y) newPage();
    const fontRef = font === 'bold' ? 'F2' : 'F1';
    commands.push(`BT /${fontRef} ${size} Tf ${MARGIN_X + indent} ${y.toFixed(2)} Td (${pdfEscape(text)}) Tj ET`);
    y -= LINE_H;
  };

  for (const block of blocks) {
    y -= block.gap;
    if (!block.text) {
      y -= 5;
      continue;
    }
    const max = Math.max(30, MAX_CHARS - Math.floor(block.indent / 2));
    for (const line of wrap(block.text, max)) addLine(line, block.font, block.size, block.indent);
  }
  if (commands.length) pages.push(commands.join('\n'));
  return pages;
}

function buildPdf(pageStreams) {
  const objects = [];
  const add = (body) => {
    objects.push(body);
    return objects.length;
  };

  const catalogId = add('<< /Type /Catalog /Pages 2 0 R >>');
  const pagesId = add('');
  const fontRegularId = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const fontBoldId = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const pageIds = [];
  const contentIds = [];

  for (const stream of pageStreams) {
    const streamBytes = Buffer.from(stream, 'latin1');
    const contentId = add(`<< /Length ${streamBytes.length} >>\nstream\n${stream}\nendstream`);
    const pageId = add(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    contentIds.push(contentId);
    pageIds.push(pageId);
  }

  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets = [0];
  objects.forEach((body, index) => {
    offsets[index + 1] = Buffer.byteLength(pdf, 'latin1');
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}

for (const file of files) {
  const mdPath = path.join(root, file);
  const pdfPath = path.join(root, file.replace(/\.md$/, '.pdf'));
  const markdown = fs.readFileSync(mdPath, 'utf8');
  const pages = paginate(parseBlocks(markdown));
  fs.writeFileSync(pdfPath, buildPdf(pages));
  console.log(`${pdfPath} (${pages.length} página(s))`);
}

