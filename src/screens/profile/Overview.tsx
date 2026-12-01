import React, { useMemo } from 'react';
import { Calendar, Sparkles } from 'lucide-react';
import { LoggedActivity } from '../../types';
import { Button, Card } from '../../components/ui';
import { heatmap28d, sessionsThisWeek, streak, weeklyGoalKm } from '../../store';
import { formatDurationShort } from '../../utils/formatters';

export const ProfileOverview: React.FC<{
  activities: LoggedActivity[];
  goalKm: number;
  goalPaused: boolean;
  onPlanGoal: () => void;
}> = ({ activities, goalKm, goalPaused, onPlanGoal }) => {
  const now = useMemo(() => new Date(), [activities]);
  const weekSessions = useMemo(
    () => sessionsThisWeek(activities, now),
    [activities, now]
  );
  const { completedKm, pct } = useMemo(
    () => weeklyGoalKm(activities, goalKm, now),
    [activities, goalKm, now]
  );
  const days28 = useMemo(() => heatmap28d(activities, now), [activities, now]);
  const currentStreak = useMemo(() => streak(activities, now), [activities, now]);

  const weekTimeS = weekSessions.reduce((sum, a) => sum + a.elapsedS, 0);
  const remainingKm = Math.max(0, +(goalKm - completedKm).toFixed(1));

  return (
    <>
      {/* This Week Card */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-section font-bold text-ink">This Week</h2>
            <p className="text-[11px] text-muted">
              {goalPaused
                ? 'Goal paused (no penalty)'
                : `Weekly goal: ${goalKm} km`}
            </p>
          </div>
          <span className="font-mono-num text-[14px] font-extrabold text-accent">
            {pct}%
          </span>
        </div>

        <div className="h-2 w-full rounded-full bg-elevated overflow-hidden">
          <div
            className="h-full rounded-full bg-accent transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1 text-center">
          <div>
            <div className="font-mono-num text-[16px] font-extrabold text-ink">
              {weekSessions.length}
            </div>
            <div className="text-[10.5px] text-muted">This Week</div>
          </div>
          <div>
            <div className="font-mono-num text-[16px] font-extrabold text-ink">
              {completedKm.toFixed(1)} km
            </div>
            <div className="text-[10.5px] text-muted">Distance</div>
          </div>
          <div>
            <div className="font-mono-num text-[16px] font-extrabold text-ink">
              {formatDurationShort(weekTimeS)}
            </div>
            <div className="text-[10.5px] text-muted">Time</div>
          </div>
        </div>
      </Card>

      {/* Next Milestone */}
      <Card variant="elevated" className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-micro font-bold uppercase text-accent">
            Next Milestone
          </div>
          <div className="text-[14.5px] font-bold text-ink mt-0.5">
            {remainingKm > 0
              ? `${remainingKm} km to your ${goalKm} km week`
              : `${goalKm} km weekly goal reached`}
          </div>
          <p className="text-[11.5px] text-muted mt-0.5">
            {remainingKm > 0
              ? 'One steady session moves you closer to your target.'
              : 'Great consistency — keep your recovery and fuel dialed in.'}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={onPlanGoal} className="shrink-0">
          Plan it
        </Button>
      </Card>

      {/* Story Insight */}
      <Card className="space-y-2">
        <div className="flex items-center gap-1.5 text-micro font-bold uppercase text-accent">
          <Sparkles className="w-3.5 h-3.5" />
          Story Insight
        </div>
        <p className="text-body text-ink leading-relaxed">
          {weekSessions.length > 0
            ? `You have logged ${weekSessions.length} ${
                weekSessions.length === 1 ? 'session' : 'sessions'
              } this week (${formatDurationShort(weekTimeS)} total) with a ${currentStreak}-day active streak.`
            : 'No sessions logged yet this week. One 20-minute movement session starts your weekly rhythm.'}
        </p>
      </Card>

      {/* 28-Day Activity Map */}
      <Card className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-card font-bold text-ink flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-accent" />
            28-Day Activity Map
          </h3>
          <span className="text-[11px] text-muted">Last 4 weeks</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {days28.map((d, idx) => (
            <div
              key={d.dateKey}
              title={`${d.dateKey}: ${d.minutes} min (${d.sessions} sessions)`}
              className={`h-7 rounded-md flex items-center justify-center text-[10px] font-mono-num ${
                d.level === 0
                  ? 'bg-elevated text-muted'
                  : d.level === 1
                  ? 'bg-accent/25 text-ink'
                  : d.level === 2
                  ? 'bg-accent/60 text-on-accent'
                  : 'bg-accent text-on-accent font-bold'
              }`}
            >
              {idx + 1}
            </div>
          ))}
        </div>
      </Card>
    </>
  );
};
