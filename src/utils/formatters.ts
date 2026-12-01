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
