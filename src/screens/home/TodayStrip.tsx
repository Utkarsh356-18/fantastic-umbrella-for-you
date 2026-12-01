import React from 'react';
import { ChevronDown, ChevronUp, Play } from 'lucide-react';
import { Button, Card } from '../../components/ui';
import { sessionsThisWeek, streak, useActivities, useNutrition } from '../../store';
import { FocusCategory } from '../../types';

export interface TodayStripProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  openLoopDismissed: boolean;
  openLoopMoved: boolean;
  onMoveOpenLoop: () => void;
  onDismissOpenLoop: () => void;
  onStartWorkout: () => void;
}

const PLAN_BY_FOCUS: Record<FocusCategory, string> = {
  none: 'Steady Aerobic or Strength (30 min)',
  build_fitness: 'Progressive Strength & Tempo (35 min)',
  train_event: 'Event-Pace Intervals & Core (40 min)',
  stay_active: '30-Min Movement & Mobility',
  recover: 'Gentle Mobility & Easy Walk (20 min)',
};

export const TodayStrip: React.FC<TodayStripProps> = ({
  collapsed,
  onToggleCollapse,
  openLoopDismissed,
  openLoopMoved,
  onMoveOpenLoop,
  onDismissOpenLoop,
  onStartWorkout,
}) => {
  const { activities, focus, selectedSport } = useActivities();
  const { target, dayType } = useNutrition();

  const weekCount = sessionsThisWeek(activities).length;
  const streakDays = streak(activities);

  const planTitle = openLoopMoved
    ? '20-Min Mobility & Easy Run'
    : dayType === 'rest'
      ? 'Active Recovery & Mobility (20 min)'
      : focus.details.trim()
        ? focus.details.trim()
        : focus.category !== 'none'
          ? PLAN_BY_FOCUS[focus.category]
          : `${selectedSport.name} Session (30 min)`;

  const fuelBrief = target
    ? `Fuel (${dayType === 'training' ? 'Training' : 'Rest'}): ${target.kcal} kcal · ${target.proteinG}g protein`
    : `Fuel (${dayType === 'training' ? 'Training' : 'Rest'}): Set your targets in Fuel`;

  const rhythmSummary = `${weekCount} session${weekCount === 1 ? '' : 's'} this week · ${streakDays}d streak`;

  return (
    <Card variant="surface" padding="md" className="space-y-2.5">
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        className="w-full min-h-[44px] flex items-center justify-between text-left cursor-pointer"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-body-sm font-extrabold uppercase tracking-wider text-ink">
            Today
          </span>
          <span className="text-micro font-semibold text-success truncate tabular-nums">
            {rhythmSummary}
          </span>
        </div>
        {collapsed ? (
          <ChevronDown className="w-4 h-4 text-muted shrink-0" />
        ) : (
          <ChevronUp className="w-4 h-4 text-muted shrink-0" />
        )}
      </button>

      {!collapsed && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3 bg-elevated rounded-xl p-3">
            <div className="min-w-0">
              <div className="text-micro font-bold uppercase text-muted">Today’s Plan</div>
              <div className="text-card font-extrabold text-ink truncate mt-0.5">
                {planTitle}
              </div>
              <div className="text-body-sm text-muted mt-0.5 truncate">{fuelBrief}</div>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={onStartWorkout}
              leftIcon={<Play className="w-3.5 h-3.5 fill-current" />}
              className="shrink-0"
            >
              Start
            </Button>
          </div>

          {!openLoopDismissed && !openLoopMoved && (
            <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl border border-border bg-surface text-body-sm">
              <span className="text-muted">
                Yesterday’s mobility plan is open. Move it to today?
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={onMoveOpenLoop}
                  className="min-h-[44px] px-2.5 font-bold text-accent hover:text-accent-hover cursor-pointer"
                >
                  Move
                </button>
                <button
                  type="button"
                  onClick={onDismissOpenLoop}
                  className="min-h-[44px] px-2 text-muted hover:text-ink cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};
