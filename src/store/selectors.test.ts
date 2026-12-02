import { describe, it, expect } from 'vitest';
import {
  hasWorkoutToday,
  heatmap28d,
  last7Days,
  latestSessionMinutes,
  sessionsThisWeek,
  streak,
  weeklyGoalKm,
  weeklyMinutes,
} from './selectors';
import { LoggedActivity } from '../types';

function makeAct(id: string, localDateIso: string, elapsedS = 1800, distanceKm = 5): LoggedActivity {
  return {
    id,
    uuid: `uuid_${id}`,
    sportId: 'run',
    title: `Workout ${id}`,
    description: '',
    startedAt: localDateIso,
    elapsedS,
    distanceKm,
    elevGainM: 0,
    calories: 250,
    privacy: 'Followers',
    hideStartEnd: false,
    hideStats: false,
    effort: 5,
    tags: [],
    photos: [],
  };
}

describe('store selectors', () => {
  it('detects hasWorkoutToday accurately', () => {
    const now = new Date(2026, 11, 2, 14, 0, 0); // Dec 2, 2026
    const todayAct = makeAct('1', new Date(2026, 11, 2, 8, 30, 0).toISOString());
    const yestAct = makeAct('2', new Date(2026, 11, 1, 8, 30, 0).toISOString());

    expect(hasWorkoutToday([todayAct], now)).toBe(true);
    expect(hasWorkoutToday([yestAct], now)).toBe(false);
    expect(hasWorkoutToday([], now)).toBe(false);
  });

  it('computes streak across month/year boundaries and preserves yesterday streak', () => {
    // Jan 2, 2027: workouts on Jan 2, Jan 1, Dec 31 2026, Dec 30 2026 => 4-day streak
    const now = new Date(2027, 0, 2, 12, 0, 0);
    const acts = [
      makeAct('a1', new Date(2027, 0, 2, 7, 0, 0).toISOString()),
      makeAct('a2', new Date(2027, 0, 1, 7, 0, 0).toISOString()),
      makeAct('a3', new Date(2026, 11, 31, 7, 0, 0).toISOString()),
      makeAct('a4', new Date(2026, 11, 30, 7, 0, 0).toISOString()),
    ];
    expect(streak(acts, now)).toBe(4);

    // If today (Jan 2) has no workout yet, streak from Jan 1 -> Dec 30 is 3
    expect(streak(acts.slice(1), now)).toBe(3);

    // Broken streak (gap on Jan 1 & Jan 2)
    expect(streak(acts.slice(2), now)).toBe(0);
    expect(streak([], now)).toBe(0);
  });

  it('builds 7-day rolling summary and 28-day heatmap across month/year boundary', () => {
    const now = new Date(2027, 0, 5, 10, 0, 0); // Jan 5, 2027
    const acts = [
      makeAct('1', new Date(2027, 0, 5, 9, 0, 0).toISOString(), 3000, 8), // 50 min -> level 3
      makeAct('2', new Date(2026, 11, 20, 9, 0, 0).toISOString(), 1800, 4), // 30 min -> level 2
      makeAct('3', new Date(2026, 11, 10, 9, 0, 0).toISOString(), 900, 2), // 15 min -> level 1
    ];

    const last7 = last7Days(acts, now);
    expect(last7).toHaveLength(7);
    expect(last7[6].dateKey).toBe('2027-01-05');
    expect(last7[6].minutes).toBe(50);
    expect(last7[6].level).toBe(3);

    const map28 = heatmap28d(acts, now);
    expect(map28).toHaveLength(28);
    expect(map28[0].dateKey).toBe('2026-12-09');
    expect(map28[27].dateKey).toBe('2027-01-05');
    expect(map28.find((d) => d.dateKey === '2026-12-20')?.level).toBe(2);
    expect(map28.find((d) => d.dateKey === '2026-12-10')?.level).toBe(1);
  });

  it('aggregates weeklyMinutes (Mon-Sun) across year boundary Dec 28 2026 - Jan 3 2027', () => {
    // Dec 28 2026 is Monday, Jan 3 2027 is Sunday
    const now = new Date(2027, 0, 2, 15, 0, 0); // Saturday Jan 2, 2027
    const acts = [
      makeAct('mon', new Date(2026, 11, 28, 8, 0, 0).toISOString(), 1800, 5), // 30 min Mon
      makeAct('thu', new Date(2026, 11, 31, 8, 0, 0).toISOString(), 2700, 7), // 45 min Thu
      makeAct('fri', new Date(2027, 0, 1, 8, 0, 0).toISOString(), 1200, 3), // 20 min Fri
      makeAct('prev_week', new Date(2026, 11, 27, 8, 0, 0).toISOString(), 3600, 10), // Sun prior week
    ];

    const bars = weeklyMinutes(acts, now);
    expect(bars).toHaveLength(7);
    expect(bars.map((b) => b.label)).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    expect(bars[0]).toEqual({ label: 'Mon', mins: 30, dateKey: '2026-12-28' });
    expect(bars[3]).toEqual({ label: 'Thu', mins: 45, dateKey: '2026-12-31' });
    expect(bars[4]).toEqual({ label: 'Fri', mins: 20, dateKey: '2027-01-01' });
    expect(bars[6]).toEqual({ label: 'Sun', mins: 0, dateKey: '2027-01-03' });

    const weekSessions = sessionsThisWeek(acts, now);
    expect(weekSessions).toHaveLength(3);

    const goal = weeklyGoalKm(acts, 20, now);
    expect(goal.completedKm).toBe(15);
    expect(goal.pct).toBe(75);
  });

  it('computes latestSessionMinutes with fallback', () => {
    expect(latestSessionMinutes([])).toBe(45);
    expect(latestSessionMinutes([makeAct('1', '2026-12-02T08:00:00.000Z', 3600)])).toBe(60);
  });
});
