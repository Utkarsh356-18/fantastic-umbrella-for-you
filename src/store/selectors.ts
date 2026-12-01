import { LoggedActivity } from '../types';
import { migrateLegacyStartedAt } from '../utils/formatters';

const DAY_MS = 86400000;

function toLocalDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseActivityDate(activity: LoggedActivity, now: Date): Date {
  return new Date(migrateLegacyStartedAt(activity.startedAt, now));
}

function startOfWeekMonday(now: Date): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMon = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMon);
  return d;
}

export function hasWorkoutToday(
  activities: LoggedActivity[],
  now: Date = new Date()
): boolean {
  const todayKey = toLocalDayKey(now);
  return activities.some((a) => toLocalDayKey(parseActivityDate(a, now)) === todayKey);
}

/**
 * Consecutive days with at least one logged activity ending today (or yesterday if
 * today has no workout yet, so an active streak is preserved until the day ends).
 */
export function streak(
  activities: LoggedActivity[],
  now: Date = new Date()
): number {
  if (activities.length === 0) return 0;
  const activeDays = new Set(
    activities.map((a) => toLocalDayKey(parseActivityDate(a, now)))
  );

  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!activeDays.has(toLocalDayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!activeDays.has(toLocalDayKey(cursor))) return 0;
  }

  let count = 0;
  while (activeDays.has(toLocalDayKey(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

export interface DaySummary {
  dateKey: string;
  label: string;
  minutes: number;
  sessions: number;
  distanceKm: number;
  level: 0 | 1 | 2 | 3;
}

function intensityLevel(minutes: number): 0 | 1 | 2 | 3 {
  if (minutes <= 0) return 0;
  if (minutes < 25) return 1;
  if (minutes < 45) return 2;
  return 3;
}

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Rolling 7 days ending today (oldest -> today).
 */
export function last7Days(
  activities: LoggedActivity[],
  now: Date = new Date()
): DaySummary[] {
  const totals = new Map<string, { minutes: number; sessions: number; distanceKm: number }>();
  for (const a of activities) {
    const key = toLocalDayKey(parseActivityDate(a, now));
    const cur = totals.get(key) ?? { minutes: 0, sessions: 0, distanceKm: 0 };
    cur.minutes += Math.round(a.elapsedS / 60);
    cur.sessions += 1;
    cur.distanceKm += a.distanceKm;
    totals.set(key, cur);
  }

  const out: DaySummary[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = toLocalDayKey(d);
    const agg = totals.get(key) ?? { minutes: 0, sessions: 0, distanceKm: 0 };
    out.push({
      dateKey: key,
      label: SHORT_WEEKDAYS[d.getDay()],
      minutes: agg.minutes,
      sessions: agg.sessions,
      distanceKm: +agg.distanceKm.toFixed(2),
      level: intensityLevel(agg.minutes),
    });
  }
  return out;
}

/**
 * 28-day activity heatmap (oldest -> today), each entry having level 0..3.
 */
export function heatmap28d(
  activities: LoggedActivity[],
  now: Date = new Date()
): DaySummary[] {
  const totals = new Map<string, { minutes: number; sessions: number; distanceKm: number }>();
  for (const a of activities) {
    const key = toLocalDayKey(parseActivityDate(a, now));
    const cur = totals.get(key) ?? { minutes: 0, sessions: 0, distanceKm: 0 };
    cur.minutes += Math.round(a.elapsedS / 60);
    cur.sessions += 1;
    cur.distanceKm += a.distanceKm;
    totals.set(key, cur);
  }

  const out: DaySummary[] = [];
  for (let offset = 27; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = toLocalDayKey(d);
    const agg = totals.get(key) ?? { minutes: 0, sessions: 0, distanceKm: 0 };
    out.push({
      dateKey: key,
      label: SHORT_WEEKDAYS[d.getDay()],
      minutes: agg.minutes,
      sessions: agg.sessions,
      distanceKm: +agg.distanceKm.toFixed(2),
      level: intensityLevel(agg.minutes),
    });
  }
  return out;
}

const MON_SUN_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

/**
 * Mon–Sun training minutes for the current calendar week from real dates.
 */
export function weeklyMinutes(
  activities: LoggedActivity[],
  now: Date = new Date()
): { label: string; mins: number; dateKey: string }[] {
  const mon = startOfWeekMonday(now);
  const monMs = mon.getTime();
  const buckets = new Array<number>(7).fill(0);

  for (const a of activities) {
    const d = parseActivityDate(a, now);
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const idx = Math.round((dayStart - monMs) / DAY_MS);
    if (idx >= 0 && idx < 7) {
      buckets[idx] += Math.round(a.elapsedS / 60);
    }
  }

  return MON_SUN_LABELS.map((label, idx) => {
    const d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + idx);
    return {
      label,
      mins: buckets[idx],
      dateKey: toLocalDayKey(d),
    };
  });
}

export function sessionsThisWeek(
  activities: LoggedActivity[],
  now: Date = new Date()
): LoggedActivity[] {
  const mon = startOfWeekMonday(now).getTime();
  const nextMon = mon + 7 * DAY_MS;
  return activities.filter((a) => {
    const t = parseActivityDate(a, now).getTime();
    return t >= mon && t < nextMon;
  });
}

export function weeklyGoalKm(
  activities: LoggedActivity[],
  goalKm = 20,
  now: Date = new Date()
): { completedKm: number; goalKm: number; pct: number } {
  const weekActs = sessionsThisWeek(activities, now);
  const completedKm = +weekActs
    .reduce((sum, a) => sum + (a.distanceKm || 0), 0)
    .toFixed(1);
  const pct = goalKm > 0 ? Math.min(100, Math.round((completedKm / goalKm) * 100)) : 0;
  return { completedKm, goalKm, pct };
}

export function latestSessionMinutes(
  activities: LoggedActivity[],
  fallbackMinutes = 45
): number {
  const latest = activities[0];
  if (!latest || !latest.elapsedS) return fallbackMinutes;
  return Math.max(15, Math.min(180, Math.round(latest.elapsedS / 60)));
}
