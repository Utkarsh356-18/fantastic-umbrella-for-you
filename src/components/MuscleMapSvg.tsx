import React from 'react';
import { MuscleGroup } from '../types';

interface MuscleMapSvgProps {
  muscleScores: Partial<Record<MuscleGroup, number>>;
  view?: 'front' | 'back' | 'both';
  transparent?: boolean;
  dark?: boolean;
}

function getMuscleFill(score: number | undefined, _dark = true): string {
  if (!score || score <= 0) return 'var(--color-active)';
  if (score >= 4) return 'var(--color-accent)';
  if (score >= 2) return 'var(--color-ink)';
  return 'var(--color-accent)';
}

const FrontSilhouette: React.FC<{ scores: Partial<Record<MuscleGroup, number>>; dark: boolean }> = ({
  scores,
  dark,
}) => {
  const baseBody = dark ? 'var(--color-elevated)' : 'var(--color-ink)';
  const stroke = dark ? 'var(--color-border)' : 'var(--color-muted)';

  return (
    <svg viewBox="0 0 140 240" className="w-full h-full max-h-56">
      {/* Head & Neck */}
      <circle cx="70" cy="22" r="13" fill={baseBody} stroke={stroke} strokeWidth="1.2" />
      <rect x="64" y="34" width="12" height="10" rx="3" fill={baseBody} />

      {/* Traps (front upper) */}
      <path
        d="M 52 44 Q 70 38, 88 44 L 82 52 L 58 52 Z"
        fill={getMuscleFill(scores.traps, dark)}
      />

      {/* Shoulders (Delts) */}
      <ellipse cx="42" cy="56" rx="9" ry="12" fill={getMuscleFill(scores.shoulders, dark)} />
      <ellipse cx="98" cy="56" rx="9" ry="12" fill={getMuscleFill(scores.shoulders, dark)} />

      {/* Chest (Pectorals) */}
      <path
        d="M 50 50 L 69 52 L 69 74 Q 54 74, 49 64 Z"
        fill={getMuscleFill(scores.chest, dark)}
      />
      <path
        d="M 90 50 L 71 52 L 71 74 Q 86 74, 91 64 Z"
        fill={getMuscleFill(scores.chest, dark)}
      />

      {/* Biceps */}
      <ellipse cx="36" cy="80" rx="6.5" ry="13" fill={getMuscleFill(scores.biceps, dark)} />
      <ellipse cx="104" cy="80" rx="6.5" ry="13" fill={getMuscleFill(scores.biceps, dark)} />

      {/* Forearms */}
      <path d="M 31 96 L 41 96 L 38 124 L 30 124 Z" fill={getMuscleFill(scores.forearms, dark)} />
      <path d="M 99 96 L 109 96 L 110 124 L 102 124 Z" fill={getMuscleFill(scores.forearms, dark)} />

      {/* Core / Abs */}
      <rect x="57" y="77" width="12" height="11" rx="2.5" fill={getMuscleFill(scores.core, dark)} />
      <rect x="71" y="77" width="12" height="11" rx="2.5" fill={getMuscleFill(scores.core, dark)} />
      <rect x="57" y="90" width="12" height="11" rx="2.5" fill={getMuscleFill(scores.core, dark)} />
      <rect x="71" y="90" width="12" height="11" rx="2.5" fill={getMuscleFill(scores.core, dark)} />
      <rect x="58" y="103" width="24" height="10" rx="3" fill={getMuscleFill(scores.core, dark)} />

      {/* Quads */}
      <path d="M 49 120 L 68 120 L 65 168 L 51 168 Z" fill={getMuscleFill(scores.quads, dark)} />
      <path d="M 72 120 L 91 120 L 89 168 L 75 168 Z" fill={getMuscleFill(scores.quads, dark)} />

      {/* Knees */}
      <circle cx="58" cy="174" r="5" fill={baseBody} />
      <circle cx="82" cy="174" r="5" fill={baseBody} />

      {/* Calves (front tibialis / medial) */}
      <path d="M 52 182 L 64 182 L 62 218 L 54 218 Z" fill={getMuscleFill(scores.calves, dark)} />
      <path d="M 76 182 L 88 182 L 86 218 L 78 218 Z" fill={getMuscleFill(scores.calves, dark)} />
    </svg>
  );
};

const BackSilhouette: React.FC<{ scores: Partial<Record<MuscleGroup, number>>; dark: boolean }> = ({
  scores,
  dark,
}) => {
  const baseBody = dark ? 'var(--color-elevated)' : 'var(--color-ink)';
  const stroke = dark ? 'var(--color-border)' : 'var(--color-muted)';

  return (
    <svg viewBox="0 0 140 240" className="w-full h-full max-h-56">
      <circle cx="70" cy="22" r="13" fill={baseBody} stroke={stroke} strokeWidth="1.2" />
      <rect x="64" y="34" width="12" height="10" rx="3" fill={baseBody} />

      {/* Traps */}
      <path
        d="M 52 44 L 70 39 L 88 44 L 78 68 L 62 68 Z"
        fill={getMuscleFill(scores.traps, dark)}
      />

      {/* Rear Delts / Shoulders */}
      <ellipse cx="42" cy="56" rx="9" ry="12" fill={getMuscleFill(scores.shoulders, dark)} />
      <ellipse cx="98" cy="56" rx="9" ry="12" fill={getMuscleFill(scores.shoulders, dark)} />

      {/* Lats */}
      <path d="M 48 58 L 68 68 L 66 98 L 52 88 Z" fill={getMuscleFill(scores.lats, dark)} />
      <path d="M 92 58 L 72 68 L 74 98 L 88 88 Z" fill={getMuscleFill(scores.lats, dark)} />

      {/* Triceps */}
      <ellipse cx="36" cy="80" rx="6.5" ry="13" fill={getMuscleFill(scores.triceps, dark)} />
      <ellipse cx="104" cy="80" rx="6.5" ry="13" fill={getMuscleFill(scores.triceps, dark)} />

      {/* Forearms */}
      <path d="M 31 96 L 41 96 L 38 124 L 30 124 Z" fill={getMuscleFill(scores.forearms, dark)} />
      <path d="M 99 96 L 109 96 L 110 124 L 102 124 Z" fill={getMuscleFill(scores.forearms, dark)} />

      {/* Glutes */}
      <path d="M 50 112 Q 60 106, 69 114 L 69 134 Q 53 134, 49 124 Z" fill={getMuscleFill(scores.glutes, dark)} />
      <path d="M 90 112 Q 80 106, 71 114 L 71 134 Q 87 134, 91 124 Z" fill={getMuscleFill(scores.glutes, dark)} />

      {/* Hamstrings */}
      <path d="M 50 137 L 68 137 L 65 170 L 52 170 Z" fill={getMuscleFill(scores.hamstrings, dark)} />
      <path d="M 72 137 L 90 137 L 88 170 L 75 170 Z" fill={getMuscleFill(scores.hamstrings, dark)} />

      {/* Calves */}
      <ellipse cx="58" cy="196" rx="7" ry="16" fill={getMuscleFill(scores.calves, dark)} />
      <ellipse cx="82" cy="196" rx="7" ry="16" fill={getMuscleFill(scores.calves, dark)} />
    </svg>
  );
};

export const MuscleMapSvg: React.FC<MuscleMapSvgProps> = ({
  muscleScores,
  view = 'both',
  transparent = false,
  dark = true,
}) => {
  const useDark = dark || transparent;
  return (
    <div className="flex items-center justify-center gap-4 w-full">
      {(view === 'front' || view === 'both') && (
        <div className="flex flex-col items-center flex-1">
          <FrontSilhouette scores={muscleScores} dark={useDark} />
          <span className="text-[10px] font-semibold uppercase tracking-wider mt-1 text-muted">
            Front
          </span>
        </div>
      )}
      {(view === 'back' || view === 'both') && (
        <div className="flex flex-col items-center flex-1">
          <BackSilhouette scores={muscleScores} dark={useDark} />
          <span className="text-[10px] font-semibold uppercase tracking-wider mt-1 text-muted">
            Back
          </span>
        </div>
      )}
    </div>
  );
};
