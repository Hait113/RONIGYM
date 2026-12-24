/* =========================================================================
   RONIGYM 4.6 — Automated Universal Import Verification Suite
   Tests:
     1. Messy Telegram note (inline)
     2. Tabular .docx XML text extraction (ignoring <w:del>)
     3. Flat exercise list without day headers
     4. Legacy .json backup validation & compatibility
     5. Windows-1251 Cyrillic auto-decoding
     6. UTF-16LE with BOM auto-decoding
     7. RTF with \ansicpg1251, \uN Unicode, and table cells
     8. HTML table & entities extraction
     9. Russian Excel semicolon CSV extraction (with quotes & numeric weight + note)
    10. OpenDocument (.odt) XML table extraction
    11. Evernote (.enex) & generic XML extraction
    12. Generic JSON notes (Google Keep & Telegram export & flat array)
    13. Binary Word 97-2003 (.doc) OLE2 CLX piece table extraction (CP1251 + UTF-16LE)
    14. Binary Excel 97-2003 (.xls) OLE2 BIFF8 SST + LABELSST + NUMBER + RK extraction
    15. Parser enhancements: weight in parens, 3x12x80кг, time-based 3х60 сек, emojis, EN headers
   ========================================================================= */

import { parseProgramLocal } from "../js/programParser.js";
import {
  decodeTextBytes,
  extractDocxXmlText,
  extractOdtXmlText,
  extractRtfText,
  extractHtmlText,
  extractGenericXmlText,
  extractCsvText,
  extractGenericJsonText,
  extractDocOle2Text,
  extractXlsOle2Text,
  validateBackupJson
} from "../js/fileExtractor.js";

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
}

/**
 * Helper to construct a minimal valid OLE2 Compound File with named streams (sector size 512).
 */
function buildSyntheticOle2(streams) {
  const sectorSize = 512;
  const allSectors = [];
  const dirEntries = [];

  // Root entry (slot 0)
  dirEntries.push({ name: "Root Entry", type: 5, startSec: 0xfffffffe, size: 0 });

  for (const s of streams) {
    const startSec = allSectors.length;
    const count = Math.max(1, Math.ceil(s.data.length / sectorSize));
    for (let i = 0; i < count; i++) {
      const sec = new Uint8Array(sectorSize);
      const slice = s.data.subarray(i * sectorSize, (i + 1) * sectorSize);
      sec.set(slice, 0);
      allSectors.push(sec);
    }
    dirEntries.push({ name: s.name, type: 2, startSec, size: s.data.length });
  }

  // Directory sector
  const dirStart = allSectors.length;
  const dirSec = new Uint8Array(sectorSize);
  const dv = new DataView(dirSec.buffer);
  dirEntries.forEach((e, idx) => {
    const off = idx * 128;
    for (let k = 0; k < e.name.length; k++) {
      dv.setUint16(off + k * 2, e.name.charCodeAt(k), true);
    }
    dv.setUint16(off + 64, (e.name.length + 1) * 2, true);
    dirSec[off + 66] = e.type;
    dv.setUint32(off + 116, e.startSec, true);
    dv.setUint32(off + 120, e.size, true);
  });
  allSectors.push(dirSec);

  // FAT sector
  const fatStart = allSectors.length;
  const fatSec = new Uint8Array(sectorSize);
  fatSec.fill(0xff); // FREE
  const fv = new DataView(fatSec.buffer);
  for (const s of streams) {
    const entry = dirEntries.find(d => d.name === s.name);
    const count = Math.max(1, Math.ceil(s.data.length / sectorSize));
    for (let i = 0; i < count; i++) {
      fv.setUint32((entry.startSec + i) * 4, i === count - 1 ? 0xfffffffe : entry.startSec + i + 1, true);
    }
  }
  fv.setUint32(dirStart * 4, 0xfffffffe, true);
  fv.setUint32(fatStart * 4, 0xfffffffd, true); // FATSECT
  allSectors.push(fatSec);

  // Header
  const total = new Uint8Array(512 + allSectors.length * sectorSize);
  total.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1], 0);
  const hv = new DataView(total.buffer);
  hv.setUint16(30, 9, true);   // sectorShift = 512
  hv.setUint16(32, 6, true);   // miniSectorShift = 64
  hv.setUint32(44, 1, true);   // numFatSectors
  hv.setUint32(48, dirStart, true);
  hv.setUint32(56, 0x1000, true); // miniCutoff
  hv.setUint32(60, 0xfffffffe, true); // firstMiniFatSector
  hv.setUint32(64, 0, true);
  hv.setUint32(68, 0xfffffffe, true); // firstDifatSector
  hv.setUint32(72, 0, true);
  for (let i = 0; i < 109; i++) hv.setUint32(76 + i * 4, 0xffffffff, true);
  hv.setUint32(76, fatStart, true);

  allSectors.forEach((sec, idx) => total.set(sec, 512 + idx * sectorSize));
  return total;
}

export function runAllImportTests() {
  const results = [];

  function test(name, fn) {
    try {
      const detail = fn();
      results.push({ name, ok: true, detail: detail || "OK" });
    } catch (err) {
      results.push({ name, ok: false, detail: err.message });
    }
  }

  // Test 1: Messy Telegram note
  test("1. Telegram заметка (inline)", () => {
    const input = "Пн грудь: жим лежа 4х8 80кг, брусья 3 по макс";
    const prog = parseProgramLocal(input);
    assert(prog.length === 1, `Expected 1 day, got ${prog.length}`);
    const exs = prog[0].groups.flatMap(g => g.exercises);
    assert(exs.length === 2, `Expected 2 exercises, got ${exs.length}`);
    const bench = exs.find(e => /жим/i.test(e.name));
    assert(bench && bench.sets === 4 && bench.repMin === 8 && bench.repMax === 8 && bench.startWeight === 80, "Bench press mismatch");
    const dips = exs.find(e => /брусь/i.test(e.name));
    assert(dips && dips.sets === 3 && /отказа/i.test(dips.note), "Dips mismatch");
    assert(prog[0].groups[0].name === "Грудь", `Expected group Грудь, got ${prog[0].groups[0].name}`);
    return `${prog[0].title}: ${exs.map(e => `${e.name} ${e.sets}x${e.repMin}-${e.repMax} ${e.startWeight}кг`).join(", ")}`;
  });

  // Test 2: Tabular .docx XML text (including ignored <w:del>)
  test("2. Табличный текст из .docx (без <w:del>)", () => {
    const xml = `
      <w:document><w:body>
        <w:p><w:r><w:t>ФИО: Иванов Иван</w:t></w:r></w:p>
        <w:p><w:r><w:t>День 1 - Верх А</w:t></w:r><w:del><w:r><w:delText>Старое</w:delText></w:r></w:del></w:p>
        <w:tbl>
          <w:tr><w:tc><w:p><w:r><w:t>Упражнение</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Подходы</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Повторения</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Вес</w:t></w:r></w:p></w:tc></w:tr>
          <w:tr><w:tc><w:p><w:r><w:t>Жим гантелей</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>4</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>8-12</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>22.5 кг</w:t></w:r></w:p></w:tc></w:tr>
          <w:tr><w:tc><w:p><w:r><w:t>Тяга верхнего блока</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>3</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>12</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>55кг</w:t></w:r></w:p></w:tc></w:tr>
        </w:tbl>
      </w:body></w:document>
    `;
    const extracted = extractDocxXmlText(xml);
    assert(!extracted.includes("Старое"), "Deleted text <w:del> should be ignored");
    const prog = parseProgramLocal(extracted);
    assert(prog.length === 1, `Expected 1 day, got ${prog.length}`);
    const exs = prog[0].groups.flatMap(g => g.exercises);
    assert(exs.length === 2, `Expected 2 exercises, got ${exs.length}`);
    return `${prog[0].title}: ${exs.map(e => `${e.name} (${e.sets}x${e.repMin}-${e.repMax}, ${e.startWeight}кг)`).join("; ")}`;
  });

  // Test 3: Flat list without day headers
  test("3. Список упражнений без дней", () => {
    const input = [
      "Приседания со штангой 4*10 70 кг (глубокие)",
      "Жим ногами 3 подхода по 12 120кг",
      "Скручивания на пресс",
      "Планка до отказа"
    ].join("\n");
    const prog = parseProgramLocal(input);
    assert(prog.length === 1, `Expected 1 default day, got ${prog.length}`);
    const exs = prog[0].groups.flatMap(g => g.exercises);
    assert(exs.length === 4, `Expected 4 exercises, got ${exs.length}`);
    return `${prog[0].groups.map(g => g.name).join(" + ")} (${exs.length} упр.)`;
  });

  // Test 4: Legacy JSON backup validation
  test("4. Старый JSON-бэкап", () => {
    const legacyBackup = {
      program: [{ id: 1, short: "День 1", title: "Грудь", groups: [{ name: "Грудь", exercises: [{ id: "e1", name: "Жим", sets: 4, repMin: 8, repMax: 10, startWeight: 70 }] }] }],
      sessions: [{ id: 1, date: "2026-12-01" }]
    };
    assert(validateBackupJson(legacyBackup).valid, "Valid backup rejected");
    assert(!validateBackupJson([1, 2, 3]).valid, "Array should be rejected");
    return "Валиден: 1 день, 1 сессия";
  });

  // Test 5: Windows-1251 auto-detection
  test("5. Авто-декодирование Windows-1251", () => {
    const decoded = decodeTextBytes(new Uint8Array([0xc6, 0xe8, 0xec]));
    assert(decoded.encoding === "windows-1251" && decoded.text === "Жим", `Got ${decoded.encoding} -> ${decoded.text}`);
    return `${decoded.encoding} -> "${decoded.text}"`;
  });

  // Test 6: UTF-16LE with BOM
  test("6. Авто-декодирование UTF-16LE BOM", () => {
    // BOM FF FE + "Жим" (0416 0438 043C)
    const buf = new Uint8Array([0xff, 0xfe, 0x16, 0x04, 0x38, 0x04, 0x3c, 0x04]);
    const decoded = decodeTextBytes(buf);
    assert(decoded.encoding === "utf-16le" && decoded.text === "Жим", `Got ${decoded.encoding} -> ${decoded.text}`);
    return `${decoded.encoding} -> "${decoded.text}"`;
  });

  // Test 7: RTF with \ansicpg1251, \uN Unicode, and skipped fonttbl
  test("7. RTF (.rtf) с кириллицей и таблицей", () => {
    const rtf = `{\\rtf1\\ansi\\ansicpg1251{\\fonttbl{\\f0 Arial;}}\\uc1
\\u1044?\\u1077?\\u1085?\\u1100? 1\\par
\\'c6\\'e8\\'ec \\'eb\\'e5\\'e6\\'e0\\cell 4\\cell 8-10\\cell 80 \\'ea\\'e3\\row
}`;
    const text = extractRtfText(rtf);
    assert(!text.includes("Arial"), "fonttbl should be skipped");
    const prog = parseProgramLocal(text);
    assert(prog.length === 1, `Expected 1 day, got ${prog.length} from:\n${text}`);
    const ex = prog[0].groups[0].exercises[0];
    assert(ex && /жим/i.test(ex.name) && ex.sets === 4 && ex.repMin === 8 && ex.repMax === 10 && ex.startWeight === 80, `Bad RTF parse: ${JSON.stringify(ex)}`);
    return `${prog[0].title}: ${ex.name} ${ex.sets}x${ex.repMin}-${ex.repMax} ${ex.startWeight}кг`;
  });

  // Test 8: HTML table & entities
  test("8. HTML таблица и сущности", () => {
    const html = `<html><head><title>Plan</title><style>body{color:red}</style></head><body>
      <h2>День 1&nbsp;&mdash; Спина</h2>
      <table><tr><th>Упражнение</th><th>Подходы</th><th>Повторения</th><th>Вес</th></tr>
      <tr><td>Подтягивания</td><td>4</td><td>10</td><td>свой вес</td></tr>
      <tr><td>Тяга штанги в наклоне</td><td>3</td><td>8&ndash;12</td><td>70 кг</td></tr></table>
      <script>alert(1)</script></body></html>`;
    const text = extractHtmlText(html);
    assert(!text.includes("alert") && !text.includes("color:red"), "Script/style should be stripped");
    const prog = parseProgramLocal(text);
    assert(prog.length === 1 && prog[0].groups.flatMap(g => g.exercises).length === 2, `Bad HTML parse: ${text}`);
    return `${prog[0].title}: 2 упр.`;
  });

  // Test 9: Semicolon CSV with quotes and numeric weight + note column
  test("9. CSV (;) с кавычками и числовым весом", () => {
    const csv = `Упражнение;Подходы;Повторения;Вес;Заметка\n"Жим лежа";4;8-10;85;"пауза 2 сек"\nПрисед;3;12;90;`;
    const text = extractCsvText(csv);
    const prog = parseProgramLocal(text);
    const exs = prog[0].groups.flatMap(g => g.exercises);
    assert(exs.length === 2, `Expected 2 exercises, got ${exs.length}`);
    const bench = exs.find(e => /жим/i.test(e.name));
    assert(bench && bench.startWeight === 85 && bench.note.includes("пауза 2 сек"), `Bad bench: ${JSON.stringify(bench)}`);
    return `${bench.name} ${bench.sets}x${bench.repMin}-${bench.repMax} ${bench.startWeight}кг (${bench.note})`;
  });

  // Test 10: OpenDocument (.odt) XML table
  test("10. OpenDocument (.odt) таблица", () => {
    const odt = `<office:document-content><office:body><office:text>
      <text:h>Среда — Ноги</text:h>
      <table:table><table:table-row>
        <table:table-cell><text:p>Приседания</text:p></table:table-cell>
        <table:table-cell><text:p>4</text:p></table:table-cell>
        <table:table-cell><text:p>8-10</text:p></table:table-cell>
        <table:table-cell><text:p>100 кг</text:p></table:table-cell>
      </table:table-row></table:table>
    </office:text></office:body></office:document-content>`;
    const prog = parseProgramLocal(extractOdtXmlText(odt));
    const ex = prog[0].groups[0].exercises[0];
    assert(ex && ex.startWeight === 100 && ex.sets === 4, `Bad ODT parse: ${JSON.stringify(ex)}`);
    return `${prog[0].title}: ${ex.name} ${ex.sets}x${ex.repMin}-${ex.repMax} ${ex.startWeight}кг`;
  });

  // Test 11: Evernote .enex XML
  test("11. Evernote (.enex) заметка", () => {
    const enex = `<en-export><note><title>Пятница руки</title><content><![CDATA[<div>Подъем на бицепс 4x10 14кг</div><div>Французский жим 3x12 30кг</div>]]></content></note></en-export>`;
    const text = extractGenericXmlText(enex);
    const prog = parseProgramLocal(text);
    const exs = prog[0].groups.flatMap(g => g.exercises);
    assert(exs.length === 2, `Expected 2 exercises, got ${exs.length}`);
    return `${prog[0].title}: ${exs.map(e => e.name).join(", ")}`;
  });

  // Test 12: Generic JSON notes (Google Keep + Telegram + flat workout array)
  test("12. Generic JSON (Google Keep / Telegram / массив)", () => {
    const keepText = extractGenericJsonText({ title: "День 1", textContent: "Жим лежа 4x8 80кг\nБрусья 3x12 свой вес" });
    assert(parseProgramLocal(keepText)[0].groups.flatMap(g => g.exercises).length === 2, "Keep JSON failed");

    const tgText = extractGenericJsonText({ messages: [{ text: ["Пн грудь:\n", { text: "Жим гантелей 4х10 24кг" }] }] });
    assert(parseProgramLocal(tgText)[0].groups.flatMap(g => g.exercises).length === 1, "Telegram JSON failed");

    const arrText = extractGenericJsonText([{ name: "Присед", sets: 4, reps: "8-10", weight: 90, note: "в пол" }]);
    const arrEx = parseProgramLocal(arrText)[0].groups[0].exercises[0];
    assert(arrEx && arrEx.startWeight === 90 && arrEx.note.includes("в пол"), "Array JSON failed");
    return "Keep + Telegram + Array JSON OK";
  });

  // Test 13: Binary OLE2 Word 97-2003 (.doc) with CLX piece table (UTF-16LE)
  test("13. Бинарный Word 97-2003 (.doc) OLE2", () => {
    const docText = "День 1\rЖим лежа\x074\x078-10\x0775 кг\x07\x07";
    const textBytes = new Uint8Array(docText.length * 2);
    for (let i = 0; i < docText.length; i++) {
      const c = docText.charCodeAt(i);
      textBytes[i * 2] = c & 0xff;
      textBytes[i * 2 + 1] = c >> 8;
    }

    const wordDoc = new Uint8Array(0x200 + textBytes.length);
    wordDoc.set(textBytes, 0x200);
    const wdv = new DataView(wordDoc.buffer);
    wdv.setUint16(0x000a, 0x0200, true); // fWhichTblStm = 1Table
    wdv.setUint32(0x01a2, 0, true);      // fcClx = 0
    wdv.setUint32(0x01a6, 21, true);     // lcbClx = 1 + 4 + (4*2 + 8*1) = 21

    const table = new Uint8Array(21);
    const tv = new DataView(table.buffer);
    table[0] = 0x02;                     // Pcdt
    tv.setUint32(1, 16, true);           // lcb PlcPcd
    tv.setUint32(5, 0, true);            // cp0
    tv.setUint32(9, docText.length, true); // cp1
    tv.setUint32(13 + 2, 0x200, true);   // fc (UTF-16LE, uncompressed)

    const oleBuf = buildSyntheticOle2([
      { name: "WordDocument", data: wordDoc },
      { name: "1Table", data: table }
    ]);
    const extracted = extractDocOle2Text(oleBuf);
    const prog = parseProgramLocal(extracted);
    const ex = prog[0]?.groups?.[0]?.exercises?.[0];
    assert(ex && /жим/i.test(ex.name) && ex.sets === 4 && ex.startWeight === 75, `Bad .doc parse: ${extracted}`);
    return `${prog[0].title}: ${ex.name} ${ex.sets}x${ex.repMin}-${ex.repMax} ${ex.startWeight}кг`;
  });

  // Test 14: Binary OLE2 Excel 97-2003 (.xls) BIFF8
  test("14. Бинарный Excel 97-2003 (.xls) BIFF8", () => {
    const recList = [];
    const pushRec = (id, payload) => {
      const b = new Uint8Array(4 + payload.length);
      const v = new DataView(b.buffer);
      v.setUint16(0, id, true);
      v.setUint16(2, payload.length, true);
      b.set(payload, 4);
      recList.push(b);
    };
    const encStr = s => {
      const out = new Uint8Array(3 + s.length * 2);
      const v = new DataView(out.buffer);
      v.setUint16(0, s.length, true);
      out[2] = 0x01; // UTF-16LE
      for (let i = 0; i < s.length; i++) v.setUint16(3 + i * 2, s.charCodeAt(i), true);
      return out;
    };

    // SST with 2 strings: "Жим лежа", "8-10"
    const s0 = encStr("Жим лежа");
    const s1 = encStr("8-10");
    const sst = new Uint8Array(8 + s0.length + s1.length);
    const sv = new DataView(sst.buffer);
    sv.setUint32(0, 2, true);
    sv.setUint32(4, 2, true);
    sst.set(s0, 8);
    sst.set(s1, 8 + s0.length);
    pushRec(0x00fc, sst);

    // Sheet BOF
    pushRec(0x0809, new Uint8Array(16));

    // Row 0, Col 0: LABELSST(0) = "Жим лежа"
    const c0 = new Uint8Array(10);
    new DataView(c0.buffer).setUint32(6, 0, true);
    pushRec(0x00fd, c0);

    // Row 0, Col 1: RK integer 4 (sets)
    const c1 = new Uint8Array(10);
    const c1v = new DataView(c1.buffer);
    c1v.setUint16(2, 1, true);
    c1v.setUint32(6, (4 << 2) | 0x02, true);
    pushRec(0x027e, c1);

    // Row 0, Col 2: LABELSST(1) = "8-10"
    const c2 = new Uint8Array(10);
    const c2v = new DataView(c2.buffer);
    c2v.setUint16(2, 2, true);
    c2v.setUint32(6, 1, true);
    pushRec(0x00fd, c2);

    // Row 0, Col 3: NUMBER 82.5 (weight)
    const c3 = new Uint8Array(14);
    const c3v = new DataView(c3.buffer);
    c3v.setUint16(2, 3, true);
    c3v.setFloat64(6, 82.5, true);
    pushRec(0x0203, c3);

    const totalLen = recList.reduce((a, b) => a + b.length, 0);
    const wb = new Uint8Array(totalLen);
    let pos = 0;
    for (const r of recList) { wb.set(r, pos); pos += r.length; }

    const oleBuf = buildSyntheticOle2([{ name: "Workbook", data: wb }]);
    const extracted = extractXlsOle2Text(oleBuf);
    const prog = parseProgramLocal(extracted);
    const ex = prog[0]?.groups?.[0]?.exercises?.[0];
    assert(ex && ex.sets === 4 && ex.repMin === 8 && ex.repMax === 10 && ex.startWeight === 82.5, `Bad .xls parse: ${extracted}`);
    return `${ex.name} ${ex.sets}x${ex.repMin}-${ex.repMax} ${ex.startWeight}кг`;
  });

  // Test 15: Parser enhancements (weight in parens, 3x12x80, time-based, emoji, EN headers)
  test("15. Улучшения парсера (вес в скобках, 3x12x80, сек, emoji, EN)", () => {
    const input = [
      "**Monday**",
      "💪 Жим лежа 4x10 (60 кг)",
      "🔥 Тяга блока 3x12x55кг",
      "✅ Планка 3х60 сек"
    ].join("\n");
    const prog = parseProgramLocal(input);
    assert(prog.length === 1 && prog[0].short === "Mon", `Unexpected day: ${JSON.stringify(prog[0]?.short)}`);
    const exs = prog[0].groups.flatMap(g => g.exercises);
    assert(exs.length === 3, `Expected 3 exercises, got ${exs.length}`);
    const bench = exs.find(e => /жим/i.test(e.name));
    assert(bench && bench.startWeight === 60 && bench.note === "", `Weight in parens bug: ${JSON.stringify(bench)}`);
    const row = exs.find(e => /тяга/i.test(e.name));
    assert(row && row.sets === 3 && row.repMin === 12 && row.startWeight === 55, `Triple notation bug: ${JSON.stringify(row)}`);
    const plank = exs.find(e => /планк/i.test(e.name));
    assert(plank && plank.sets === 3 && plank.repMin === 60 && plank.note.includes("сек"), `Time notation bug: ${JSON.stringify(plank)}`);
    return `${prog[0].short}: 3 упр. (60кг, 3x12x55, 3х60с)`;
  });

  return results;
}

// Auto-run when executed via Node or Deno CLI
if ((typeof process !== "undefined" && process.versions?.node) || typeof Deno !== "undefined") {
  const results = runAllImportTests();
  let failed = 0;
  for (const r of results) {
    console.log(`${r.ok ? "PASS" : "FAIL"} | ${r.name} — ${r.detail}`);
    if (!r.ok) failed++;
  }
  console.log(`\nTotal: ${results.length - failed}/${results.length} passed`);
  if (failed > 0) {
    if (typeof process !== "undefined") process.exit(1);
    else Deno.exit(1);
  }
}
