import { ActivityExercise, ExerciseDefinition, MuscleGroup } from '../types';
import { EXERCISE_LIBRARY } from '../data/mockData';

export function formatDuration(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);
  const pad = (n: number) => n.toString().padStart(2, '0');
  if (hrs > 0) {
    return `${hrs}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

export function formatDurationShort(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.round((totalSeconds % 3600) / 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${mins} min`;
}

export function computeStrengthTotals(exercises: ActivityExercise[], unit: 'kg' | 'lb' = 'kg') {
  let totalVolumeKg = 0;
  let totalSets = 0;
  const muscleScores: Partial<Record<MuscleGroup, number>> = {};

  for (const ex of exercises) {
    totalSets += ex.sets.length;
    let exVolume = 0;
    for (const s of ex.sets) {
      if (s.weightKg !== null && s.reps > 0) {
        exVolume += s.weightKg * s.reps;
      }
    }
    totalVolumeKg += exVolume;

    for (const m of ex.muscles) {
      const score = (muscleScores[m.group] ?? 0) + ex.sets.length * m.weight;
      muscleScores[m.group] = score;
    }
  }

  const displayVolume =
    unit === 'lb' ? Math.round(totalVolumeKg * 2.20462) : Math.round(totalVolumeKg);

  return {
    totalVolumeKg: Math.round(totalVolumeKg),
    displayVolume,
    totalSets,
    muscleScores,
  };
}

export function formatWeight(weightKg: number | null, unit: 'kg' | 'lb'): string {
  if (weightKg === null) return 'N/A';
  if (unit === 'lb') return `${Math.round(weightKg * 2.20462)}`;
  return `${Number.isInteger(weightKg) ? weightKg : weightKg.toFixed(1)}`;
}

/**
 * Parses free-text strength log lines like:
 * "3x10 bench 135"
 * "4x8 squat 100"
 * "3x12 cable fly" (missing weight -> null -> N/A)
 * Unmatched exercises are saved as "Unknown" (exerciseId: null) for manual fix per PRD S11.
 */
export function parseStrengthImportText(raw: string): ActivityExercise[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return lines.map((line, idx) => {
    // Match optional sets x reps, exercise name, optional weight
    const match = line.match(/^(\d+)\s*[x×]\s*(\d+)\s+([a-zA-Z\s\-]+?)(?:\s+(\d+(?:\.\d+)?))?$/i);
    let setsCount = 3;
    let reps = 10;
    let query = line;
    let weightKg: number | null = null;

    if (match) {
      setsCount = Math.min(12, Math.max(1, parseInt(match[1], 10)));
      reps = Math.max(1, parseInt(match[2], 10));
      query = match[3].trim();
      if (match[4]) {
        weightKg = parseFloat(match[4]);
      }
    }

    const qLower = query.toLowerCase();
    const matched: ExerciseDefinition | undefined = EXERCISE_LIBRARY.find(
      (ex) =>
        ex.name.toLowerCase().includes(qLower) ||
        qLower.split(/\s+/).some((tok) => tok.length >= 3 && ex.name.toLowerCase().includes(tok))
    );

    const sets = Array.from({ length: setsCount }, (_, sIdx) => ({
      id: `imp_${Date.now()}_${idx}_${sIdx}`,
      reps,
      weightKg,
    }));

    if (matched) {
      return {
        id: `ae_imp_${Date.now()}_${idx}`,
        exerciseId: matched.id,
        name: matched.name,
        muscles: matched.muscles,
        sets,
      };
    }

    return {
      id: `ae_imp_${Date.now()}_${idx}`,
      exerciseId: null,
      name: `Unknown (${query})`,
      muscles: [],
      sets,
    };
  });
}

export function getSuggestedTitleByTime(sportName: string): string {
  const hour = new Date().getHours();
  const tod =
    hour < 11 ? 'Morning' : hour < 15 ? 'Midday' : hour < 19 ? 'Afternoon' : 'Evening';
  return `${tod} ${sportName}`;
}

const BLOCKED_FOCUS_TERMS = ['pain', 'injury', 'medication', 'diagnose', 'surgery', 'kill', 'self-harm'];

export function checkFocusModeration(details: string): string | null {
  const lower = details.toLowerCase();
  const hit = BLOCKED_FOCUS_TERMS.find((term) => lower.includes(term));
  if (hit) {
    return `Note: "${hit}" may be ignored for personalisation (health/safety guardrail).`;
  }
  return null;
}

const MONTH_INDEX: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

/**
 * Migrates legacy stringly-typed `startedAt` values ('Just now', 'Yesterday · 6:15 PM',
 * 'Nov 23 · 6:40 AM', etc.) into valid ISO 8601 timestamps.
 */
export function migrateLegacyStartedAt(startedAt: string, now: Date = new Date()): string {
  if (!startedAt) return now.toISOString();
  const trimmed = startedAt.trim();

  // Already ISO-like
  if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }

  const lower = trimmed.toLowerCase();
  if (lower === 'just now' || lower.includes('today')) {
    return now.toISOString();
  }

  if (lower.includes('yesterday')) {
    const d = new Date(now);
    d.setDate(d.getDate() - 1);
    d.setHours(18, 15, 0, 0);
    return d.toISOString();
  }

  const monthMatch = trimmed.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})/i);
  if (monthMatch) {
    const month = MONTH_INDEX[monthMatch[1].toLowerCase()];
    const day = parseInt(monthMatch[2], 10);
    const d = new Date(now.getFullYear(), month, day, 6, 40, 0, 0);
    if (d.getTime() > now.getTime()) {
      d.setFullYear(now.getFullYear() - 1);
    }
    return d.toISOString();
  }

  const fallbackParsed = new Date(trimmed);
  if (!Number.isNaN(fallbackParsed.getTime())) {
    return fallbackParsed.toISOString();
  }

  return now.toISOString();
}

/**
 * Formats an ISO timestamp (or legacy string) into a human-friendly label
 * such as 'Today · 6:40 AM', 'Yesterday · 6:15 PM', or 'Nov 23 · 6:40 AM'.
 */
export function formatActivityDate(startedAt: string, now: Date = new Date()): string {
  const iso = migrateLegacyStartedAt(startedAt, now);
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return startedAt;

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOfToday - startOfTarget) / 86400000);

  const timeStr = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (diffDays === 0) return `Today · ${timeStr}`;
  if (diffDays === 1) return `Yesterday · ${timeStr}`;

  const dateStr = d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return `${dateStr} · ${timeStr}`;
}

