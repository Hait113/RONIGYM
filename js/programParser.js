/* =========================================================================
   RONIGYM 4.5 — Hybrid Workout Program Parser
   Level 1: Smart offline Russian parser (default, zero API keys / internet).
   Level 2: Optional Gemini 2.5 Flash structured JSON parser with fallback.
   ========================================================================= */

import { GROUP_COLORS, roundW, uid } from "./defaults.js";

const GROUP_COLOR_MAP = {
  "Грудь": GROUP_COLORS[0],
  "Спина": GROUP_COLORS[1],
  "Ноги": GROUP_COLORS[2],
  "Плечи": GROUP_COLORS[3],
  "Бицепс": GROUP_COLORS[4],
  "Трицепс": GROUP_COLORS[5],
  "Пресс": GROUP_COLORS[6],
  "Хват": GROUP_COLORS[7],
  "Кардио": GROUP_COLORS[3],
  "Общее": GROUP_COLORS[7]
};

const MUSCLE_DICT = [
  {
    group: "Грудь",
    keywords: [
      "жим лежа", "жим лёжа", "жим штанги", "жим гантелей", "жим на наклонной", "жим в наклоне",
      "разводк", "сведение рук", "бабочк", "пек-дек", "пекдек", "кроссовер", "отжиман",
      "брусь", "груд", "хаммер на грудь", "пуловер", "chest", "bench press", "fly"
    ]
  },
  {
    group: "Спина",
    keywords: [
      "подтягиван", "тяга верхнего блока", "тяга нижнего блока", "тяга горизонтального",
      "тяга блока", "тяга штанги в наклоне", "тяга гантели", "тяга т-грифа", "т-гриф",
      "тяга в наклоне", "становая", "гиперэкстенз", "шраги", "широчайш", "спин",
      "гребля", "тяга к поясу", "тяга сидя", "пулловер на блоке", "row", "lat pulldown", "pullup"
    ]
  },
  {
    group: "Ноги",
    keywords: [
      "присед", "жим ногами", "выпад", "разгибание ног", "сгибание ног", "икры", "голень",
      "носок", "носки", "румынск", "мертвая тяга", "мёртвая тяга", "болгарск", "ягодичн",
      "мостик", "сведение ног", "отведение ног", "квадрицепс", "бицепс бедра", "гакк", "ног",
      "squat", "lunge", "leg press", "deadlift", "calf"
    ]
  },
  {
    group: "Плечи",
    keywords: [
      "жим стоя", "армейск", "жим сидя", "жим арнольда", "махи", "подъем гантелей в сторон",
      "подъём гантелей в сторон", "отведение рук", "передняя дельта", "средняя дельта",
      "задняя дельта", "дельта", "плеч", "протяжка", "тяга к подбородку", "тяга к лицу",
      "face pull", "обратные разводки", "shoulder", "overhead press", "lateral raise"
    ]
  },
  {
    group: "Бицепс",
    keywords: [
      "бицепс", "подъем на бицепс", "подъём на бицепс", "молотк", "концентрированн",
      "скотта", "паучьи", "сгибание рук", "ez-гриф", "curl", "bicep"
    ]
  },
  {
    group: "Трицепс",
    keywords: [
      "трицепс", "французск", "разгибание рук", "разгибание на блоке", "кикбэк",
      "узким хватом", "обратные отжимания", "брусья на трицепс", "tricep", "pushdown"
    ]
  },
  {
    group: "Пресс",
    keywords: [
      "пресс", "скручиван", "планк", "подъем ног", "подъём ног", "велосипед", "вакуум",
      "молитв", "ролик для пресса", "колесо", "кор", "косые", "абс", "crunch", "plank", "abs"
    ]
  },
  {
    group: "Хват",
    keywords: [
      "хват", "предплеч", "эспандер", "вис на турнике", "прогулка фермера", "кист",
      "grip", "farmer"
    ]
  },
  {
    group: "Кардио",
    keywords: [
      "бег", "дорожк", "эллипс", "велотренажер", "велосипед кардио", "скакалк", "кардио",
      "ходьб", "берпи", "бёрпи", "степпер", "гребной тренажер", "cardio", "hiit", "running"
    ]
  }
];

// Note: JS \b only works for ASCII word chars, so we use explicit Unicode-safe boundaries for Cyrillic.
const BOUNDARY_AFTER = "(?=\\s|$|[,;:.!?)\\]—–\\-•])";

const WEEKDAY_RE = new RegExp(`^(?:понедельник|вторник|среда|четверг|пятница|суббота|воскресенье|пн|вт|ср|чт|пт|сб|вс)${BOUNDARY_AFTER}`, "i");

const DAY_HEADER_RE = new RegExp(
  `^(?:#{1,3}\\s*)?(?:день\\s*\\d+|тренировка\\s*[а-яёa-z0-9]+|верх\\s*[а-яёa-z0-9]?|низ\\s*(?:\\+\\s*[а-яёa-z0-9]+|[а-яёa-z0-9]?)|фулл?\\s*бади|full\\s*body|push|pull|legs|тяни|толкай|руки|спина|грудь|ноги|плечи|понедельник|вторник|среда|четверг|пятница|суббота|воскресенье|пн|вт|ср|чт|пт|сб|вс)${BOUNDARY_AFTER}`,
  "i"
);

const NOISE_LINE_RE = new RegExp(
  `^(?:фио|имя|клиент|спортсмен|тренер|дата|программа(?:\\s+тренировок)?|план(?:\\s+тренировок)?|комментарий|цель|примечание|неделя|подходы?\\s*[|;,\\t]\\s*повторен|упражнение\\s*[|;,\\t])${BOUNDARY_AFTER}`,
  "i"
);

/**
 * Detect muscle group name from exercise name (and optional day hint).
 */
export function detectMuscleGroup(name, fallbackGroup = "") {
  const lower = String(name || "").toLowerCase();
  for (const entry of MUSCLE_DICT) {
    if (entry.keywords.some(kw => lower.includes(kw))) {
      return entry.group;
    }
  }
  if (fallbackGroup) {
    for (const entry of MUSCLE_DICT) {
      if (fallbackGroup.toLowerCase().includes(entry.group.toLowerCase())) {
        return entry.group;
      }
    }
  }
  return "Общее";
}

function colorForGroup(groupName) {
  return GROUP_COLOR_MAP[groupName] || GROUP_COLORS[Math.abs(groupName.length) % GROUP_COLORS.length];
}

function formatDayShort(title, idx) {
  const clean = String(title || "").replace(/^[#\s]+/, "").trim();
  const wd = clean.match(WEEKDAY_RE);
  if (wd) {
    const map = {
      "понедельник": "Пн", "вторник": "Вт", "среда": "Ср", "четверг": "Чт",
      "пятница": "Пт", "суббота": "Сб", "воскресенье": "Вс"
    };
    const low = wd[0].toLowerCase();
    return map[low] || (wd[0].charAt(0).toUpperCase() + wd[0].slice(1, 2).toLowerCase());
  }
  const dNum = clean.match(/день\s*(\d+)/i);
  if (dNum) return `День ${dNum[1]}`;
  const tr = clean.match(/тренировка\s*([а-яa-z0-9]+)/i);
  if (tr) return `Трен. ${tr[1].toUpperCase()}`;
  if (clean.length <= 12) return clean;
  return clean.slice(0, 11).trim() || `День ${idx + 1}`;
}

/**
 * Parse sets, repMin, repMax, startWeight, note, and clean exercise name
 * from a single exercise string or table row.
 */
function parseExerciseLine(rawLine, fallbackGroup = "") {
  let line = String(rawLine || "")
    .replace(/^[\-\*•▪◦—–\d]+\.?\)\s+/, "")
    .replace(/^[\-\*•▪◦]\s+/, "")
    .replace(/^\d+\.\s+/, "")
    .trim();

  if (!line || line.length < 2) return null;
  if (NOISE_LINE_RE.test(line)) return null;

  // Check if line is a table row separated by | or \t or ;
  if (line.includes("|") || line.includes("\t")) {
    const sep = line.includes("|") ? "|" : "\t";
    const cols = line.split(sep).map(c => c.trim()).filter(Boolean);
    if (cols.length >= 2) {
      // Skip pure header rows like "Упражнение | Подходы | Повторы | Вес"
      const joined = cols.join(" ").toLowerCase();
      if (/упражнен/.test(joined) && /(подход|повтор|вес)/.test(joined)) {
        return null;
      }
      // If first column is just a row number "1", drop it
      if (/^\d+$/.test(cols[0]) && cols.length >= 3) cols.shift();
      // If columns look like: Name | 4 | 8-12 | 80 кг | note
      if (cols.length >= 3 && /^\d{1,2}$/.test(cols[1]) && /^\d{1,3}(?:\s*[-–—]\s*\d{1,3})?$/.test(cols[2])) {
        const restCols = cols.slice(3).join(" ");
        line = `${cols[0]} ${cols[1]}x${cols[2]} ${restCols}`.trim();
      } else {
        line = cols.join(" ");
      }
    }
  }

  // Extract notes inside parentheses
  const notes = [];
  line = line.replace(/\(([^)]+)\)/g, (_, inner) => {
    const t = inner.trim();
    if (t) notes.push(t);
    return " ";
  });

  // Extract weight: "80кг", "80 кг", "22.5kg", "22,5 кг", "свой вес", "б/в"
  let startWeight = 0;
  let isBodyweight = false;

  if (/(?:свой\s*вес|собственн\w*\s*вес|без\s*веса|б\s*\/\s*в|(^|\s)bw(\s|$))/i.test(line)) {
    isBodyweight = true;
    startWeight = 0;
    line = line.replace(/(?:свой\s*вес|собственн\w*\s*вес|без\s*веса|б\s*\/\s*в|(?:\s|^)bw(?=\s|$|[,;]))/gi, " ");
  } else {
    const weightMatch = line.match(/(\d+(?:[.,]\d+)?)\s*(?:кг|kg|lb|lbs|фунт[а-яё]*)(?=\s|$|[,;.)\]])/i);
    if (weightMatch) {
      startWeight = roundW(parseFloat(weightMatch[1].replace(",", ".")));
      line = line.replace(weightMatch[0], " ");
    }
  }

  // Extract sets & reps
  let sets = 3;
  let repMin = 10;
  let repMax = 10;
  let matchedSets = false;

  // Format: "4 подхода по 8-12" / "4 подх. по 10 раз"
  const mWords = line.match(/(\d{1,2})\s*(?:подход\w*|подх\.?|сет\w*)\s*(?:по|x|х|×|\*)?\s*(\d{1,3}(?:\s*[-–—]\s*\d{1,3})?|макс\w*|max|до\s*отказа)/i);
  if (mWords) {
    sets = Math.max(1, parseInt(mWords[1], 10));
    const repToken = mWords[2].toLowerCase();
    if (/макс|max|отказ/.test(repToken)) {
      repMin = 10;
      repMax = 15;
      notes.push("до отказа");
    } else {
      const range = repToken.split(/[-–—]/).map(s => parseInt(s.trim(), 10));
      repMin = Math.max(1, range[0] || 10);
      repMax = Math.max(repMin, range[1] || repMin);
    }
    line = line.replace(mWords[0], " ");
    matchedSets = true;
  }

  // Format: "4х10", "4x8-12", "3*15", "4×8–12"
  if (!matchedSets) {
    const mCross = line.match(/(?:^|\s)(\d{1,2})\s*[xх×*]\s*(\d{1,3})(?:\s*[-–—]\s*(\d{1,3}))?(?=\s|$|[,;])/i);
    if (mCross) {
      sets = Math.max(1, parseInt(mCross[1], 10));
      repMin = Math.max(1, parseInt(mCross[2], 10));
      repMax = mCross[3] ? Math.max(repMin, parseInt(mCross[3], 10)) : repMin;
      line = line.replace(mCross[0], " ");
      matchedSets = true;
    }
  }

  // Format: "3 по макс" / "3х макс" / "3 по 12"
  if (!matchedSets) {
    const mPo = line.match(/(?:^|\s)(\d{1,2})\s*(?:по|[xх×*])\s*(макс\w*|max|до\s*отказа|\d{1,3}(?:\s*[-–—]\s*\d{1,3})?)(?=\s|$|[,;])/i);
    if (mPo) {
      sets = Math.max(1, parseInt(mPo[1], 10));
      const repToken = mPo[2].toLowerCase();
      if (/макс|max|отказ/.test(repToken)) {
        repMin = 10;
        repMax = 15;
        notes.push("до отказа");
      } else {
        const range = repToken.split(/[-–—]/).map(s => parseInt(s.trim(), 10));
        repMin = Math.max(1, range[0] || 10);
        repMax = Math.max(repMin, range[1] || repMin);
      }
      line = line.replace(mPo[0], " ");
      matchedSets = true;
    }
  }

  // Format: standalone "до отказа"
  if (!matchedSets && /до\s*отказа/i.test(line)) {
    notes.push("до отказа");
    line = line.replace(/до\s*отказа/gi, " ");
  }

  // If no explicit unit weight found, check trailing standalone number like "жим лежа 80"
  if (!isBodyweight && startWeight === 0 && matchedSets) {
    const trailingNum = line.match(/\s(\d{1,3}(?:[.,]\d+)?)\s*$/);
    if (trailingNum) {
      const candidate = parseFloat(trailingNum[1].replace(",", "."));
      if (candidate >= 2 && candidate <= 400) {
        startWeight = roundW(candidate);
        line = line.replace(trailingNum[0], " ");
      }
    }
  }

  if (isBodyweight && !notes.some(n => /свой вес|б\/в/i.test(n))) {
    notes.push("свой вес");
  }

  // Clean exercise name
  const name = line
    .replace(/^[—–\-:;,\s]+/, "")
    .replace(/[—–\-:;,\s]+$/, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  if (!name || name.length < 2) return null;
  // Reject lines that are pure numbers/symbols
  if (!/[а-яёa-z]/i.test(name)) return null;

  const capitalized = name.charAt(0).toUpperCase() + name.slice(1);
  const group = detectMuscleGroup(capitalized, fallbackGroup);

  return {
    group,
    exercise: {
      id: uid("ex"),
      name: capitalized,
      sets,
      repMin,
      repMax,
      startWeight,
      step: startWeight >= 20 ? 2.5 : 1,
      goalDefault: startWeight > 0 ? startWeight : 0,
      note: notes.join(", ")
    }
  };
}

function addExerciseToDay(day, parsed) {
  let grp = day.groups.find(g => g.name.toLowerCase() === parsed.group.toLowerCase());
  if (!grp) {
    grp = {
      name: parsed.group,
      color: colorForGroup(parsed.group),
      exercises: []
    };
    day.groups.push(grp);
  }
  grp.exercises.push(parsed.exercise);
}

function makeDay(id, rawTitle, sub = "") {
  const title = rawTitle.replace(/^[#\s]+/, "").replace(/[:\s]+$/, "").trim() || `День ${id}`;
  return {
    id,
    short: formatDayShort(title, id - 1),
    title,
    sub,
    groups: []
  };
}

function isLikelyDayHeader(line) {
  const clean = line.replace(/^[#\s]+/, "").trim();
  if (!clean) return false;
  if (/^#{1,3}\s+/.test(line)) return true;
  // Lines with sets/reps like "Грудь 4x10" are exercises, not headers
  if (/\d{1,2}\s*[xх×*]\s*\d{1,3}/i.test(clean)) return false;
  if (/\d+\s*(?:подход|по\s+\d|по\s+макс)/i.test(clean)) return false;
  if (clean.length > 48) return false;
  return DAY_HEADER_RE.test(clean);
}

/**
 * Offline smart Russian workout program parser.
 * Works out of the box with zero API keys and zero internet.
 */
export function parseProgramLocal(rawText) {
  const text = String(rawText || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  if (!text) return [];

  const rawLines = text.split("\n").map(l => l.trim());
  const days = [];
  let currentDay = null;
  let currentGroupHint = "";
  let nextDayId = 1;

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    if (!line) continue;

    // Skip obvious document metadata / header noise
    if (NOISE_LINE_RE.test(line)) continue;

    // Case 1: Inline day header + comma-separated exercises
    // e.g. "Пн грудь: жим лежа 4х8 80кг, брусья 3 по макс"
    const colonIdx = line.indexOf(":");
    if (colonIdx > 0 && colonIdx < 42) {
      const left = line.slice(0, colonIdx).replace(/^[#\s]+/, "").trim();
      const right = line.slice(colonIdx + 1).trim();
      const leftLooksLikeDay = DAY_HEADER_RE.test(left);
      if (leftLooksLikeDay && right && /\d|макс|отказ|,/i.test(right)) {
        const prettyTitle = left.charAt(0).toUpperCase() + left.slice(1);
        currentDay = makeDay(nextDayId++, prettyTitle);
        currentGroupHint = left;
        days.push(currentDay);

        const parts = right.split(/\s*[,;]\s*/).filter(Boolean);
        for (const p of parts) {
          const ex = parseExerciseLine(p, currentGroupHint);
          if (ex) addExerciseToDay(currentDay, ex);
        }
        continue;
      }
      if (leftLooksLikeDay && !right) {
        const prettyTitle = left.charAt(0).toUpperCase() + left.slice(1);
        currentDay = makeDay(nextDayId++, prettyTitle);
        currentGroupHint = left;
        days.push(currentDay);
        continue;
      }
    }

    // Case 2: Standalone day header
    if (isLikelyDayHeader(line)) {
      const cleanTitle = line.replace(/^[#\s]+/, "").replace(/[:\s]+$/, "").trim();
      const prettyTitle = cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1);
      currentDay = makeDay(nextDayId++, prettyTitle);
      currentGroupHint = cleanTitle;
      days.push(currentDay);
      continue;
    }

    // Case 3: Exercise line (possibly multiple comma-separated items on a single line)
    if (!currentDay) {
      currentDay = makeDay(nextDayId++, "День 1 • Тренировка");
      days.push(currentDay);
    }

    // Only split on comma when it clearly separates distinct exercises (not inside decimal numbers or parentheses)
    const shouldSplitComma =
      line.includes(",") &&
      !/\|/.test(line) &&
      line.split(",").filter(seg => /[а-яёa-z]{3,}/i.test(seg)).length >= 2 &&
      (/\d\s*[xх×*]\s*\d|\bпо\s*(?:\d|макс)/i.test(line));

    if (shouldSplitComma) {
      const parts = line.split(/,(?![^(]*\))/).map(s => s.trim()).filter(Boolean);
      for (const p of parts) {
        const ex = parseExerciseLine(p, currentGroupHint);
        if (ex) addExerciseToDay(currentDay, ex);
      }
    } else {
      const ex = parseExerciseLine(line, currentGroupHint);
      if (ex) addExerciseToDay(currentDay, ex);
    }
  }

  // Keep only non-empty days and auto-fill subtitle from muscle groups
  return days
    .filter(d => d.groups.some(g => g.exercises.length > 0))
    .map((d, idx) => {
      const groupNames = d.groups.map(g => g.name).filter(n => n !== "Общее");
      return {
        ...d,
        id: idx + 1,
        sub: d.sub || groupNames.slice(0, 3).join(", ")
      };
    });
}

/**
 * Retrieve optional Gemini API key from settings / localStorage / runtime global.
 */
export function getGeminiApiKey(meta = null) {
  try {
    if (typeof window !== "undefined" && window.RONIGYM_GEMINI_API_KEY) {
      return String(window.RONIGYM_GEMINI_API_KEY).trim();
    }
    if (meta && meta.geminiApiKey) {
      return String(meta.geminiApiKey).trim();
    }
    if (typeof localStorage !== "undefined") {
      return String(localStorage.getItem("ronigym_gemini_key") || "").trim();
    }
  } catch (_) {}
  return "";
}

/**
 * Normalize an arbitrary program array (e.g. from Gemini JSON) to exact RONIGYM schema.
 */
export function normalizeProgram(rawProgram) {
  if (!Array.isArray(rawProgram)) return [];
  const result = [];

  rawProgram.forEach((d, dIdx) => {
    if (!d || typeof d !== "object") return;
    const title = String(d.title || d.short || `День ${dIdx + 1}`).trim();
    const short = String(d.short || formatDayShort(title, dIdx)).trim();
    const groups = [];

    (Array.isArray(d.groups) ? d.groups : []).forEach(g => {
      if (!g || typeof g !== "object") return;
      const gName = String(g.name || "Общее").trim();
      const exercises = [];
      (Array.isArray(g.exercises) ? g.exercises : []).forEach(ex => {
        if (!ex || typeof ex !== "object" || !String(ex.name || "").trim()) return;
        const sets = Math.max(1, parseInt(ex.sets, 10) || 3);
        const repMin = Math.max(1, parseInt(ex.repMin, 10) || 10);
        const repMax = Math.max(repMin, parseInt(ex.repMax, 10) || repMin);
        const startWeight = Math.max(0, roundW(ex.startWeight || 0));
        const step = Math.max(0.5, roundW(ex.step || (startWeight >= 20 ? 2.5 : 1)));
        const goalDefault = Math.max(0, roundW(ex.goalDefault || startWeight));
        exercises.push({
          id: uid("ex"),
          name: String(ex.name).trim(),
          sets,
          repMin,
          repMax,
          startWeight,
          step,
          goalDefault,
          note: String(ex.note || "").trim()
        });
      });

      if (exercises.length) {
        groups.push({
          name: gName,
          color: g.color && /^#[0-9a-f]{3,6}$/i.test(g.color) ? g.color : colorForGroup(gName),
          exercises
        });
      }
    });

    if (groups.length) {
      result.push({
        id: result.length + 1,
        short,
        title,
        sub: String(d.sub || groups.map(g => g.name).filter(n => n !== "Общее").slice(0, 3).join(", ")),
        groups
      });
    }
  });

  return result;
}

const GEMINI_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    program: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          short: { type: "STRING" },
          title: { type: "STRING" },
          sub: { type: "STRING" },
          groups: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                name: { type: "STRING" },
                exercises: {
                  type: "ARRAY",
                  items: {
                    type: "OBJECT",
                    properties: {
                      name: { type: "STRING" },
                      sets: { type: "INTEGER" },
                      repMin: { type: "INTEGER" },
                      repMax: { type: "INTEGER" },
                      startWeight: { type: "NUMBER" },
                      note: { type: "STRING" }
                    },
                    required: ["name", "sets", "repMin", "repMax", "startWeight"]
                  }
                }
              },
              required: ["name", "exercises"]
            }
          }
        },
        required: ["short", "title", "groups"]
      }
    }
  },
  required: ["program"]
};

/**
 * Optional Gemini 2.5 Flash parser for messy text, images, and scanned PDFs.
 */
export async function parseProgramWithGemini({ text = "", media = null, apiKey = "" }) {
  const key = String(apiKey || "").trim();
  if (!key) throw new Error("API-ключ Gemini не задан");

  const prompt =
    "Ты парсер тренировочных программ для приложения RONIGYM. " +
    "Извлеки все тренировочные дни, сгруппируй упражнения по целевым группам мышц " +
    "(Грудь, Спина, Ноги, Плечи, Бицепс, Трицепс, Пресс, Хват, Кардио или Общее). " +
    "Для каждого упражнения укажи name, sets (по умолчанию 3), repMin, repMax (по умолчанию 10), " +
    "startWeight (число в кг, 0 для собственного веса), note (заметки в скобках или 'свой вес' / 'до отказа'). " +
    "Игнорируй шапки документов, ФИО, даты и лишний текст.";

  const parts = [{ text: prompt }];
  if (text && text.trim()) {
    parts.push({ text: `\n\nТекст программы:\n${text.trim()}` });
  }
  if (media && media.base64 && media.mimeType) {
    parts.push({
      inlineData: {
        mimeType: media.mimeType,
        data: media.base64
      }
    });
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`;
  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: GEMINI_RESPONSE_SCHEMA
      }
    })
  });

  if (!resp.ok) {
    throw new Error(`Gemini HTTP ${resp.status}`);
  }

  const json = await resp.json();
  const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) throw new Error("Пустой ответ Gemini");
  const parsed = JSON.parse(raw);
  const normalized = normalizeProgram(parsed.program || parsed);
  if (!normalized.length) throw new Error("Gemini не нашёл упражнений");
  return normalized;
}

/**
 * Hybrid entry point: tries Gemini if key is available, seamlessly falls back to local parser.
 */
export async function parseProgramHybrid({ text = "", media = null, apiKey = "", meta = null }) {
  const key = apiKey || getGeminiApiKey(meta);

  if (key) {
    try {
      const program = await parseProgramWithGemini({ text, media, apiKey: key });
      return { program, source: "gemini", fallbackReason: "" };
    } catch (err) {
      if (media && !text.trim()) {
        throw new Error("Не удалось распознать фото/скан через Gemini: " + (err?.message || "ошибка сети"));
      }
      const local = parseProgramLocal(text);
      return { program: local, source: "local", fallbackReason: err?.message || "fallback" };
    }
  }

  if (media && !text.trim()) {
    throw new Error("Для распознавания фото и сканов PDF укажите ключ Gemini в Настройках или вставьте текст вручную.");
  }

  const local = parseProgramLocal(text);
  return { program: local, source: "local", fallbackReason: "" };
}
