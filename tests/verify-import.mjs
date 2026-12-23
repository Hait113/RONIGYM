/* =========================================================================
   RONIGYM 4.5 — Automated Import Verification Suite
   Tests:
     1. Messy Telegram note ("Пн грудь: жим лежа 4х8 80кг, брусья 3 по макс")
     2. Tabular .docx XML text extraction & parsing
     3. Flat exercise list without day headers
     4. Legacy .json backup validation & compatibility
     5. Windows-1251 Cyrillic auto-decoding
   ========================================================================= */

import { parseProgramLocal } from "../js/programParser.js";
import { decodeTextBytes, extractDocxXmlText, validateBackupJson } from "../js/fileExtractor.js";

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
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
    assert(bench, "Bench press not found");
    assert(bench.sets === 4 && bench.repMin === 8 && bench.repMax === 8, `Bad sets/reps: ${bench.sets}x${bench.repMin}-${bench.repMax}`);
    assert(bench.startWeight === 80, `Expected weight 80, got ${bench.startWeight}`);
    const dips = exs.find(e => /брусь/i.test(e.name));
    assert(dips, "Dips not found");
    assert(dips.sets === 3, `Expected 3 sets for dips, got ${dips.sets}`);
    assert(/отказа/i.test(dips.note), `Expected 'до отказа' note for dips, got '${dips.note}'`);
    assert(prog[0].groups[0].name === "Грудь", `Expected group Грудь, got ${prog[0].groups[0].name}`);
    return `${prog[0].title}: ${exs.map(e => `${e.name} ${e.sets}x${e.repMin}-${e.repMax} ${e.startWeight}кг`).join(", ")}`;
  });

  // Test 2: Tabular .docx XML text
  test("2. Табличный текст из .docx", () => {
    const xml = `
      <w:document><w:body>
        <w:p><w:r><w:t>ФИО: Иванов Иван</w:t></w:r></w:p>
        <w:p><w:r><w:t>День 1 - Верх А</w:t></w:r></w:p>
        <w:tbl>
          <w:tr><w:tc><w:p><w:r><w:t>Упражнение</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Подходы</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Повторения</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Вес</w:t></w:r></w:p></w:tc></w:tr>
          <w:tr><w:tc><w:p><w:r><w:t>Жим гантелей</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>4</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>8-12</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>22.5 кг</w:t></w:r></w:p></w:tc></w:tr>
          <w:tr><w:tc><w:p><w:r><w:t>Тяга верхнего блока</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>3</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>12</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>55кг</w:t></w:r></w:p></w:tc></w:tr>
        </w:tbl>
      </w:body></w:document>
    `;
    const extracted = extractDocxXmlText(xml);
    const prog = parseProgramLocal(extracted);
    assert(prog.length === 1, `Expected 1 day, got ${prog.length}`);
    const exs = prog[0].groups.flatMap(g => g.exercises);
    assert(exs.length === 2, `Expected 2 exercises (no header/ФИО), got ${exs.length}`);
    const db = exs.find(e => /гантелей/i.test(e.name));
    assert(db && db.sets === 4 && db.repMin === 8 && db.repMax === 12 && db.startWeight === 22.5, `Unexpected db press: ${JSON.stringify(db)}`);
    const lat = exs.find(e => /блока/i.test(e.name));
    assert(lat && lat.sets === 3 && lat.repMin === 12 && lat.startWeight === 55, `Unexpected lat pulldown: ${JSON.stringify(lat)}`);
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
    const groups = prog[0].groups.map(g => g.name);
    assert(groups.includes("Ноги"), `Expected group Ноги in ${groups}`);
    assert(groups.includes("Пресс"), `Expected group Пресс in ${groups}`);
    const exs = prog[0].groups.flatMap(g => g.exercises);
    assert(exs.length === 4, `Expected 4 exercises, got ${exs.length}`);
    const squat = exs.find(e => /присед/i.test(e.name));
    assert(squat.note.includes("глубокие"), `Expected note 'глубокие', got '${squat.note}'`);
    const crunch = exs.find(e => /скручиван/i.test(e.name));
    assert(crunch.sets === 3 && crunch.repMin === 10 && crunch.repMax === 10, `Default sets/reps failed: ${crunch.sets}x${crunch.repMin}`);
    return `${groups.join(" + ")} (${exs.length} упр.)`;
  });

  // Test 4: Legacy JSON backup validation
  test("4. Старый JSON-бэкап", () => {
    const legacyBackup = {
      program: [
        {
          id: 1,
          short: "День 1",
          title: "Грудь",
          sub: "",
          groups: [
            {
              name: "Грудь",
              color: "#fb923c",
              exercises: [
                { id: "ex_1", name: "Жим лежа", sets: 4, repMin: 8, repMax: 10, startWeight: 70, step: 2.5, goalDefault: 80, note: "" }
              ]
            }
          ]
        }
      ],
      sessions: [{ id: 1, date: "2026-12-01" }],
      meta: { unit: "kg" }
    };
    const ok = validateBackupJson(legacyBackup);
    assert(ok.valid, ok.error);
    const bad = validateBackupJson([1, 2, 3]);
    assert(!bad.valid, "Array should be rejected");
    return `Валиден: ${legacyBackup.program.length} день, ${legacyBackup.sessions.length} сессия`;
  });

  // Test 5: Windows-1251 auto-detection
  test("5. Авто-декодирование Windows-1251", () => {
    // "Жим" in windows-1251: 0xC6 0xE8 0xEC
    const cp1251Bytes = new Uint8Array([0xc6, 0xe8, 0xec]);
    const decoded = decodeTextBytes(cp1251Bytes);
    assert(decoded.encoding === "windows-1251", `Expected windows-1251, got ${decoded.encoding}`);
    assert(decoded.text === "Жим", `Expected 'Жим', got '${decoded.text}'`);
    return `${decoded.encoding} -> "${decoded.text}"`;
  });

  return results;
}

// Auto-run when executed via Node CLI
if (typeof process !== "undefined" && process.versions?.node) {
  const results = runAllImportTests();
  let failed = 0;
  for (const r of results) {
    console.log(`${r.ok ? "PASS" : "FAIL"} | ${r.name} — ${r.detail}`);
    if (!r.ok) failed++;
  }
  console.log(`\nTotal: ${results.length - failed}/${results.length} passed`);
  if (failed > 0) process.exit(1);
}
