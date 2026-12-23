/* =========================================================================
   RONIGYM 4.5 — Client-side File Extractor (JSON, TXT/MD/CSV, DOCX, PDF, IMG)
   100% offline for JSON, TXT, MD, CSV, DOCX, and text-layer PDF.
   Prepares base64 media payload for scanned PDFs and images (Gemini API).
   ========================================================================= */

/**
 * Check whether decoded UTF-8 string looks corrupted (invalid byte sequences
 * or replacement characters typical for Windows-1251 Cyrillic files).
 */
function hasBrokenEncoding(str) {
  if (!str) return false;
  if (str.includes("\uFFFD")) return true;
  // Detect classic CP1251 read as Latin-1? TextDecoder("utf-8") produces U+FFFD for invalid UTF-8,
  // which is already caught above.
  return false;
}

/**
 * Decode raw text bytes preferring UTF-8 and automatically falling back
 * to windows-1251 for legacy Windows Notepad / Excel Cyrillic files.
 */
export function decodeTextBytes(arrayBuffer) {
  const bytes = arrayBuffer instanceof Uint8Array ? arrayBuffer : new Uint8Array(arrayBuffer);

  // Strip UTF-8 BOM if present
  let start = 0;
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    start = 3;
  }
  const sliced = start ? bytes.subarray(start) : bytes;

  let utf8 = "";
  let utf8Failed = false;
  try {
    utf8 = new TextDecoder("utf-8", { fatal: true }).decode(sliced);
  } catch (_) {
    utf8Failed = true;
    utf8 = new TextDecoder("utf-8", { fatal: false }).decode(sliced);
  }

  if (utf8Failed || hasBrokenEncoding(utf8)) {
    try {
      const cp1251 = new TextDecoder("windows-1251").decode(sliced);
      return { text: cp1251, encoding: "windows-1251" };
    } catch (_) {
      return { text: utf8, encoding: "utf-8" };
    }
  }

  return { text: utf8, encoding: "utf-8" };
}

/**
 * Decode standard and numeric XML entities.
 */
function decodeXmlEntities(str) {
  return str
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&amp;/g, "&");
}

/**
 * Extract readable text from WordprocessingML (word/document.xml),
 * preserving paragraphs (</w:p>), table rows (</w:tr>), and cell delimiters (</w:tc>).
 */
export function extractDocxXmlText(xml) {
  if (!xml) return "";

  // Convert table rows (<w:tr>) first so paragraphs inside table cells (<w:tc>)
  // stay on the same row separated by " | ".
  const withTables = String(xml).replace(/<w:tr\b[^>]*>([\s\S]*?)<\/w:tr>/gi, (_, rowXml) => {
    const cells = [];
    const cellRe = /<w:tc\b[^>]*>([\s\S]*?)<\/w:tc>/gi;
    let m;
    while ((m = cellRe.exec(rowXml)) !== null) {
      const cellText = m[1]
        .replace(/<w:br\b[^>]*\/>/gi, " ")
        .replace(/<w:cr\b[^>]*\/>/gi, " ")
        .replace(/<w:tab\b[^>]*\/>/gi, " ")
        .replace(/<\/w:p>/gi, " ")
        .replace(/<[^>]+>/g, "");
      const clean = decodeXmlEntities(cellText).replace(/\s+/g, " ").trim();
      if (clean) cells.push(clean);
    }
    return cells.length ? `\n${cells.join(" | ")}\n` : "\n";
  });

  const normalized = withTables
    .replace(/<w:br\b[^>]*\/>/gi, "\n")
    .replace(/<w:cr\b[^>]*\/>/gi, "\n")
    .replace(/<w:tab\b[^>]*\/>/gi, "\t")
    .replace(/<\/w:p>/gi, "\n")
    .replace(/<[^>]+>/g, "");

  const decoded = decodeXmlEntities(normalized);

  return decoded
    .split(/\r?\n/)
    .map(line =>
      line
        .replace(/[ \t]+\|/g, " |")
        .replace(/\|[ \t]+/g, "| ")
        .replace(/\|\s*\|+/g, "|")
        .replace(/^\s*\|\s*|\s*\|\s*$/g, "")
        .replace(/[ \t]{2,}/g, " ")
        .trim()
    )
    .filter(line => line.length > 0 && !/^[\|\-\s]+$/.test(line))
    .join("\n");
}

/**
 * Validate whether a parsed JSON object matches a RONIGYM backup structure.
 */
export function validateBackupJson(obj) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
    return { valid: false, error: "JSON должен быть объектом бэкапа RONIGYM" };
  }
  const hasKnownKey =
    Array.isArray(obj.program) ||
    Array.isArray(obj.sessions) ||
    (obj.exLogs && typeof obj.exLogs === "object") ||
    (obj.meta && typeof obj.meta === "object") ||
    (obj.grip && typeof obj.grip === "object");

  if (!hasKnownKey) {
    return { valid: false, error: "В JSON не найдена структура программы или бэкапа RONIGYM" };
  }
  return { valid: true };
}

/**
 * Convert ArrayBuffer to base64 string.
 */
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

/**
 * Extract text layer from a PDF ArrayBuffer using pdfjs-dist.
 * Groups items by approximate Y position to preserve line structure.
 */
async function extractPdfText(arrayBuffer) {
  const pdfjs = await import("../vendor/pdf.min.mjs");
  if (pdfjs.GlobalWorkerOptions) {
    pdfjs.GlobalWorkerOptions.workerSrc = "./vendor/pdf.worker.min.mjs";
  }

  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) });
  const pdf = await loadingTask.promise;
  const pageTexts = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const linesMap = new Map();

    for (const item of content.items || []) {
      if (!item || typeof item.str !== "string" || !item.str.trim()) continue;
      const y = Math.round((item.transform?.[5] ?? 0) / 4) * 4;
      const x = item.transform?.[4] ?? 0;
      if (!linesMap.has(y)) linesMap.set(y, []);
      linesMap.get(y).push({ x, str: item.str });
    }

    const sortedRows = Array.from(linesMap.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([, items]) =>
        items
          .sort((a, b) => a.x - b.x)
          .map(it => it.str.trim())
          .filter(Boolean)
          .join(" ")
      )
      .filter(Boolean);

    if (sortedRows.length) {
      pageTexts.push(sortedRows.join("\n"));
    }
  }

  return pageTexts.join("\n\n").trim();
}

/**
 * Main file extraction entry point.
 * Returns one of:
 *   - { kind: "json", data, fileName }
 *   - { kind: "text", text, encoding, fileName }
 *   - { kind: "media", mimeType, base64, text: "", fileName }
 */
export async function extractFileContent(file) {
  if (!file) throw new Error("Файл не выбран");
  const fileName = file.name || "file";
  const ext = (fileName.split(".").pop() || "").toLowerCase();
  const mime = (file.type || "").toLowerCase();

  // 1. JSON backup
  if (ext === "json" || mime === "application/json") {
    const buf = await file.arrayBuffer();
    const { text } = decodeTextBytes(buf);
    let parsed;
    try {
      parsed = JSON.parse(text.trim());
    } catch (_) {
      throw new Error("Неверный формат JSON-файла");
    }
    const check = validateBackupJson(parsed);
    if (!check.valid) throw new Error(check.error);
    return { kind: "json", data: parsed, fileName };
  }

  // 2. Plain text / Markdown / CSV (with UTF-8 -> windows-1251 auto-fallback)
  if (ext === "txt" || ext === "md" || ext === "csv" || mime.startsWith("text/")) {
    const buf = await file.arrayBuffer();
    const { text, encoding } = decodeTextBytes(buf);
    if (!text.trim()) throw new Error("Файл пуст");
    return { kind: "text", text, encoding, fileName };
  }

  // 3. Word (.docx) via local JSZip
  if (ext === "docx" || mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    const JSZipLib = (typeof window !== "undefined" && window.JSZip) || globalThis.JSZip;
    if (!JSZipLib) {
      throw new Error("Модуль чтения .docx (JSZip) не загружен");
    }
    const buf = await file.arrayBuffer();
    const zip = await JSZipLib.loadAsync(buf);
    const docFile = zip.file("word/document.xml");
    if (!docFile) {
      throw new Error("Внутри .docx не найден word/document.xml");
    }
    const xml = await docFile.async("string");
    const text = extractDocxXmlText(xml);
    if (!text.trim()) throw new Error("В документе .docx не найден текст");
    return { kind: "text", text, encoding: "docx", fileName };
  }

  // 4. PDF (text layer offline, base64 fallback for scans)
  if (ext === "pdf" || mime === "application/pdf") {
    const buf = await file.arrayBuffer();
    let pdfText = "";
    try {
      pdfText = await extractPdfText(buf.slice(0));
    } catch (_) {
      pdfText = "";
    }
    if (pdfText.replace(/\s+/g, "").length >= 20) {
      return { kind: "text", text: pdfText, encoding: "pdf-text", fileName };
    }
    return {
      kind: "media",
      mimeType: "application/pdf",
      base64: arrayBufferToBase64(buf),
      text: "",
      fileName
    };
  }

  // 5. Images (.jpg, .jpeg, .png, .webp) -> base64 for Gemini
  if (["jpg", "jpeg", "png", "webp"].includes(ext) || mime.startsWith("image/")) {
    const buf = await file.arrayBuffer();
    const resolvedMime =
      mime && mime.startsWith("image/")
        ? mime
        : ext === "png"
          ? "image/png"
          : ext === "webp"
            ? "image/webp"
            : "image/jpeg";
    return {
      kind: "media",
      mimeType: resolvedMime,
      base64: arrayBufferToBase64(buf),
      text: "",
      fileName
    };
  }

  throw new Error(`Формат .${ext || "?"} не поддерживается`);
}
