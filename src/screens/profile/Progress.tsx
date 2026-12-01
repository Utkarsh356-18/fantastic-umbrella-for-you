import React, { useMemo } from 'react';
import { BarChart3, Flame, Pause, Play, Target } from 'lucide-react';
import { LoggedActivity } from '../../types';
import { Button, Card, StatTile } from '../../components/ui';
import {
  heatmap28d,
  sessionsThisWeek,
  streak,
  weeklyGoalKm,
  weeklyMinutes,
} from '../../store';
import { formatDurationShort } from '../../utils/formatters';

export const ProfileProgress: React.FC<{
  activities: LoggedActivity[];
  goalKm: number;
  onChangeGoalKm: (updater: (prev: number) => number) => void;
  goalPaused: boolean;
  onToggleGoalPaused: () => void;
  restWeekUsed: boolean;
  onToggleRestWeek: () => void;
  onViewAnalytics: () => void;
}> = ({
  activities,
  goalKm,
  onChangeGoalKm,
  goalPaused,
  onToggleGoalPaused,
  restWeekUsed,
  onToggleRestWeek,
  onViewAnalytics,
}) => {
  const now = useMemo(() => new Date(), [activities]);
  const weekBars = useMemo(() => weeklyMinutes(activities, now), [activities, now]);
  const weekSessions = useMemo(
    () => sessionsThisWeek(activities, now),
    [activities, now]
  );
  const { completedKm, pct } = useMemo(
    () => weeklyGoalKm(activities, goalKm, now),
    [activities, goalKm, now]
  );
  const days28 = useMemo(() => heatmap28d(activities, now), [activities, now]);
  const streakDays = useMemo(() => streak(activities, now), [activities, now]);

  const activeWeeks = useMemo(() => {
    let count = 0;
    for (let w = 0; w < 4; w++) {
      const slice = days28.slice(w * 7, w * 7 + 7);
      if (slice.some((d) => d.sessions > 0)) count += 1;
    }
    return count;
  }, [days28]);

  const totalWeekMins = weekBars.reduce((sum, b) => sum + b.mins, 0);
  const totalWeekSeconds = weekSessions.reduce((sum, a) => sum + a.elapsedS, 0);

  return (
    <>
      {/* Summary + Single Analytics Entry */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-card font-bold text-ink">Progress Summary</h2>
            <p className="text-[11px] text-muted">
              Current week snapshot · {completedKm.toFixed(1)} / {goalKm} km ({pct}%)
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<BarChart3 className="w-4 h-4 text-accent" />}
            onClick={onViewAnalytics}
          >
            View analytics
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <StatTile label="Sessions" value={weekSessions.length} tone="accent" />
          <StatTile
            label="Time"
            value={totalWeekSeconds > 0 ? formatDurationShort(totalWeekSeconds) : `${totalWeekMins}m`}
            tone="info"
          />
          <StatTile label="Streak" value={`${streakDays}d`} tone="success" />
        </div>
      </Card>

      {/* Weekly Rhythm (Forgiving Streak) */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-accent" />
            <h3 className="text-card font-bold text-ink">Weekly Rhythm</h3>
          </div>
          <span className="font-mono-num text-[13px] font-extrabold text-ink">
            {activeWeeks} / 4 weeks
          </span>
        </div>
        <p className="text-body-sm text-muted">
          1+ qualifying session (60s+) Mon–Sun. One rest week per quarter keeps your rhythm intact.
        </p>
        <Button variant="secondary" fullWidth onClick={onToggleRestWeek}>
          {restWeekUsed
            ? '✓ Rest week active (Rhythm protected)'
            : 'Use Quarterly Rest Week'}
        </Button>
      </Card>

      {/* Goals with Pause/Resume & >=44px controls */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-accent" />
            <h3 className="text-card font-bold text-ink">Weekly Distance Goal</h3>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={
              goalPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />
            }
            onClick={onToggleGoalPaused}
          >
            {goalPaused ? 'Resume' : 'Pause'}
          </Button>
        </div>
        <div className="flex items-center justify-between text-body">
          <span className="text-muted">Target</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeGoalKm((g) => Math.max(5, g - 5))}
              aria-label="Decrease weekly goal by 5 km"
              className="w-11 h-11 rounded-xl bg-elevated border border-border font-bold text-ink flex items-center justify-center cursor-pointer hover:bg-active"
            >
              -
            </button>
            <span className="font-mono-num font-bold text-ink min-w-[60px] text-center">
              {goalKm} km
            </span>
            <button
              type="button"
              onClick={() => onChangeGoalKm((g) => Math.min(150, g + 5))}
              aria-label="Increase weekly goal by 5 km"
              className="w-11 h-11 rounded-xl bg-elevated border border-border font-bold text-ink flex items-center justify-center cursor-pointer hover:bg-active"
            >
              +
            </button>
          </div>
        </div>
      </Card>
    </>
  );
};
