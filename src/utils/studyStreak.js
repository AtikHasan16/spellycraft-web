const STORAGE_KEY_PREFIX = "spellycraft_study_days_v1";
const MILESTONES = [
  { target: 3, title: "3-Day Spark" },
  { target: 7, title: "7-Day Rhythm" },
  { target: 14, title: "14-Day Momentum" },
  { target: 30, title: "30-Day Mastery" },
  { target: 60, title: "60-Day Scholar" },
  { target: 100, title: "100-Day Legend" },
  { target: 365, title: "365-Day Odyssey" },
];

export function toLocalDayKey(input = new Date()) {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return null;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date, delta) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + delta);
  return copy;
}

function getStorage(explicitStorage) {
  if (explicitStorage) return explicitStorage;
  return typeof window !== "undefined" ? window.localStorage : null;
}

export function loadLocalStudyDays(userId, storage) {
  const targetStorage = getStorage(storage);
  if (!userId || !targetStorage) return [];
  try {
    const raw = targetStorage.getItem(`${STORAGE_KEY_PREFIX}:${userId}`);
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordLocalStudyDay(userId, dateInput = new Date(), storage) {
  const targetStorage = getStorage(storage);
  const key = toLocalDayKey(dateInput);
  if (!userId || !targetStorage || !key) return [];
  try {
    const existing = loadLocalStudyDays(userId, targetStorage);
    const iso = (dateInput instanceof Date ? dateInput : new Date(dateInput)).toISOString();
    const next = [...existing, iso].slice(-240);
    targetStorage.setItem(`${STORAGE_KEY_PREFIX}:${userId}`, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function computeStudyStreak({ timestamps = [], now = new Date() } = {}) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = toLocalDayKey(today);
  const yesterdayKey = toLocalDayKey(addDays(today, -1));

  const dayCounts = new Map();
  for (const ts of Array.isArray(timestamps) ? timestamps : []) {
    if (!ts) continue;
    const key = toLocalDayKey(ts);
    if (!key) continue;
    dayCounts.set(key, (dayCounts.get(key) || 0) + 1);
  }

  const practicedToday = dayCounts.has(todayKey);
  const totalActiveDays = dayCounts.size;

  // Compute current streak ending today or yesterday
  let currentStreak = 0;
  let cursor = practicedToday
    ? today
    : dayCounts.has(yesterdayKey)
      ? addDays(today, -1)
      : null;

  while (cursor) {
    const cursorKey = toLocalDayKey(cursor);
    if (!dayCounts.has(cursorKey)) break;
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  // Compute longest streak across all recorded day keys
  let longestStreak = currentStreak;
  const sortedKeys = [...dayCounts.keys()].sort();
  if (sortedKeys.length > 0) {
    let run = 0;
    let prevDate = null;
    for (const key of sortedKeys) {
      const [y, m, d] = key.split("-").map(Number);
      const currDate = new Date(y, m - 1, d);
      if (prevDate) {
        const diffDays = Math.round((currDate - prevDate) / 86_400_000);
        run = diffDays === 1 ? run + 1 : 1;
      } else {
        run = 1;
      }
      if (run > longestStreak) longestStreak = run;
      prevDate = currDate;
    }
  }

  // 7-day rolling week strip ending today
  const weekStrip = Array.from({ length: 7 }, (_, index) => {
    const d = addDays(today, index - 6);
    const key = toLocalDayKey(d);
    const count = dayCounts.get(key) || 0;
    return {
      key,
      shortLabel: d.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 2),
      dayNum: d.getDate(),
      count,
      active: count > 0,
      isToday: key === todayKey,
    };
  });

  // 30-day intensity heatmap ending today
  const heatmap30 = Array.from({ length: 30 }, (_, index) => {
    const d = addDays(today, index - 29);
    const key = toLocalDayKey(d);
    const count = dayCounts.get(key) || 0;
    const level = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : 3;
    return {
      key,
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      count,
      level,
      isToday: key === todayKey,
    };
  });

  const milestone =
    MILESTONES.find((m) => currentStreak < m.target) ||
    MILESTONES[MILESTONES.length - 1];
  const prevTarget =
    MILESTONES[Math.max(0, MILESTONES.indexOf(milestone) - 1)]?.target || 0;
  const span = Math.max(1, milestone.target - (currentStreak >= milestone.target ? 0 : prevTarget));
  const progressPct =
    currentStreak >= milestone.target
      ? 100
      : Math.min(100, Math.round(((currentStreak - prevTarget) / span) * 100));

  return {
    currentStreak,
    longestStreak,
    practicedToday,
    totalActiveDays,
    todayCount: dayCounts.get(todayKey) || 0,
    weekStrip,
    heatmap30,
    nextMilestone: {
      target: milestone.target,
      title: milestone.title,
      progressPct: Math.max(0, progressPct),
      daysRemaining: Math.max(0, milestone.target - currentStreak),
    },
  };
}
