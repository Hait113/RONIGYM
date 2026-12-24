/* =========================================================================
   RONIGYM 4.6 — Universal Client-Side File Extractor
   100% offline for:
     - Notes & plain text (.txt, .md, .log, .note, .rst, .org, .yaml, .ini, no ext)
     - Word (.docx, .docm, legacy binary .doc OLE2, .rtf)
     - OpenDocument (.odt, .ods, .odp)
     - Excel & spreadsheets (.xlsx, .xlsm, legacy .xls BIFF8, .csv, .tsv)
     - Web & markup (.html, .htm, .xhtml, .mht, .mhtml, .xml, .enex, .fb2, .epub, .ics)
     - PDF (text layer offline; base64 media fallback for scans)
     - JSON (RONIGYM backup restore + generic notes/Telegram/Google Keep JSON)
   Prepares base64 media payload for scanned PDFs and images (Gemini API).
   Detects formats by magic bytes first, so renamed/extensionless files work.
   ========================================================================= */

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_MEDIA_BYTES = 15 * 1024 * 1024;

const HTML_ENTITIES = {
  nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'",
  times: "×", ndash: "–", mdash: "—", hellip: "…", minus: "-",
  laquo: "«", raquo: "»", bull: "•", middot: "·", lsquo: "'",
  rsquo: "'", ldquo: '"', rdquo: '"', deg: "°", copy: "©", reg: "®"
};

/**
 * Check whether decoded UTF-8 string contains replacement characters
 * typical for Windows-1251 Cyrillic files decoded as UTF-8.
 */
function hasBrokenEncoding(str) {
  return Boolean(str && str.includes("\uFFFD"));
}

/**
 * Heuristic check for UTF-16LE text without BOM (e.g. raw Windows buffers).
 */
function looksLikeUtf16Le(bytes) {
  if (bytes.length < 4 || bytes.length % 2 !== 0) return false;
  let zeroHigh = 0;
  let pairs = Math.min(bytes.length >> 1, 200);
  for (let i = 0; i < pairs; i++) {
    const lo = bytes[i * 2];
    const hi = bytes[i * 2 + 1];
    // ASCII or Cyrillic UTF-16LE (0x00xx or 0x04xx)
    if (hi === 0x00 && lo >= 0x09 && lo <= 0x7e) zeroHigh++;
    else if (hi === 0x04) zeroHigh++;
  }
  return zeroHigh / pairs > 0.65;
}

/**
 * Check whether arbitrary bytes look like binary garbage rather than text.
 */
function looksLikeBinary(bytes) {
  const sampleLen = Math.min(bytes.length, 4096);
  if (sampleLen === 0) return false;
  let ctrl = 0;
  for (let i = 0; i < sampleLen; i++) {
    const b = bytes[i];
    if (b === 0) return true;
    if (b < 0x09 || (b > 0x0d && b < 0x20 && b !== 0x1b)) ctrl++;
  }
  return ctrl / sampleLen > 0.15;
}

/**
 * Decode raw text bytes preferring BOM (UTF-16LE/BE, UTF-8), then strict UTF-8,
 * then heuristic UTF-16LE, and automatically falling back to windows-1251
 * for legacy Windows Notepad / Excel / WordPad Cyrillic files.
 */
export function decodeTextBytes(arrayBuffer) {
  const bytes = arrayBuffer instanceof Uint8Array ? arrayBuffer : new Uint8Array(arrayBuffer);

  // UTF-16LE BOM
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    try {
      return { text: new TextDecoder("utf-16le").decode(bytes.subarray(2)), encoding: "utf-16le" };
    } catch (_) {}
  }

  // UTF-16BE BOM
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    try {
      return { text: new TextDecoder("utf-16be").decode(bytes.subarray(2)), encoding: "utf-16be" };
    } catch (_) {}
  }

  // Heuristic UTF-16LE without BOM
  if (looksLikeUtf16Le(bytes)) {
    try {
      return { text: new TextDecoder("utf-16le").decode(bytes), encoding: "utf-16le" };
    } catch (_) {}
  }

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
 * Decode standard, named HTML, and numeric XML entities.
 */
function decodeXmlEntities(str) {
  return String(str || "")
    .replace(/&([a-zA-Z]+);/g, (m, name) => {
      const key = name.toLowerCase();
      return Object.prototype.hasOwnProperty.call(HTML_ENTITIES, key) ? HTML_ENTITIES[key] : m;
    })
    .replace(/&#(\d+);/g, (_, n) => {
      const code = Number(n);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : "";
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : "";
    });
}

function cleanLines(text) {
  return String(text || "")
    .replace(/\u00a0/g, " ")
    .replace(/\u200b|\u200c|\u200d|\ufeff/g, "")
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
    .filter(line => line.length > 0 && !/^[\|\-=_–—\s]+$/.test(line))
    .join("\n");
}

/**
 * Extract readable text from WordprocessingML (word/document.xml),
 * preserving paragraphs (</w:p>), table rows (</w:tr>), and cell delimiters (</w:tc>).
 * Ignores tracked deletions (<w:delText>).
 */
export function extractDocxXmlText(xml) {
  if (!xml) return "";

  // Drop tracked deletions and instrText (hidden field codes)
  const sanitized = String(xml)
    .replace(/<w:del\b[\s\S]*?<\/w:del>/gi, "")
    .replace(/<w:instrText\b[\s\S]*?<\/w:instrText>/gi, "");

  // Convert table rows (<w:tr>) first so paragraphs inside table cells (<w:tc>)
  // stay on the same row separated by " | ".
  const withTables = sanitized.replace(/<w:tr\b[^>]*>([\s\S]*?)<\/w:tr>/gi, (_, rowXml) => {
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

  return cleanLines(decodeXmlEntities(normalized));
}

/**
 * Extract readable text from OpenDocument (.odt / .ods / .odp) content.xml.
 */
export function extractOdtXmlText(xml) {
  if (!xml) return "";

  const withTables = String(xml).replace(/<table:table-row\b[^>]*>([\s\S]*?)<\/table:table-row>/gi, (_, rowXml) => {
    const cells = [];
    const cellRe = /<table:table-cell\b([^>]*)>([\s\S]*?)<\/table:table-cell>|<table:table-cell\b([^>]*)\/>/gi;
    let m;
    while ((m = cellRe.exec(rowXml)) !== null) {
      const attrs = m[1] || m[3] || "";
      const inner = m[2] || "";
      const repeatMatch = attrs.match(/table:number-columns-repeated="(\d+)"/i);
      const repeat = repeatMatch ? Math.min(parseInt(repeatMatch[1], 10) || 1, 20) : 1;
      const cellText = inner
        .replace(/<text:line-break\b[^>]*\/>/gi, " ")
        .replace(/<text:tab\b[^>]*\/>/gi, " ")
        .replace(/<text:s\b[^>]*\/>/gi, " ")
        .replace(/<\/text:p>/gi, " ")
        .replace(/<[^>]+>/g, "");
      const clean = decodeXmlEntities(cellText).replace(/\s+/g, " ").trim();
      if (clean) {
        for (let i = 0; i < repeat; i++) cells.push(clean);
      }
    }
    return cells.length ? `\n${cells.join(" | ")}\n` : "\n";
  });

  const normalized = withTables
    .replace(/<text:line-break\b[^>]*\/>/gi, "\n")
    .replace(/<text:tab\b[^>]*\/>/gi, "\t")
    .replace(/<text:s\b[^>]*\/>/gi, " ")
    .replace(/<\/text:(?:p|h)>/gi, "\n")
    .replace(/<[^>]+>/g, "");

  return cleanLines(decodeXmlEntities(normalized));
}

/**
 * Decode Quoted-Printable text (used in .mht/.mhtml/.eml).
 */
function decodeQuotedPrintable(str) {
  const unfolded = String(str || "").replace(/=\r?\n/g, "");
  const bytes = [];
  for (let i = 0; i < unfolded.length; i++) {
    if (unfolded[i] === "=" && /^[0-9a-fA-F]{2}$/.test(unfolded.slice(i + 1, i + 3))) {
      bytes.push(parseInt(unfolded.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      const code = unfolded.charCodeAt(i);
      if (code < 0x80) {
        bytes.push(code);
      } else {
        const enc = new TextEncoder().encode(unfolded[i]);
        for (const b of enc) bytes.push(b);
      }
    }
  }
  return decodeTextBytes(new Uint8Array(bytes)).text;
}

/**
 * Extract readable text from HTML / XHTML / MHTML documents, preserving table rows.
 */
export function extractHtmlText(html) {
  if (!html) return "";
  let src = String(html);

  // If MHTML/MIME multipart, extract the HTML part first
  if (/^MIME-Version:/im.test(src) && /Content-Type:\s*text\/html/im.test(src)) {
    const partMatch = src.match(/Content-Type:\s*text\/html[^\r\n]*\r?\n(?:[^\r\n]+\r?\n)*\r?\n([\s\S]*?)(?:\r?\n--|\s*$)/i);
    if (partMatch) {
      const headerSlice = src.slice(Math.max(0, partMatch.index - 200), partMatch.index + 200);
      src = /quoted-printable/i.test(headerSlice)
        ? decodeQuotedPrintable(partMatch[1])
        : partMatch[1];
    }
  }

  src = src
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "")
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, "")
    .replace(/<head\b[\s\S]*?<\/head>/gi, "")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, "");

  // Convert table rows to "cell | cell"
  src = src.replace(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi, (_, rowHtml) => {
    const cells = [];
    const cellRe = /<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi;
    let m;
    while ((m = cellRe.exec(rowHtml)) !== null) {
      const cellText = m[1]
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<\/(?:p|div|li)>/gi, " ")
        .replace(/<[^>]+>/g, "");
      const clean = decodeXmlEntities(cellText).replace(/\s+/g, " ").trim();
      if (clean) cells.push(clean);
    }
    return cells.length ? `\n${cells.join(" | ")}\n` : "\n";
  });

  src = src
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:p|div|li|h[1-6]|section|article|header|footer|blockquote|pre)>/gi, "\n")
    .replace(/<li\b[^>]*>/gi, "\n- ")
    .replace(/<[^>]+>/g, "");

  return cleanLines(decodeXmlEntities(src));
}

/**
 * Extract readable text from generic XML (FB2, Evernote ENEX, Word 2003 XML, etc.).
 */
export function extractGenericXmlText(xml) {
  if (!xml) return "";
  let src = String(xml);

  // Evernote .enex stores note body inside <content><![CDATA[<html>...</html>]]></content>
  if (/<en-export\b/i.test(src)) {
    const chunks = [];
    const noteRe = /<note\b[^>]*>([\s\S]*?)<\/note>/gi;
    let nm;
    while ((nm = noteRe.exec(src)) !== null) {
      const titleM = nm[1].match(/<title>([\s\S]*?)<\/title>/i);
      if (titleM) chunks.push(decodeXmlEntities(titleM[1]).trim());
      const contentM = nm[1].match(/<content>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/content>/i);
      if (contentM) chunks.push(extractHtmlText(contentM[1]));
    }
    if (chunks.length) return cleanLines(chunks.join("\n"));
  }

  // Word 2003 XML (has <w:p> tags)
  if (/<w:p[\s>]/i.test(src) || /<w:body[\s>]/i.test(src)) {
    return extractDocxXmlText(src);
  }

  // Unwrap CDATA
  src = src.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  src = src
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\?[\s\S]*?\?>/g, "")
    .replace(/<(?:br|cr|empty-line)\s*\/?>/gi, "\n")
    .replace(/<\/(?:p|v|title|subtitle|row|tr|line|item|li|div|section|heading|h\d)>/gi, "\n")
    .replace(/<\/(?:td|th|cell|c)>/gi, " | ")
    .replace(/<[^>]+>/g, "");

  return cleanLines(decodeXmlEntities(src));
}

/**
 * Parse CSV/TSV with auto-detected delimiter (;, \t, or ,) and RFC-4180 quotes,
 * outputting clean " | "-separated lines so the workout parser handles every table.
 */
export function extractCsvText(rawText) {
  const text = String(rawText || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = text.split("\n").filter(l => l.trim().length > 0);
  if (!lines.length) return "";

  const sample = lines.slice(0, 12).join("\n");
  const counts = {
    ";": (sample.match(/;/g) || []).length,
    "\t": (sample.match(/\t/g) || []).length,
    ",": (sample.match(/,/g) || []).length
  };
  let delim = ",";
  if (counts["\t"] >= counts[";"] && counts["\t"] >= counts[","] && counts["\t"] > 0) {
    delim = "\t";
  } else if (counts[";"] >= counts[","] && counts[";"] > 0) {
    delim = ";";
  }

  // If no delimiter appears frequently, leave text untouched (plain note saved as .csv)
  if (counts[delim] < Math.max(1, Math.floor(lines.length / 2))) {
    return cleanLines(text);
  }

  const rows = [];
  for (const line of lines) {
    const cells = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delim && !inQuotes) {
        cells.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    cells.push(cur.trim());
    const nonEmpty = cells.filter(Boolean);
    if (nonEmpty.length === 1) rows.push(nonEmpty[0]);
    else if (nonEmpty.length > 1) rows.push(nonEmpty.join(" | "));
  }
  return cleanLines(rows.join("\n"));
}

/**
 * Extract readable text from RFC-5545 calendar (.ics) exports.
 */
function extractIcsText(rawText) {
  const unfolded = String(rawText || "")
    .replace(/\r?\n[ \t]/g, "")
    .split(/\r?\n/);
  const out = [];
  for (const line of unfolded) {
    const m = line.match(/^(SUMMARY|DESCRIPTION)(?:;[^:]*)?:(.*)$/i);
    if (m) {
      const val = m[2]
        .replace(/\\n/gi, "\n")
        .replace(/\\,/g, ",")
        .replace(/\\;/g, ";")
        .replace(/\\\\/g, "\\")
        .trim();
      if (val) out.push(val);
    }
  }
  return cleanLines(out.length ? out.join("\n") : rawText);
}

/**
 * Extract readable text from RTF (.rtf or WordPad/Notes/old .doc saved as RTF).
 * Handles \ansicpg1251, \'xx hex escapes, \uN Unicode escapes, \ucN skip count,
 * tables (\cell / \row), and skips non-content destination groups.
 */
export function extractRtfText(rawBytes) {
  const bytes = rawBytes instanceof Uint8Array
    ? rawBytes
    : new TextEncoder().encode(String(rawBytes || ""));

  // RTF control syntax is ASCII
  let src = "";
  for (let i = 0; i < bytes.length; i++) {
    src += String.fromCharCode(bytes[i]);
  }

  // Detect ANSI codepage (default to windows-1251 for Russian RTF files)
  let codepage = "windows-1251";
  const cpgMatch = src.match(/\\ansicpg(\d+)/);
  if (cpgMatch) {
    const n = parseInt(cpgMatch[1], 10);
    if (n === 1251) codepage = "windows-1251";
    else if (n === 1252) codepage = "windows-1252";
    else if (n === 65001) codepage = "utf-8";
    else if (n === 1250) codepage = "windows-1250";
    else if (n === 1254) codepage = "windows-1254";
    else if (n === 20866) codepage = "koi8-r";
    else if (n === 866) codepage = "ibm866";
  }

  let decoder;
  try {
    decoder = new TextDecoder(codepage);
  } catch (_) {
    decoder = new TextDecoder("windows-1251");
  }

  const SKIP_DESTINATIONS = new Set([
    "fonttbl", "colortbl", "stylesheet", "info", "pict", "object",
    "header", "headerl", "headerr", "footer", "footerl", "footerr",
    "generator", "expandedcolortbl", "listtable", "listoverridetable",
    "rsidtbl", "themedata", "colorschememapping", "datastore",
    "latentstyles", "xmlnstbl", "defchp", "defpap", "mmathpr",
    "filetbl", "revtbl", "fldinst", "pnseclvl", "bkmkstart", "bkmkend",
    "annotation", "atnid", "atnauthor", "docvar", "password"
  ]);

  const stack = [];
  let uc = 1;
  let skipping = false;
  let hexBuf = [];
  const out = [];

  function flushHex() {
    if (!hexBuf.length) return;
    out.push(decoder.decode(new Uint8Array(hexBuf)));
    hexBuf = [];
  }

  let i = 0;
  const len = src.length;
  while (i < len) {
    const ch = src[i];

    if (ch === "{") {
      flushHex();
      stack.push({ uc, skipping });
      // Peek for ignorable destination {\* ...} or known non-content destination
      let j = i + 1;
      while (j < len && (src[j] === "\r" || src[j] === "\n" || src[j] === " ")) j++;
      if (src[j] === "\\" && src[j + 1] === "*") {
        // Check if it's \* followed by a known kept destination (rare)
        const nextWord = src.slice(j + 2).match(/^\s*\\([a-zA-Z]+)/);
        const dest = nextWord ? nextWord[1].toLowerCase() : "";
        if (dest !== "fldrslt") {
          skipping = true;
        }
      } else if (src[j] === "\\") {
        const wordMatch = src.slice(j + 1).match(/^([a-zA-Z]+)/);
        if (wordMatch && SKIP_DESTINATIONS.has(wordMatch[1].toLowerCase())) {
          skipping = true;
        }
      }
      i++;
      continue;
    }

    if (ch === "}") {
      flushHex();
      const prev = stack.pop();
      if (prev) {
        uc = prev.uc;
        skipping = prev.skipping;
      }
      i++;
      continue;
    }

    if (ch === "\\") {
      i++;
      if (i >= len) break;
      const next = src[i];

      // Hex escape \'xx
      if (next === "'") {
        const hex = src.slice(i + 1, i + 3);
        if (/^[0-9a-fA-F]{2}$/.test(hex)) {
          if (!skipping) hexBuf.push(parseInt(hex, 16));
          i += 3;
          continue;
        }
        i++;
        continue;
      }

      // Escaped literal characters
      if (next === "\\" || next === "{" || next === "}") {
        if (!skipping) { flushHex(); out.push(next); }
        i++;
        continue;
      }
      if (next === "~") {
        if (!skipping) { flushHex(); out.push(" "); }
        i++;
        continue;
      }
      if (next === "-" || next === "_" || next === "*") {
        if (next === "_" && !skipping) { flushHex(); out.push("-"); }
        i++;
        continue;
      }
      if (next === "\r" || next === "\n") {
        if (!skipping) { flushHex(); out.push("\n"); }
        i++;
        continue;
      }

      // Control word: \letters[optional signed number][optional single space]
      const m = src.slice(i).match(/^([a-zA-Z]+)(-?\d+)? ?/);
      if (m) {
        const word = m[1].toLowerCase();
        const param = m[2] !== undefined ? parseInt(m[2], 10) : null;
        i += m[0].length;

        if (skipping) continue;

        if (word === "uc" && param !== null) {
          uc = Math.max(0, param);
        } else if (word === "u" && param !== null) {
          flushHex();
          const code = param < 0 ? param + 65536 : param;
          out.push(String.fromCharCode(code));
          // Skip `uc` fallback characters/escapes
          let toSkip = uc;
          while (toSkip > 0 && i < len) {
            if (src[i] === "\\" && src[i + 1] === "'" && /^[0-9a-fA-F]{2}$/.test(src.slice(i + 2, i + 4))) {
              i += 4;
            } else if (src[i] === "{" || src[i] === "}") {
              break;
            } else {
              i++;
            }
            toSkip--;
          }
        } else if (word === "par" || word === "line" || word === "sect" || word === "page" || word === "row") {
          flushHex();
          out.push("\n");
        } else if (word === "tab") {
          flushHex();
          out.push("\t");
        } else if (word === "cell") {
          flushHex();
          out.push(" | ");
        } else if (word === "emdash") {
          flushHex();
          out.push("—");
        } else if (word === "endash") {
          flushHex();
          out.push("–");
        } else if (word === "bullet") {
          flushHex();
          out.push("•");
        } else if (word === "lquote" || word === "rquote") {
          flushHex();
          out.push("'");
        } else if (word === "ldblquote" || word === "rdblquote") {
          flushHex();
          out.push('"');
        }
        continue;
      }

      i++;
      continue;
    }

    if (ch === "\r" || ch === "\n") {
      i++;
      continue;
    }

    if (!skipping) {
      flushHex();
      out.push(ch);
    }
    i++;
  }

  flushHex();
  return cleanLines(out.join(""));
}

/* ======================== OLE2 Compound File Reader (.doc / .xls) ======================== */

const OLE2_FREE = 0xffffffff;
const OLE2_END = 0xfffffffe;

function parseOle2(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  if (bytes.length < 512 ||
      bytes[0] !== 0xd0 || bytes[1] !== 0xcf || bytes[2] !== 0x11 || bytes[3] !== 0xe0 ||
      bytes[4] !== 0xa1 || bytes[5] !== 0xb1 || bytes[6] !== 0x1a || bytes[7] !== 0xe1) {
    return null;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  const sectorShift = view.getUint16(30, true);
  const miniSectorShift = view.getUint16(32, true);
  const sectorSize = 1 << sectorShift;
  const miniSectorSize = 1 << miniSectorShift;
  const firstDirSector = view.getUint32(48, true);
  const miniCutoff = view.getUint32(56, true);
  const firstMiniFatSector = view.getUint32(60, true);
  const numMiniFatSectors = view.getUint32(64, true);
  const firstDifatSector = view.getUint32(68, true);
  const numDifatSectors = view.getUint32(72, true);
  const numFatSectors = view.getUint32(44, true);

  const sectorOffset = sec => 512 + sec * sectorSize;
  const readSector = sec => {
    const off = sectorOffset(sec);
    if (off < 0 || off + sectorSize > bytes.length) return null;
    return bytes.subarray(off, off + sectorSize);
  };

  // Build DIFAT list of FAT sector indices
  const fatSectors = [];
  for (let i = 0; i < 109 && fatSectors.length < numFatSectors; i++) {
    const s = view.getUint32(76 + i * 4, true);
    if (s < 0xfffffffc) fatSectors.push(s);
  }
  let difatSec = firstDifatSector;
  let difatGuard = 0;
  while (difatSec < 0xfffffffc && difatGuard++ < numDifatSectors + 2) {
    const secBytes = readSector(difatSec);
    if (!secBytes) break;
    const sv = new DataView(secBytes.buffer, secBytes.byteOffset, secBytes.byteLength);
    const entries = sectorSize / 4 - 1;
    for (let i = 0; i < entries && fatSectors.length < numFatSectors; i++) {
      const s = sv.getUint32(i * 4, true);
      if (s < 0xfffffffc) fatSectors.push(s);
    }
    difatSec = sv.getUint32(entries * 4, true);
  }

  // Build FAT table
  const fat = [];
  for (const s of fatSectors) {
    const secBytes = readSector(s);
    if (!secBytes) continue;
    const sv = new DataView(secBytes.buffer, secBytes.byteOffset, secBytes.byteLength);
    for (let i = 0; i < sectorSize / 4; i++) fat.push(sv.getUint32(i * 4, true));
  }

  function readChain(startSec, maxLen = Infinity) {
    const chunks = [];
    let total = 0;
    let sec = startSec;
    const seen = new Set();
    while (sec < 0xfffffffc && !seen.has(sec) && total < maxLen) {
      seen.add(sec);
      const secBytes = readSector(sec);
      if (!secBytes) break;
      chunks.push(secBytes);
      total += secBytes.length;
      sec = fat[sec] ?? OLE2_END;
    }
    const outLen = Math.min(total, maxLen);
    const out = new Uint8Array(outLen);
    let pos = 0;
    for (const c of chunks) {
      const take = Math.min(c.length, outLen - pos);
      if (take <= 0) break;
      out.set(c.subarray(0, take), pos);
      pos += take;
    }
    return out;
  }

  // Read Directory entries
  const dirBytes = readChain(firstDirSector);
  const dv = new DataView(dirBytes.buffer, dirBytes.byteOffset, dirBytes.byteLength);
  const entries = [];
  for (let off = 0; off + 128 <= dirBytes.length; off += 128) {
    const nameLen = dv.getUint16(off + 64, true);
    const type = dirBytes[off + 66];
    if (type === 0 || nameLen < 2 || nameLen > 64) continue;
    let name = "";
    for (let k = 0; k < nameLen - 2; k += 2) {
      name += String.fromCharCode(dv.getUint16(off + k, true));
    }
    const startSec = dv.getUint32(off + 116, true);
    const size = dv.getUint32(off + 120, true);
    entries.push({ name, type, startSec, size });
  }

  const root = entries.find(e => e.type === 5);
  let miniStream = new Uint8Array(0);
  const miniFat = [];

  if (root && firstMiniFatSector < 0xfffffffc && numMiniFatSectors > 0) {
    const miniFatBytes = readChain(firstMiniFatSector);
    const mfv = new DataView(miniFatBytes.buffer, miniFatBytes.byteOffset, miniFatBytes.byteLength);
    for (let i = 0; i + 4 <= miniFatBytes.length; i += 4) miniFat.push(mfv.getUint32(i, true));
    miniStream = readChain(root.startSec, root.size);
  }

  function readMiniChain(startSec, size) {
    const out = new Uint8Array(size);
    let pos = 0;
    let sec = startSec;
    const seen = new Set();
    while (sec < 0xfffffffc && !seen.has(sec) && pos < size) {
      seen.add(sec);
      const off = sec * miniSectorSize;
      if (off >= miniStream.length) break;
      const take = Math.min(miniSectorSize, size - pos, miniStream.length - off);
      out.set(miniStream.subarray(off, off + take), pos);
      pos += take;
      sec = miniFat[sec] ?? OLE2_END;
    }
    return out;
  }

  return {
    names: entries.map(e => e.name),
    hasStream(targetName) {
      const low = targetName.toLowerCase();
      return entries.some(e => e.type === 2 && e.name.toLowerCase() === low);
    },
    readStream(targetName) {
      const low = targetName.toLowerCase();
      const entry = entries.find(e => e.type === 2 && e.name.toLowerCase() === low);
      if (!entry || entry.size === 0 || entry.startSec === OLE2_FREE) return null;
      if (entry.size < miniCutoff && miniStream.length > 0 && miniFat.length > 0) {
        return readMiniChain(entry.startSec, entry.size);
      }
      return readChain(entry.startSec, entry.size);
    }
  };
}

function cleanWordBinaryText(raw) {
  // Remove field instructions (\x13 ... \x14) while keeping visible field result (\x14 ... \x15)
  let s = String(raw || "");
  let depth = 0;
  let inResult = false;
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    if (code === 0x13) { depth++; inResult = false; continue; }
    if (code === 0x14) { if (depth > 0) inResult = true; continue; }
    if (code === 0x15) { if (depth > 0) depth--; inResult = depth > 0 ? inResult : false; continue; }
    if (depth > 0 && !inResult) continue;
    out += s[i];
  }

  return cleanLines(
    out
      .replace(/\x07\x07+/g, "\n")
      .replace(/\x07/g, " | ")
      .replace(/[\r\x0b\x0c]+/g, "\n")
      .replace(/\x1f/g, "")
      .replace(/[\x00-\x08\x0e-\x1f]/g, " ")
  );
}

/**
 * Extract readable text from legacy Word 97-2003 binary .doc (OLE2).
 */
export function extractDocOle2Text(buffer) {
  const ole = parseOle2(buffer);
  if (!ole) throw new Error("Не удалось прочитать структуру .doc файла");

  const wordDoc = ole.readStream("WordDocument");
  if (!wordDoc || wordDoc.length < 0x1b0) {
    throw new Error("Внутри .doc не найден поток WordDocument");
  }

  const wdv = new DataView(wordDoc.buffer, wordDoc.byteOffset, wordDoc.byteLength);
  const flags = wdv.getUint16(0x000a, true);
  if (flags & 0x0100) {
    throw new Error("Файл Word (.doc) защищён паролем");
  }

  const tableName = (flags & 0x0200) ? "1Table" : "0Table";
  const table = ole.readStream(tableName);

  // Preferred path: Word 97-2003 CLX Piece Table (100% exact Unicode/CP1251 text)
  if (table && wordDoc.length >= 0x01aa) {
    const fcClx = wdv.getUint32(0x01a2, true);
    const lcbClx = wdv.getUint32(0x01a6, true);
    if (lcbClx > 0 && fcClx + lcbClx <= table.length) {
      const tv = new DataView(table.buffer, table.byteOffset, table.byteLength);
      let pos = fcClx;
      const end = fcClx + lcbClx;
      while (pos < end) {
        const clxt = table[pos];
        if (clxt === 0x01) {
          // Skip Prc (cbGrpprl uint16 + data)
          if (pos + 3 > end) break;
          const cb = tv.getUint16(pos + 1, true);
          pos += 3 + cb;
        } else if (clxt === 0x02) {
          // Pcdt: lcb uint32 + PlcPcd
          if (pos + 5 > end) break;
          const lcb = tv.getUint32(pos + 1, true);
          const plcStart = pos + 5;
          if (plcStart + lcb > table.length) break;
          // n pieces satisfies: 4*(n+1) + 8*n = lcb => n = (lcb - 4) / 12
          const n = Math.floor((lcb - 4) / 12);
          if (n > 0) {
            const cp1251 = new TextDecoder("windows-1251");
            const utf16 = new TextDecoder("utf-16le");
            const pieces = [];
            for (let i = 0; i < n; i++) {
              const cpStart = tv.getUint32(plcStart + i * 4, true);
              const cpEnd = tv.getUint32(plcStart + (i + 1) * 4, true);
              const charLen = cpEnd - cpStart;
              if (charLen <= 0 || charLen > 5_000_000) continue;
              const pcdOff = plcStart + (n + 1) * 4 + i * 8;
              const fcRaw = tv.getUint32(pcdOff + 2, true);
              const isCompressed = (fcRaw & 0x40000000) !== 0;
              if (isCompressed) {
                const byteOff = (fcRaw & 0x3fffffff) >> 1;
                if (byteOff + charLen <= wordDoc.length) {
                  pieces.push(cp1251.decode(wordDoc.subarray(byteOff, byteOff + charLen)));
                }
              } else {
                const byteOff = fcRaw;
                const byteLen = charLen * 2;
                if (byteOff + byteLen <= wordDoc.length) {
                  pieces.push(utf16.decode(wordDoc.subarray(byteOff, byteOff + byteLen)));
                }
              }
            }
            const joined = cleanWordBinaryText(pieces.join(""));
            if (joined.length >= 2) return joined;
          }
          break;
        } else {
          break;
        }
      }
    }
  }

  // Fallback path (Word 6/95 or malformed piece table): FIB fcMin..fcMac
  const fcMin = wdv.getUint32(0x0018, true);
  const fcMac = wdv.getUint32(0x001c, true);
  if (fcMac > fcMin && fcMac <= wordDoc.length) {
    const slice = wordDoc.subarray(fcMin, fcMac);
    const decoded = decodeTextBytes(slice).text;
    const cleaned = cleanWordBinaryText(decoded);
    if (cleaned.length >= 2) return cleaned;
  }

  throw new Error("Не удалось извлечь текст из .doc файла");
}

/* ======================== Excel Readers (.xlsx / .xls) ======================== */

function colLettersToIndex(ref) {
  const letters = String(ref || "").match(/^[A-Z]+/i)?.[0] || "";
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    idx = idx * 26 + (letters.toUpperCase().charCodeAt(i) - 64);
  }
  return Math.max(0, idx - 1);
}

/**
 * Extract readable table rows from an Excel .xlsx/.xlsm JSZip instance.
 */
export async function extractXlsxFromZip(zip) {
  // 1. Load shared strings
  const sharedStrings = [];
  const ssFile = zip.file("xl/sharedStrings.xml");
  if (ssFile) {
    const ssXml = await ssFile.async("string");
    const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/gi;
    let sm;
    while ((sm = siRe.exec(ssXml)) !== null) {
      // Skip phonetic hints (<rPh>)
      const body = sm[1].replace(/<rPh\b[\s\S]*?<\/rPh>/gi, "");
      const texts = [];
      const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/gi;
      let tm;
      while ((tm = tRe.exec(body)) !== null) texts.push(decodeXmlEntities(tm[1]));
      sharedStrings.push(texts.join("").replace(/\s+/g, " ").trim());
    }
  }

  // 2. Discover worksheet paths (preserving sheet order)
  const sheetPaths = Object.keys(zip.files)
    .filter(p => /^xl\/worksheets\/sheet\d+\.xml$/i.test(p))
    .sort((a, b) => {
      const na = parseInt(a.match(/\d+/)?.[0] || "0", 10);
      const nb = parseInt(b.match(/\d+/)?.[0] || "0", 10);
      return na - nb;
    });

  if (!sheetPaths.length) {
    throw new Error("Внутри .xlsx не найдены листы таблицы");
  }

  const allLines = [];
  for (const sp of sheetPaths) {
    const xml = await zip.file(sp).async("string");
    const rowRe = /<row\b[^>]*>([\s\S]*?)<\/row>/gi;
    let rm;
    while ((rm = rowRe.exec(xml)) !== null) {
      const cells = [];
      const cRe = /<c\b([^>]*)>([\s\S]*?)<\/c>/gi;
      let cm;
      while ((cm = cRe.exec(rm[1])) !== null) {
        const attrs = cm[1];
        const inner = cm[2];
        const ref = attrs.match(/\br="([^"]+)"/i)?.[1] || "";
        const type = attrs.match(/\bt="([^"]+)"/i)?.[1] || "";
        const colIdx = ref ? colLettersToIndex(ref) : cells.length;
        let val = "";
        if (type === "s") {
          const idxStr = inner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/i)?.[1];
          const sIdx = parseInt(idxStr, 10);
          if (Number.isFinite(sIdx) && sIdx >= 0 && sIdx < sharedStrings.length) {
            val = sharedStrings[sIdx];
          }
        } else if (type === "inlineStr") {
          const ts = [];
          const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/gi;
          let tm;
          while ((tm = tRe.exec(inner)) !== null) ts.push(decodeXmlEntities(tm[1]));
          val = ts.join("").replace(/\s+/g, " ").trim();
        } else if (type === "str") {
          const v = inner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/i)?.[1] || "";
          val = decodeXmlEntities(v).trim();
        } else if (type === "b") {
          continue;
        } else {
          const v = inner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/i)?.[1];
          if (v !== undefined) {
            const num = Number(v);
            val = Number.isFinite(num) ? String(Math.round(num * 100) / 100) : v.trim();
          }
        }
        if (val) cells[colIdx] = val;
      }
      const compact = cells.filter(c => c !== undefined && c !== "");
      if (compact.length) allLines.push(compact.join(" | "));
    }
  }

  return cleanLines(allLines.join("\n"));
}

function decodeRkValue(rk) {
  const isDiv100 = (rk & 0x01) !== 0;
  const isInt = (rk & 0x02) !== 0;
  let val;
  if (isInt) {
    val = rk >> 2;
  } else {
    const ab = new ArrayBuffer(8);
    const dv = new DataView(ab);
    dv.setUint32(4, rk & 0xfffffffc, true);
    dv.setUint32(0, 0, true);
    val = dv.getFloat64(0, true);
  }
  if (isDiv100) val /= 100;
  return Math.round(val * 100) / 100;
}

/**
 * Extract readable table rows from legacy Excel 97-2003 binary .xls (OLE2 BIFF8).
 */
export function extractXlsOle2Text(buffer) {
  const ole = parseOle2(buffer);
  if (!ole) throw new Error("Не удалось прочитать структуру .xls файла");

  const stream = ole.readStream("Workbook") || ole.readStream("Book");
  if (!stream || stream.length < 16) {
    throw new Error("Внутри .xls не найден поток Workbook");
  }

  const sv = new DataView(stream.buffer, stream.byteOffset, stream.byteLength);
  const cp1251 = new TextDecoder("windows-1251");

  // Parse BIFF8 records into a flat list first so SST+CONTINUE can be joined
  const records = [];
  let pos = 0;
  while (pos + 4 <= stream.length) {
    const id = sv.getUint16(pos, true);
    const len = sv.getUint16(pos + 2, true);
    if (pos + 4 + len > stream.length) break;
    records.push({ id, off: pos + 4, len });
    pos += 4 + len;
  }

  // Decode SST (0x00FC) spanning CONTINUE (0x003C) records
  const sst = [];
  for (let r = 0; r < records.length; r++) {
    if (records[r].id !== 0x00fc) continue;
    const chunks = [stream.subarray(records[r].off, records[r].off + records[r].len)];
    while (r + 1 < records.length && records[r + 1].id === 0x003c) {
      r++;
      chunks.push(stream.subarray(records[r].off, records[r].off + records[r].len));
    }

    let cIdx = 0;
    let bOff = 8; // skip cstTotal & cstUnique in SST header
    const avail = () => chunks[cIdx] ? chunks[cIdx].length - bOff : 0;
    const ensure = () => {
      while (cIdx < chunks.length && bOff >= chunks[cIdx].length) {
        cIdx++;
        bOff = 0;
        return true; // crossed CONTINUE boundary
      }
      return false;
    };
    const readU8 = () => { ensure(); return chunks[cIdx][bOff++]; };
    const readU16 = () => {
      const b0 = readU8();
      const b1 = readU8();
      return b0 | (b1 << 8);
    };
    const readU32 = () => {
      const lo = readU16();
      const hi = readU16();
      return (lo | (hi << 16)) >>> 0;
    };

    const headView = new DataView(chunks[0].buffer, chunks[0].byteOffset, chunks[0].byteLength);
    if (chunks[0].length < 8) continue;
    const uniqueCount = headView.getUint32(4, true);

    for (let s = 0; s < uniqueCount && cIdx < chunks.length; s++) {
      if (avail() < 3 && !ensure()) {
        if (cIdx >= chunks.length) break;
      }
      let charsLeft = readU16();
      let flags = readU8();
      let isUtf16 = (flags & 0x01) !== 0;
      const hasExt = (flags & 0x04) !== 0;
      const hasRich = (flags & 0x08) !== 0;
      const rtRuns = hasRich ? readU16() : 0;
      const extSize = hasExt ? readU32() : 0;

      let str = "";
      while (charsLeft > 0 && cIdx < chunks.length) {
        if (avail() === 0) {
          cIdx++;
          bOff = 0;
          if (cIdx >= chunks.length) break;
          // At start of CONTINUE inside a string, 1st byte is new option flag
          isUtf16 = (chunks[cIdx][bOff++] & 0x01) !== 0;
        }
        const bpc = isUtf16 ? 2 : 1;
        const canTake = Math.min(charsLeft, Math.floor(avail() / bpc));
        if (canTake <= 0) break;
        const slice = chunks[cIdx].subarray(bOff, bOff + canTake * bpc);
        if (isUtf16) {
          for (let k = 0; k < slice.length; k += 2) {
            str += String.fromCharCode(slice[k] | (slice[k + 1] << 8));
          }
        } else {
          str += cp1251.decode(slice);
        }
        bOff += canTake * bpc;
        charsLeft -= canTake;
      }

      // Skip rich text formatting runs and phonetic extension bytes
      let skipBytes = rtRuns * 4 + extSize;
      while (skipBytes > 0 && cIdx < chunks.length) {
        ensure();
        const take = Math.min(skipBytes, avail());
        bOff += take;
        skipBytes -= take;
      }

      sst.push(str.replace(/\s+/g, " ").trim());
    }
  }

  // Extract cells grouped by sheet -> row -> col
  const allLines = [];
  let sheetRows = new Map();
  const flushSheet = () => {
    const sortedRows = Array.from(sheetRows.entries()).sort((a, b) => a[0] - b[0]);
    for (const [, colsMap] of sortedRows) {
      const cols = Array.from(colsMap.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([, v]) => v)
        .filter(Boolean);
      if (cols.length) allLines.push(cols.join(" | "));
    }
    sheetRows = new Map();
  };

  const setCell = (r, c, val) => {
    if (val === "" || val === null || val === undefined) return;
    if (!sheetRows.has(r)) sheetRows.set(r, new Map());
    sheetRows.get(r).set(c, String(val).trim());
  };

  for (const rec of records) {
    if (rec.id === 0x0809) {
      // BOF: start of new substream/sheet
      flushSheet();
    } else if (rec.id === 0x00fd && rec.len >= 10) {
      // LABELSST
      const r = sv.getUint16(rec.off, true);
      const c = sv.getUint16(rec.off + 2, true);
      const idx = sv.getUint32(rec.off + 6, true);
      if (idx < sst.length) setCell(r, c, sst[idx]);
    } else if (rec.id === 0x0203 && rec.len >= 14) {
      // NUMBER
      const r = sv.getUint16(rec.off, true);
      const c = sv.getUint16(rec.off + 2, true);
      const num = sv.getFloat64(rec.off + 6, true);
      if (Number.isFinite(num)) setCell(r, c, Math.round(num * 100) / 100);
    } else if (rec.id === 0x027e && rec.len >= 10) {
      // RK
      const r = sv.getUint16(rec.off, true);
      const c = sv.getUint16(rec.off + 2, true);
      const rk = sv.getUint32(rec.off + 6, true);
      setCell(r, c, decodeRkValue(rk));
    } else if (rec.id === 0x00bd && rec.len >= 10) {
      // MULRK
      const r = sv.getUint16(rec.off, true);
      const fc = sv.getUint16(rec.off + 2, true);
      const lc = sv.getUint16(rec.off + rec.len - 2, true);
      for (let c = fc, o = rec.off + 4; c <= lc && o + 6 <= rec.off + rec.len - 2; c++, o += 6) {
        const rk = sv.getUint32(o + 2, true);
        setCell(r, c, decodeRkValue(rk));
      }
    } else if (rec.id === 0x0204 && rec.len >= 9) {
      // LABEL (BIFF8 short string)
      const r = sv.getUint16(rec.off, true);
      const c = sv.getUint16(rec.off + 2, true);
      const charLen = sv.getUint16(rec.off + 6, true);
      const isUtf16 = (stream[rec.off + 8] & 0x01) !== 0;
      const strOff = rec.off + 9;
      if (isUtf16 && strOff + charLen * 2 <= rec.off + rec.len) {
        let s = "";
        for (let k = 0; k < charLen * 2; k += 2) {
          s += String.fromCharCode(sv.getUint16(strOff + k, true));
        }
        setCell(r, c, s);
      } else if (!isUtf16 && strOff + charLen <= rec.off + rec.len) {
        setCell(r, c, cp1251.decode(stream.subarray(strOff, strOff + charLen)));
      }
    }
  }
  flushSheet();

  const text = cleanLines(allLines.join("\n"));
  if (!text) throw new Error("В таблице .xls не найден текст");
  return text;
}

/* ======================== JSON Helpers ======================== */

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
 * Extract readable text from non-backup JSON files (Google Keep notes,
 * Telegram Desktop chat exports, generic workout JSON arrays/objects).
 */
export function extractGenericJsonText(obj) {
  const lines = [];

  // Google Keep note format
  if (obj && typeof obj === "object" && !Array.isArray(obj)) {
    if (typeof obj.textContent === "string" && obj.textContent.trim()) {
      if (obj.title) lines.push(String(obj.title));
      lines.push(obj.textContent);
      return cleanLines(lines.join("\n"));
    }
    if (Array.isArray(obj.listContent)) {
      if (obj.title) lines.push(String(obj.title));
      for (const item of obj.listContent) {
        if (item && typeof item.text === "string") lines.push(item.text);
      }
      if (lines.length) return cleanLines(lines.join("\n"));
    }
    // Telegram Desktop result.json export
    if (Array.isArray(obj.messages)) {
      for (const msg of obj.messages) {
        if (!msg) continue;
        if (typeof msg.text === "string" && msg.text.trim()) {
          lines.push(msg.text);
        } else if (Array.isArray(msg.text)) {
          const joined = msg.text.map(p => (typeof p === "string" ? p : p?.text || "")).join("");
          if (joined.trim()) lines.push(joined);
        }
      }
      if (lines.length) return cleanLines(lines.join("\n"));
    }
  }

  // Generic recursive walk collecting readable lines
  const walk = (node) => {
    if (typeof node === "string") {
      if (node.trim()) lines.push(node.trim());
    } else if (Array.isArray(node)) {
      for (const item of node) walk(item);
    } else if (node && typeof node === "object") {
      // If looks like a flat exercise record { name, sets, reps, weight }
      const name = node.name || node.exercise || node.title || node.упражнение;
      const sets = node.sets || node.подходы;
      const reps = node.reps || node.rep || node.повторы || node.повторения;
      const weight = node.weight || node.startWeight || node.вес;
      if (typeof name === "string" && (sets || reps || weight)) {
        const parts = [name];
        if (sets && reps) parts.push(`${sets}x${reps}`);
        else if (sets) parts.push(`${sets} подх`);
        if (weight !== undefined && weight !== "" && Number(weight) > 0) parts.push(`${weight} кг`);
        if (typeof node.note === "string" && node.note.trim()) parts.push(`(${node.note.trim()})`);
        lines.push(parts.join(" "));
        return;
      }
      for (const val of Object.values(node)) walk(val);
    }
  };
  walk(obj);
  return cleanLines(lines.join("\n"));
}

/* ======================== Binary / Media Helpers ======================== */

function arrayBufferToBase64(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function detectMagic(bytes) {
  if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) {
    return "zip";
  }
  if (bytes.length >= 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
    return "pdf";
  }
  if (bytes.length >= 8 &&
      bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0 &&
      bytes[4] === 0xa1 && bytes[5] === 0xb1 && bytes[6] === 0x1a && bytes[7] === 0xe1) {
    return "ole2";
  }
  if (bytes.length >= 5 && bytes[0] === 0x7b && bytes[1] === 0x5c && bytes[2] === 0x72 && bytes[3] === 0x74 && bytes[4] === 0x66) {
    return "rtf";
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return "image/png";
  }
  if (bytes.length >= 12 &&
      bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
    return "image/webp";
  }
  if (bytes.length >= 6 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
    return "image/gif";
  }
  if (bytes.length >= 2 && bytes[0] === 0x42 && bytes[1] === 0x4d) {
    return "image/bmp";
  }
  if (bytes.length >= 12 &&
      bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]).toLowerCase();
    if (["heic", "heix", "hevc", "hevx", "mif1", "msf1"].includes(brand)) return "image/heic";
  }
  return "";
}

/**
 * Extract text layer from a PDF ArrayBuffer using bundled pdfjs-dist.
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
 * Extract content from any ZIP-based document (.docx, .xlsx, .odt, .ods, .epub, archives of notes).
 */
async function extractZipDocument(buf, fileName) {
  const JSZipLib = (typeof window !== "undefined" && window.JSZip) || globalThis.JSZip;
  if (!JSZipLib) {
    throw new Error("Модуль чтения архивов/документов (JSZip) не загружен");
  }

  const zip = await JSZipLib.loadAsync(buf);
  const paths = Object.keys(zip.files).filter(p => !zip.files[p].dir);

  // 1. Word .docx / .docm
  const docPath = paths.find(p => /^word\/document\d*\.xml$/i.test(p));
  if (docPath) {
    const parts = [];
    const mainXml = await zip.file(docPath).async("string");
    parts.push(extractDocxXmlText(mainXml));
    for (const extra of ["word/footnotes.xml", "word/endnotes.xml"]) {
      const f = zip.file(extra);
      if (f) {
        const t = extractDocxXmlText(await f.async("string"));
        if (t) parts.push(t);
      }
    }
    const text = parts.filter(Boolean).join("\n").trim();
    if (!text) throw new Error("В документе Word не найден текст");
    return { kind: "text", text, encoding: "docx", fileName };
  }

  // 2. Excel .xlsx / .xlsm
  if (paths.some(p => /^xl\/worksheets\/sheet\d+\.xml$/i.test(p))) {
    const text = await extractXlsxFromZip(zip);
    if (!text) throw new Error("В таблице Excel не найден текст");
    return { kind: "text", text, encoding: "xlsx", fileName };
  }

  // 3. OpenDocument .odt / .ods / .odp
  const odtFile = zip.file("content.xml");
  if (odtFile) {
    const xml = await odtFile.async("string");
    const text = extractOdtXmlText(xml);
    if (!text) throw new Error("В документе OpenDocument не найден текст");
    return { kind: "text", text, encoding: "odt", fileName };
  }

  // 4. EPUB book / guide
  const htmlEntries = paths
    .filter(p => /\.(?:xhtml|html|htm)$/i.test(p) && !/toc|nav/i.test(p))
    .sort();
  if (htmlEntries.length && (zip.file("mimetype") || paths.some(p => /\.opf$/i.test(p)))) {
    const chunks = [];
    for (const ep of htmlEntries.slice(0, 40)) {
      const html = await zip.file(ep).async("string");
      const t = extractHtmlText(html);
      if (t) chunks.push(t);
    }
    const text = chunks.join("\n").trim();
    if (text) return { kind: "text", text, encoding: "epub", fileName };
  }

  // 5. Generic ZIP archive of notes / documents (.txt, .md, .csv, .html, .xml, .json)
  const readableEntries = paths
    .filter(p => /\.(?:txt|md|markdown|csv|tsv|html|htm|xml|json|rtf|log|note)$/i.test(p))
    .sort();
  if (readableEntries.length) {
    const chunks = [];
    for (const entryPath of readableEntries.slice(0, 20)) {
      const eBytes = await zip.file(entryPath).async("uint8array");
      const eExt = entryPath.split(".").pop().toLowerCase();
      if (eExt === "rtf") chunks.push(extractRtfText(eBytes));
      else if (eExt === "html" || eExt === "htm") chunks.push(extractHtmlText(decodeTextBytes(eBytes).text));
      else if (eExt === "xml") chunks.push(extractGenericXmlText(decodeTextBytes(eBytes).text));
      else if (eExt === "csv" || eExt === "tsv") chunks.push(extractCsvText(decodeTextBytes(eBytes).text));
      else if (eExt === "json") {
        try {
          chunks.push(extractGenericJsonText(JSON.parse(decodeTextBytes(eBytes).text)));
        } catch (_) {}
      } else {
        chunks.push(decodeTextBytes(eBytes).text);
      }
    }
    const text = chunks.filter(Boolean).join("\n\n").trim();
    if (text) return { kind: "text", text, encoding: "zip", fileName };
  }

  throw new Error("Внутри архива не найден поддерживаемый текст программы");
}

/**
 * Main universal file extraction entry point.
 * Returns one of:
 *   - { kind: "json", data, fileName }   (100% compatible RONIGYM backup)
 *   - { kind: "text", text, encoding, fileName }
 *   - { kind: "media", mimeType, base64, text: "", fileName }
 */
export async function extractFileContent(file) {
  if (!file) throw new Error("Файл не выбран");
  if (typeof file.size === "number" && file.size > MAX_FILE_BYTES) {
    throw new Error("Файл слишком большой (максимум 25 МБ)");
  }

  const fileName = file.name || "file";
  const dotIdx = fileName.lastIndexOf(".");
  const ext = dotIdx >= 0 ? fileName.slice(dotIdx + 1).toLowerCase() : "";
  const mime = (file.type || "").toLowerCase();

  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  if (!bytes.length) throw new Error("Файл пуст");

  const magic = detectMagic(bytes);

  // 1. Magic-byte detected ZIP (.docx, .docm, .xlsx, .xlsm, .odt, .ods, .epub, .zip, or renamed .doc)
  if (magic === "zip" || ["docx", "docm", "xlsx", "xlsm", "odt", "ods", "odp", "epub", "zip"].includes(ext)) {
    return await extractZipDocument(buf, fileName);
  }

  // 2. Magic-byte detected PDF
  if (magic === "pdf" || ext === "pdf" || mime === "application/pdf") {
    let pdfText = "";
    try {
      pdfText = await extractPdfText(buf.slice(0));
    } catch (_) {
      pdfText = "";
    }
    if (pdfText.replace(/\s+/g, "").length >= 16) {
      return { kind: "text", text: pdfText, encoding: "pdf-text", fileName };
    }
    if (bytes.length > MAX_MEDIA_BYTES) {
      throw new Error("Скан PDF слишком большой для распознавания через ИИ (макс. 15 МБ)");
    }
    return {
      kind: "media",
      mimeType: "application/pdf",
      base64: arrayBufferToBase64(bytes),
      text: "",
      fileName
    };
  }

  // 3. Magic-byte detected RTF (including .doc files saved as RTF)
  if (magic === "rtf" || ext === "rtf" || mime === "application/rtf" || mime === "text/rtf") {
    const text = extractRtfText(bytes);
    if (!text.trim()) throw new Error("В RTF-файле не найден текст");
    return { kind: "text", text, encoding: "rtf", fileName };
  }

  // 4. Magic-byte detected OLE2 binary Office (.doc / .xls)
  if (magic === "ole2" || ext === "doc" || ext === "xls") {
    const ole = parseOle2(bytes);
    if (ole) {
      if (ole.hasStream("WordDocument")) {
        const text = extractDocOle2Text(bytes);
        return { kind: "text", text, encoding: "doc", fileName };
      }
      if (ole.hasStream("Workbook") || ole.hasStream("Book")) {
        const text = extractXlsOle2Text(bytes);
        return { kind: "text", text, encoding: "xls", fileName };
      }
      throw new Error("Этот старый бинарный файл Office не содержит текста Word/Excel");
    }
    // Some .doc/.xls exports are actually HTML, XML, or plain text in disguise!
    const { text: raw, encoding } = decodeTextBytes(bytes);
    const trimmed = raw.trim();
    if (/^\s*(?:<!doctype|<html|<meta|<body|<table)/i.test(trimmed)) {
      const htmlText = extractHtmlText(trimmed);
      if (htmlText) return { kind: "text", text: htmlText, encoding: "html", fileName };
    }
    if (/^\s*(?:<\?xml|<w:wordDocument|<Workbook)/i.test(trimmed)) {
      const xmlText = extractGenericXmlText(trimmed);
      if (xmlText) return { kind: "text", text: xmlText, encoding: "xml", fileName };
    }
    if (ext === "xls" && trimmed && !looksLikeBinary(bytes)) {
      return { kind: "text", text: extractCsvText(trimmed), encoding, fileName };
    }
    if (!looksLikeBinary(bytes) && trimmed) {
      return { kind: "text", text: trimmed, encoding, fileName };
    }
    throw new Error("Не удалось прочитать этот файл Word/Excel");
  }

  // 5. Images (magic bytes, extension, or MIME) -> Gemini vision payload
  const imageExts = ["jpg", "jpeg", "png", "webp", "gif", "bmp", "heic", "heif", "avif"];
  if (magic.startsWith("image/") || imageExts.includes(ext) || mime.startsWith("image/")) {
    if (bytes.length > MAX_MEDIA_BYTES) {
      throw new Error("Изображение слишком большое (макс. 15 МБ)");
    }
    const resolvedMime =
      magic.startsWith("image/")
        ? magic
        : mime.startsWith("image/")
          ? mime
          : ext === "png"
            ? "image/png"
            : ext === "webp"
              ? "image/webp"
              : ext === "gif"
                ? "image/gif"
                : ext === "heic" || ext === "heif"
                  ? "image/heic"
                  : "image/jpeg";
    return {
      kind: "media",
      mimeType: resolvedMime,
      base64: arrayBufferToBase64(bytes),
      text: "",
      fileName
    };
  }

  // 6. JSON (RONIGYM backup OR generic notes/Telegram/Keep/workout JSON)
  if (ext === "json" || mime === "application/json") {
    const { text } = decodeTextBytes(bytes);
    let parsed;
    try {
      parsed = JSON.parse(text.trim());
    } catch (_) {
      throw new Error("Неверный формат JSON-файла");
    }
    if (validateBackupJson(parsed).valid) {
      return { kind: "json", data: parsed, fileName };
    }
    const extracted = extractGenericJsonText(parsed);
    if (!extracted.trim()) {
      throw new Error("В JSON-файле не найден текст программы");
    }
    return { kind: "text", text: extracted, encoding: "json-text", fileName };
  }

  // 7. HTML / XHTML / MHTML
  if (["html", "htm", "xhtml", "mht", "mhtml"].includes(ext) || mime === "text/html") {
    const { text } = decodeTextBytes(bytes);
    const clean = extractHtmlText(text);
    if (!clean.trim()) throw new Error("В HTML-файле не найден текст");
    return { kind: "text", text: clean, encoding: "html", fileName };
  }

  // 8. XML / FB2 / Evernote ENEX
  if (["xml", "fb2", "enex"].includes(ext) || mime === "application/xml" || mime === "text/xml") {
    const { text } = decodeTextBytes(bytes);
    const clean = extractGenericXmlText(text);
    if (!clean.trim()) throw new Error("В XML-файле не найден текст");
    return { kind: "text", text: clean, encoding: "xml", fileName };
  }

  // 9. CSV / TSV spreadsheets
  if (["csv", "tsv"].includes(ext) || mime === "text/csv" || mime === "text/tab-separated-values") {
    const { text, encoding } = decodeTextBytes(bytes);
    const clean = extractCsvText(text);
    if (!clean.trim()) throw new Error("Файл таблицы пуст");
    return { kind: "text", text: clean, encoding, fileName };
  }

  // 10. Calendar .ics workout schedules
  if (ext === "ics" || mime === "text/calendar") {
    const { text, encoding } = decodeTextBytes(bytes);
    const clean = extractIcsText(text);
    if (!clean.trim()) throw new Error("В файле календаря не найден текст");
    return { kind: "text", text: clean, encoding, fileName };
  }

  // 11. Apple Pages / Keynote / Numbers (unsupported binary iWork format)
  if (["pages", "key", "numbers"].includes(ext)) {
    throw new Error("Формат Apple iWork не поддерживается напрямую — экспортируйте заметку в PDF, Word (.docx) или TXT");
  }

  // 12. Any plain text, notes, markdown, or unknown/extensionless text file!
  const { text, encoding } = decodeTextBytes(bytes);
  if (looksLikeBinary(bytes) && encoding !== "utf-16le" && encoding !== "utf-16be") {
    throw new Error(`Файл «${fileName}» бинарный и не содержит читаемого текста. Попробуйте сохранить его как .docx, .pdf или .txt.`);
  }

  const trimmed = text.trim();
  if (!trimmed) throw new Error("Файл пуст");

  // Auto-detect HTML / XML / RTF / JSON even if saved without extension
  if (/^\s*(?:<!doctype\s+html|<html[\s>])/i.test(trimmed)) {
    const clean = extractHtmlText(trimmed);
    if (clean) return { kind: "text", text: clean, encoding: "html", fileName };
  }
  if (/^\s*(?:<\?xml|<en-export|<FictionBook)/i.test(trimmed)) {
    const clean = extractGenericXmlText(trimmed);
    if (clean) return { kind: "text", text: clean, encoding: "xml", fileName };
  }
  if (/^\s*[\[{]/.test(trimmed) && (trimmed.endsWith("}") || trimmed.endsWith("]"))) {
    try {
      const parsed = JSON.parse(trimmed);
      if (validateBackupJson(parsed).valid) return { kind: "json", data: parsed, fileName };
      const jText = extractGenericJsonText(parsed);
      if (jText) return { kind: "text", text: jText, encoding: "json-text", fileName };
    } catch (_) {}
  }

  return { kind: "text", text: trimmed, encoding, fileName };
}
