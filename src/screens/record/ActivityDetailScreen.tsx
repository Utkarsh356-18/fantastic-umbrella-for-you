import React from 'react';
import { ArrowLeft, Edit3, Share2 } from 'lucide-react';
import { LoggedActivity } from '../../types';
import { SPORTS } from '../../data/mockData';
import { MuscleMapSvg } from '../../components/MuscleMapSvg';
import { RouteMapSvg } from '../../components/RouteMapSvg';
import { SportIcon } from '../../components/SportIcon';
import {
  computeStrengthTotals,
  formatActivityDate,
  formatDuration,
  formatWeight,
} from '../../utils/formatters';
import { Button, Card, Pill } from '../../components/ui';

export interface ActivityDetailProps {
  activity: LoggedActivity;
  unit: 'kg' | 'lb';
  onBack: () => void;
  onEditStrength: () => void;
  onShare: () => void;
}

export const ActivityDetailScreen: React.FC<ActivityDetailProps> = ({
  activity,
  unit,
  onBack,
  onEditStrength,
  onShare,
}) => {
  const sport = SPORTS.find((s) => s.id === activity.sportId) ?? SPORTS[0];
  const isStrength = sport.isStrength || (activity.exercises && activity.exercises.length > 0);
  const totals = computeStrengthTotals(activity.exercises ?? [], unit);

  return (
    <div className="flex flex-col h-full bg-canvas text-ink">
      <div className="px-4 py-2 bg-surface border-b border-border flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="w-11 h-11 -ml-2 rounded-full hover:bg-elevated flex items-center justify-center cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 text-ink" />
        </button>
        <div className="flex items-center gap-1.5 text-body font-bold text-ink">
          <SportIcon sportId={sport.id} className="w-4 h-4 text-accent" />
          {sport.name}
        </div>
        <div className="flex items-center gap-1">
          {isStrength && (
            <button
              type="button"
              onClick={onEditStrength}
              className="w-11 h-11 rounded-full hover:bg-elevated text-ink flex items-center justify-center cursor-pointer"
              aria-label="Edit strength log"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onShare}
            className="w-11 h-11 rounded-full hover:bg-elevated text-accent flex items-center justify-center cursor-pointer"
            aria-label="Share activity"
          >
            <Share2 className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {/* Header Title */}
        <div>
          <div className="flex items-center flex-wrap gap-2 text-micro text-muted">
            <span>{formatActivityDate(activity.startedAt)}</span>
            <span>·</span>
            <span>{activity.privacy}</span>
            {activity.pendingUpload && <Pill tone="accent">Pending upload</Pill>}
          </div>
          <h1 className="text-title font-extrabold text-ink mt-0.5">{activity.title}</h1>
          {activity.description && (
            <p className="text-body-sm text-muted mt-1">{activity.description}</p>
          )}
        </div>

        {/* Summary Stats Grid */}
        <div className="grid grid-cols-3 gap-2">
          <MiniStat label="Duration" value={formatDuration(activity.elapsedS)} />
          {isStrength ? (
            <>
              <MiniStat
                label={`Volume (${unit})`}
                value={activity.hideStats ? 'Hidden' : totals.displayVolume.toLocaleString()}
              />
              <MiniStat label="Total Sets" value={`${totals.totalSets}`} />
            </>
          ) : (
            <>
              <MiniStat label="Distance" value={`${activity.distanceKm.toFixed(2)} km`} />
              <MiniStat label="Elev Gain" value={`+${activity.elevGainM} m`} />
            </>
          )}
          <MiniStat label="Avg HR" value={activity.avgHr ? `${activity.avgHr} bpm` : '--'} />
          <MiniStat label="Calories" value={`${activity.calories} kcal`} />
          <MiniStat label="Effort" value={activity.effort ? `${activity.effort}/10` : '--'} />
        </div>

        {/* Strength Muscle Map OR GPS Route */}
        {isStrength ? (
          <Card variant="surface" padding="md" className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-body font-bold text-ink">Muscle Map</h2>
              <span className="text-micro text-muted">Weighted by sets</span>
            </div>
            <MuscleMapSvg muscleScores={totals.muscleScores} view="both" />
          </Card>
        ) : activity.route ? (
          <Card variant="surface" padding="none" className="overflow-hidden">
            <RouteMapSvg
              route={activity.route}
              hideStartEnd={activity.hideStartEnd}
              heightClass="h-44"
              dark
            />
          </Card>
        ) : null}

        {/* Workout Log (Strength) OR Splits (Cardio) */}
        {isStrength ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-body font-bold text-ink">Workout Log</h2>
              <button
                type="button"
                onClick={onEditStrength}
                className="min-h-[44px] px-2 text-body-sm font-bold text-accent cursor-pointer"
              >
                + Add / Edit
              </button>
            </div>
            {(activity.exercises ?? []).map((ex) => {
              const isTimed =
                ex.name.toLowerCase().includes('plank') ||
                ex.name.toLowerCase().includes('jack') ||
                ex.name.toLowerCase().includes('climber') ||
                ex.name.toLowerCase().includes('hold') ||
                ex.name.toLowerCase().includes('knees') ||
                ex.name.toLowerCase().includes('pose') ||
                ex.name.toLowerCase().includes('stretch') ||
                ex.name.toLowerCase().includes('flow');

              return (
                <Card key={ex.id} variant="surface" padding="sm" className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-card font-bold text-ink truncate">{ex.name}</div>
                    <span className="text-micro font-semibold text-muted shrink-0">
                      {ex.sets.length} sets
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ex.sets.map((s, idx) => (
                      <span
                        key={s.id}
                        className="px-2.5 py-1 rounded-lg bg-elevated border border-border text-micro font-mono-num text-ink"
                      >
                        {s.weightKg !== null
                          ? `#${idx + 1}: ${s.reps} × ${formatWeight(s.weightKg, unit)} ${unit}`
                          : isTimed
                          ? `#${idx + 1}: ${s.reps}s`
                          : `#${idx + 1}: ${s.reps} reps`}
                      </span>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        ) : activity.splits && activity.splits.length > 0 ? (
          <Card variant="surface" padding="md" className="space-y-2">
            <h2 className="text-body font-bold text-ink">Splits</h2>
            <div className="space-y-1.5">
              {activity.splits.map((sp) => (
                <div
                  key={sp.km}
                  className="flex items-center justify-between text-body-sm py-1 border-b border-border last:border-0"
                >
                  <span className="font-semibold text-muted">Km {sp.km}</span>
                  <span className="font-mono-num font-bold text-ink">{sp.pace} /km</span>
                  <span className="font-mono-num text-muted">{sp.elev}</span>
                </div>
              ))}
            </div>
          </Card>
        ) : null}

        <Button
          variant="secondary"
          fullWidth
          onClick={onShare}
          leftIcon={<Share2 className="w-4 h-4" />}
          className="bg-active"
        >
          Create Shareable Card
        </Button>
      </div>
    </div>
  );
};

const MiniStat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="bg-surface rounded-xl border border-border p-2.5">
    <div className="text-micro font-bold uppercase tracking-wider text-muted">{label}</div>
    <div className="font-mono-num text-card font-bold text-ink mt-0.5 truncate">
      {value}
    </div>
  </div>
);
