import React from 'react';
import { Check, Flame, ShieldCheck } from 'lucide-react';
import { Card } from '../../components/ui';
import { hasWorkoutToday, last7Days, streak } from '../../store';
import type { LoggedActivity } from '../../types';

interface HabitStreakStripProps {
  activities: LoggedActivity[];
  todayCommitted: boolean;
  onToggleCommit: () => void;
}

export const HabitStreakStrip: React.FC<HabitStreakStripProps> = ({
  activities,
  todayCommitted,
  onToggleCommit,
}) => {
  const todayDone = hasWorkoutToday(activities);
  const streakDays = streak(activities);
  const weekDays = last7Days(activities);
  const activeDaysCount = weekDays.filter((d) => d.sessions > 0).length;

  return (
    <Card variant="surface" padding="sm" className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-full bg-accent/12 text-accent flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4 fill-current" />
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-card text-ink tabular-nums">
              {streakDays}-Day Streak
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-elevated border border-border text-muted tabular-nums">
              {activeDaysCount}/7 wk
            </span>
          </div>
        </div>
        <div
          className="flex items-center gap-1 px-2 py-1 rounded-full bg-elevated border border-border text-[10px] font-bold text-ink shrink-0"
          title="Streak Shield protects your chain on an unplanned rest day"
        >
          <ShieldCheck className="w-3 h-3 text-success" />
          <span>1 Shield</span>
        </div>
      </div>

      {/* 7-Day Rhythm Chain */}
      <div className="grid grid-cols-7 gap-1.5">
        {weekDays.map((d, idx) => {
          const isToday = idx === weekDays.length - 1;
          const isUnfinishedToday = isToday && !todayDone;
          const bg = isUnfinishedToday
            ? todayCommitted
              ? 'bg-accent/12 border border-dashed border-accent text-accent'
              : 'bg-accent/10 border border-dashed border-accent/70 text-accent animate-pulse'
            : d.level === 3
            ? 'bg-accent text-on-accent'
            : d.level === 2
            ? 'bg-accent/65 text-on-accent'
            : d.level === 1
            ? 'bg-accent/25 text-ink'
            : 'bg-elevated text-muted';

          if (isUnfinishedToday) {
            return (
              <button
                key={d.dateKey}
                type="button"
                onClick={onToggleCommit}
                aria-label="Commit to working out today"
                aria-pressed={todayCommitted}
                className={`min-h-[44px] rounded-lg flex items-center justify-center text-[10px] font-bold transition-all cursor-pointer ${bg}`}
              >
                <span>Today</span>
              </button>
            );
          }

          return (
            <div
              key={d.dateKey}
              className={`min-h-[44px] rounded-lg flex items-center justify-center text-[10px] font-bold ${bg}`}
            >
              <span>{isToday ? 'Today' : d.label.slice(0, 1)}</span>
            </div>
          );
        })}
      </div>

      {/* Micro-Commitment Cue */}
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] text-muted truncate">
          {todayDone
            ? 'Today locked in — your streak stays unbroken.'
            : todayCommitted
            ? 'Committed for today — hit Start above whenever ready.'
            : 'Just 10 min today keeps your chain unbroken.'}
        </p>
        {!todayDone && (
          <button
            type="button"
            onClick={onToggleCommit}
            aria-pressed={todayCommitted}
            className={`min-h-[44px] px-3 rounded-full text-[11px] font-bold shrink-0 transition-colors cursor-pointer flex items-center gap-1 ${
              todayCommitted
                ? 'bg-success/12 text-success border border-success/30'
                : 'bg-active text-ink hover:bg-elevated'
            }`}
          >
            {todayCommitted ? (
              <>
                <Check className="w-3 h-3" />
                Committed
              </>
            ) : (
              "I'm in"
            )}
          </button>
        )}
      </div>
    </Card>
  );
};
