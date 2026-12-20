// Inputs stay in memory. Never mount uploaded markup, follow relationships
// or pass file URLs to a viewer.
const maxSize = 10 * 1024 * 1024;
export const maxText = 60000;

async function htmlText(source) {
  const { parse } = await import('parse5');
  const pending = [parse(source)];
  const output = [];
  while (pending.length) {
    const node = pending.pop();
    if (['script', 'style', 'head', 'template', 'noscript', 'iframe', 'svg'].includes(node.tagName)) continue;
    if (node.nodeName === '#text') output.push(node.value);
    else {
      if (['br', 'div', 'li', 'p', 'section', 'h1', 'h2', 'h3', 'tr'].includes(node.tagName)) output.push('\n');
      const children = node.childNodes || [];
      for (let i = children.length - 1; i >= 0; i--) pending.push(children[i]);
    }
  }
  return output.join(' ');
}

async function docxText(bytes) {
  const { Unzip, UnzipInflate } = await import('fflate');
  const chunks = [];
  let size = 0;
  let done = false;
  const unzip = new Unzip((file) => {
    if (file.name !== 'word/document.xml') return;
    if (file.originalSize > maxSize || done) throw new Error('Invalid document');
    file.ondata = (error, data, final) => {
      if (error) throw error;
      size += data.length;
      if (size > maxSize) throw new Error('Large document');
      chunks.push(data);
      done = final;
    };
    file.start();
  });
  unzip.register(UnzipInflate);
  for (let i = 0; i < bytes.length && !done; i += 4096)
    unzip.push(bytes.subarray(i, i + 4096), i + 4096 >= bytes.length);
  if (!done) throw new Error('Missing document');
  const decoder = new TextDecoder();
  const xml = chunks.map((chunk) => decoder.decode(chunk, { stream: true })).join('') + decoder.decode();
  if (/<!DOCTYPE/i.test(xml)) throw new Error('Invalid XML');
  const document = new DOMParser().parseFromString(xml, 'application/xml');
  if (document.querySelector('parsererror')) throw new Error('Invalid XML');
  let text = '';
  for (const node of document.getElementsByTagName('*')) {
    if (node.localName === 'p' || node.localName === 'br') text += '\n';
    if (node.localName === 'tab') text += ' ';
    if (node.localName === 't') text += node.textContent;
  }
  return text;
}

async function pdfText(data) {
  const [pdf, { default: workerSrc }] = await Promise.all([
    import('pdfjs-dist/build/pdf.min.mjs'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  pdf.GlobalWorkerOptions.workerSrc = workerSrc;
  const task = pdf.getDocument({ data, disableFontFace: true, useWorkerFetch: false, enableXfa: false });
  try {
    const document = await task.promise;
    if (document.numPages > 100) throw new Error('Too many pages');
    let text = '';
    for (let i = 1; i <= document.numPages; i++) {
      const page = await document.getPage(i);
      const { items } = await page.getTextContent();
      text += items.map((item) => (item.str || '') + (item.hasEOL ? '\n' : ' ')).join('') + '\n';
      page.cleanup();
      if (text.length > maxText) throw new Error('Large document');
    }
    return text;
  } finally {
    await task.destroy();
  }
}

export async function readOffer(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (!file.size || file.size > maxSize) throw new Error('File size');
  let text;
  if (ext === 'pdf') text = await pdfText(new Uint8Array(await file.arrayBuffer()));
  else if (ext === 'docx') text = await docxText(new Uint8Array(await file.arrayBuffer()));
  else if (['html', 'htm'].includes(ext)) text = await htmlText(await file.text());
  else if (['md', 'markdown', 'txt'].includes(ext)) text = await file.text();
  else throw new Error('Unsupported file');
  text = text.trim();
  if (!text || text.includes('\0') || text.length > maxText) throw new Error('Invalid text');
  return text;
}
