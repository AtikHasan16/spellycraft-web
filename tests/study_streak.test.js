import test from "node:test";
import assert from "node:assert/strict";
import { computeStudyStreak, toLocalDayKey } from "../src/utils/studyStreak.js";

function isoDaysAgo(baseDate, daysAgo, extraHour = 10) {
  const d = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() - daysAgo,
    extraHour,
    0,
    0,
  );
  return d.toISOString();
}

test("computeStudyStreak calculates active streaks, yesterday grace, and missed-day resets", () => {
  const now = new Date(2026, 11, 3, 15, 0, 0);

  // Active today + past 3 days = 4-day streak
  const activeTimestamps = [
    isoDaysAgo(now, 0, 9),
    isoDaysAgo(now, 0, 14),
    isoDaysAgo(now, 1),
    isoDaysAgo(now, 2),
    isoDaysAgo(now, 3),
    isoDaysAgo(now, 8),
    isoDaysAgo(now, 9),
  ];
  const activeRes = computeStudyStreak({ timestamps: activeTimestamps, now });
  assert.equal(activeRes.currentStreak, 4);
  assert.equal(activeRes.longestStreak, 4);
  assert.equal(activeRes.practicedToday, true);
  assert.equal(activeRes.totalActiveDays, 6);
  assert.equal(activeRes.weekStrip.length, 7);
  assert.equal(activeRes.heatmap30.length, 30);
  assert.equal(activeRes.heatmap30[29].level, 2); // 2 sessions today
  assert.equal(activeRes.nextMilestone.target, 7);
  assert.equal(activeRes.nextMilestone.daysRemaining, 3);

  // Last practiced yesterday -> streak still alive (3 days)
  const yesterdayRes = computeStudyStreak({
    timestamps: [isoDaysAgo(now, 1), isoDaysAgo(now, 2), isoDaysAgo(now, 3)],
    now,
  });
  assert.equal(yesterdayRes.currentStreak, 3);
  assert.equal(yesterdayRes.practicedToday, false);

  // Gap of 2 days -> currentStreak resets to 0, longestStreak preserved
  const brokenRes = computeStudyStreak({
    timestamps: [
      isoDaysAgo(now, 2),
      isoDaysAgo(now, 3),
      isoDaysAgo(now, 4),
      isoDaysAgo(now, 5),
      isoDaysAgo(now, 6),
    ],
    now,
  });
  assert.equal(brokenRes.currentStreak, 0);
  assert.equal(brokenRes.longestStreak, 5);
  assert.equal(toLocalDayKey(now), "2026-12-03");
});
