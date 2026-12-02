import { describe, it, expect } from 'vitest';
import {
  checkFocusModeration,
  computeStrengthTotals,
  formatDuration,
  formatDurationShort,
  formatWeight,
  migrateLegacyStartedAt,
  parseStrengthImportText,
} from './formatters';
import { ActivityExercise } from '../types';

describe('formatters', () => {
  it('formats durations in mm:ss and h:mm:ss', () => {
    expect(formatDuration(65)).toBe('01:05');
    expect(formatDuration(3665)).toBe('1:01:05');
    expect(formatDurationShort(1800)).toBe('30 min');
    expect(formatDurationShort(5400)).toBe('1h 30m');
  });

  it('computes strength totals and formats weights in kg and lb', () => {
    const exercises: ActivityExercise[] = [
      {
        id: 'ex1',
        exerciseId: 'bench',
        name: 'Bench Press',
        muscles: [{ group: 'chest', weight: 1 }],
        sets: [
          { id: 's1', reps: 10, weightKg: 60 },
          { id: 's2', reps: 8, weightKg: 70 },
        ],
      },
    ];
    const totalsKg = computeStrengthTotals(exercises, 'kg');
    expect(totalsKg.totalVolumeKg).toBe(1160);
    expect(totalsKg.displayVolume).toBe(1160);
    expect(totalsKg.totalSets).toBe(2);
    expect(totalsKg.muscleScores.chest).toBe(2);

    const totalsLb = computeStrengthTotals(exercises, 'lb');
    expect(totalsLb.displayVolume).toBe(Math.round(1160 * 2.20462));

    expect(formatWeight(null, 'kg')).toBe('N/A');
    expect(formatWeight(60, 'kg')).toBe('60');
    expect(formatWeight(60.5, 'kg')).toBe('60.5');
    expect(formatWeight(60, 'lb')).toBe(String(Math.round(60 * 2.20462)));
  });

  it('parses strength import text into known and unknown exercises', () => {
    const parsed = parseStrengthImportText('3x10 bench 70\n4x8 mystery movement');
    expect(parsed).toHaveLength(2);
    expect(parsed[0].sets).toHaveLength(3);
    expect(parsed[0].sets[0].reps).toBe(10);
    expect(parsed[0].sets[0].weightKg).toBe(70);

    expect(parsed[1].exerciseId).toBeNull();
    expect(parsed[1].name).toContain('Unknown');
    expect(parsed[1].sets).toHaveLength(4);
    expect(parsed[1].sets[0].weightKg).toBeNull();
  });

  it('checks focus moderation guardrails', () => {
    expect(checkFocusModeration('Build 5k pace')).toBeNull();
    expect(checkFocusModeration('Recover from knee injury')).toContain('injury');
  });

  it('migrates legacy startedAt strings into valid ISO timestamps', () => {
    const now = new Date(2026, 11, 2, 12, 0, 0);
    const iso = '2026-12-01T10:00:00.000Z';
    expect(migrateLegacyStartedAt(iso, now)).toBe(iso);

    const justNow = migrateLegacyStartedAt('Just now', now);
    expect(justNow).toBe(now.toISOString());

    const yesterday = migrateLegacyStartedAt('Yesterday · 6:15 PM', now);
    const yDate = new Date(yesterday);
    expect(yDate.getDate()).toBe(1);
    expect(yDate.getHours()).toBe(18);
    expect(yDate.getMinutes()).toBe(15);

    const nov = migrateLegacyStartedAt('Nov 23 · 6:40 AM', now);
    const nDate = new Date(nov);
    expect(nDate.getMonth()).toBe(10);
    expect(nDate.getDate()).toBe(23);
  });
});
