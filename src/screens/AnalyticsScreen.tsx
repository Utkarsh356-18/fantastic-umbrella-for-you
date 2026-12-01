import React, { useMemo, useState } from 'react';
import {
  Activity,
  ChevronRight,
} from 'lucide-react';
import { LoggedActivity, ScreenStateMode } from '../types';
import { SPORTS } from '../data/mockData';
import { SportIcon } from '../components/SportIcon';
import {
  Card,
  EmptyState,
  ErrorBanner,
  Pill,
  ScreenHeader,
  StatTile,
} from '../components/ui';
import { heatmap28d, sessionsThisWeek, weeklyMinutes } from '../store';
import {
  computeStrengthTotals,
  formatActivityDate,
  formatDurationShort,
  migrateLegacyStartedAt,
} from '../utils/formatters';

type AnalyticsPeriod = 'Today' | 'Week' | 'Month';

const DAY_MS = 86400000;

function toLocalDayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const AnalyticsScreen: React.FC<{
  activities: LoggedActivity[];
  onBack: () => void;
  onOpenActivity: (a: LoggedActivity) => void;
  stateMode?: ScreenStateMode;
  onRetryState?: () => void;
}> = ({
  activities,
  onBack,
  onOpenActivity,
  stateMode = 'normal',
  onRetryState,
}) => {
  const [period, setPeriod] = useState<AnalyticsPeriod>('Week');

  const now = useMemo(() => new Date(), [activities]);
  const todayKey = useMemo(() => toLocalDayKey(now), [now]);

  const filtered = useMemo(() => {
    if (stateMode === 'empty') return [];

    if (period === 'Today') {
      return activities.filter((a) => {
        const d = new Date(migrateLegacyStartedAt(a.startedAt, now));
        return toLocalDayKey(d) === todayKey;
      });
    }

    if (period === 'Week') {
      return sessionsThisWeek(activities, now);
    }

    // Month: rolling 30-day window ending today
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();
    return activities.filter((a) => {
      const d = new Date(migrateLegacyStartedAt(a.startedAt, now));
      const startOfTarget = new Date(
        d.getFullYear(),
        d.getMonth(),
        d.getDate()
      ).getTime();
      const diffDays = Math.round((startOfToday - startOfTarget) / DAY_MS);
      return diffDays >= 0 && diffDays < 30;
    });
  }, [activities, now, period, stateMode, todayKey]);

  const totalSessions = filtered.length;
  const totalSeconds = filtered.reduce((s, a) => s + a.elapsedS, 0);
  const totalDistanceKm = filtered.reduce((s, a) => s + a.distanceKm, 0);
  const totalCalories = filtered.reduce((s, a) => s + a.calories, 0);
  const totalVolumeKg = filtered.reduce((s, a) => {
    if (!a.exercises || a.exercises.length === 0) return s;
    return s + computeStrengthTotals(a.exercises, 'kg').totalVolumeKg;
  }, 0);

  const bySport = useMemo(
    () =>
      filtered.reduce<Record<string, { count: number; secs: number }>>(
        (acc, a) => {
          const cur = acc[a.sportId] ?? { count: 0, secs: 0 };
          acc[a.sportId] = {
            count: cur.count + 1,
            secs: cur.secs + a.elapsedS,
          };
          return acc;
        },
        {}
      ),
    [filtered]
  );

  const chartBars = useMemo(() => {
    if (stateMode === 'empty') {
      if (period === 'Today') {
        return [
          { label: 'Morning', mins: 0 },
          { label: 'Midday', mins: 0 },
          { label: 'Evening', mins: 0 },
        ];
      }
      if (period === 'Week') {
        return weeklyMinutes([], now).map((d) => ({ label: d.label, mins: 0 }));
      }
      return [
        { label: 'Wk 1', mins: 0 },
        { label: 'Wk 2', mins: 0 },
        { label: 'Wk 3', mins: 0 },
        { label: 'Wk 4', mins: 0 },
      ];
    }

    if (period === 'Today') {
      const buckets = { Morning: 0, Midday: 0, Evening: 0 };
      for (const a of filtered) {
        const hour = new Date(migrateLegacyStartedAt(a.startedAt, now)).getHours();
        const mins = Math.round(a.elapsedS / 60);
        if (hour < 12) buckets.Morning += mins;
        else if (hour < 17) buckets.Midday += mins;
        else buckets.Evening += mins;
      }
      return [
        { label: 'Morning', mins: buckets.Morning },
        { label: 'Midday', mins: buckets.Midday },
        { label: 'Evening', mins: buckets.Evening },
      ];
    }

    if (period === 'Week') {
      return weeklyMinutes(activities, now).map((d) => ({
        label: d.label,
        mins: d.mins,
      }));
    }

    const days28 = heatmap28d(activities, now);
    return [0, 1, 2, 3].map((wkIdx) => {
      const slice = days28.slice(wkIdx * 7, wkIdx * 7 + 7);
      const mins = slice.reduce((sum, d) => sum + d.minutes, 0);
      return { label: `Wk ${wkIdx + 1}`, mins };
    });
  }, [activities, filtered, now, period, stateMode]);

  const maxBar = Math.max(30, ...chartBars.map((b) => b.mins));
  const chartTotalMins = chartBars.reduce((s, b) => s + b.mins, 0);

  return (
    <div className="flex flex-col h-full bg-canvas">
      <ScreenHeader title="Activity Analytics" onBack={onBack} />

      {/* Period Switcher */}
      <div className="px-4 py-2.5 bg-surface border-b border-border shrink-0">
        <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="Analytics period">
          {(['Today', 'Week', 'Month'] as AnalyticsPeriod[]).map((p) => (
            <Pill
              key={p}
              active={period === p}
              onClick={() => setPeriod(p)}
              className="justify-center w-full"
            >
              {p}
            </Pill>
          ))}
        </div>
      </div>

      {/* Scrollable Analytics Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4 pb-6">
        {stateMode === 'error' && (
          <ErrorBanner
            title="Could not load analytics"
            message="Check your connection or retry syncing local workout history."
            onRetry={onRetryState}
          />
        )}

        {stateMode === 'loading' ? (
          <div className="space-y-4" aria-busy="true" aria-label="Loading analytics">
            <div className="grid grid-cols-2 gap-2.5">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-24 rounded-2xl bg-surface border border-border animate-pulse"
                />
              ))}
            </div>
            <div className="h-44 rounded-2xl bg-surface border border-border animate-pulse" />
            <div className="h-32 rounded-2xl bg-surface border border-border animate-pulse" />
          </div>
        ) : stateMode === 'empty' || (activities.length === 0 && filtered.length === 0) ? (
          <EmptyState
            icon={<Activity className="w-5 h-5" />}
            title="No workouts logged yet"
            description="Record a cardio or strength session to unlock real-time weekly trends and sport breakdowns."
            action={{ label: 'Back to Workout', onClick: onBack }}
          />
        ) : (
          <>
            {/* KPI Summary Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <StatTile
                label="Workouts"
                value={totalSessions}
                hint={`${period} sessions`}
                tone="accent"
              />
              <StatTile
                label="Active Time"
                value={totalSeconds > 0 ? formatDurationShort(totalSeconds) : '0 min'}
                hint="Total duration"
                tone="info"
              />
              <StatTile
                label="Distance"
                value={totalDistanceKm.toFixed(1)}
                unit="km"
                hint="GPS activities"
                tone="success"
              />
              <StatTile
                label="Energy"
                value={totalCalories}
                unit="kcal"
                hint={
                  totalVolumeKg > 0
                    ? `${totalVolumeKg.toLocaleString()} kg lifted`
                    : 'Estimated burn'
                }
              />
            </div>

            {/* Training Minutes Bar Chart */}
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-card font-bold text-ink">Training Minutes</h2>
                  <p className="text-[11px] text-muted">{period} activity distribution</p>
                </div>
                <span className="font-mono-num text-[12px] font-bold text-accent">
                  {chartTotalMins} min
                </span>
              </div>

              <div className="flex items-end justify-between gap-2 h-32 pt-2">
                {chartBars.map((bar) => {
                  const heightPct = Math.round((bar.mins / maxBar) * 100);
                  return (
                    <div
                      key={bar.label}
                      className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                    >
                      <span className="font-mono-num text-[10px] font-bold text-muted">
                        {bar.mins > 0 ? bar.mins : ''}
                      </span>
                      <div className="w-full max-w-7 bg-elevated rounded-t-lg h-20 flex items-end overflow-hidden">
                        <div
                          className="w-full bg-accent rounded-t-lg transition-all duration-300"
                          style={{
                            height: `${Math.max(bar.mins > 0 ? 12 : 0, heightPct)}%`,
                          }}
                        />
                      </div>
                      <span className="text-[10.5px] font-semibold text-muted">
                        {bar.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Sport Breakdown */}
            <Card className="space-y-3">
              <h2 className="text-card font-bold text-ink">By Sport</h2>
              {Object.keys(bySport).length === 0 ? (
                <p className="text-body-sm text-muted">
                  No activities logged in {period.toLowerCase()} yet. Start a workout to see stats here.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {Object.entries(bySport).map(([sportId, data]) => {
                    const sp = SPORTS.find((s) => s.id === sportId) ?? SPORTS[0];
                    return (
                      <div
                        key={sportId}
                        className="flex items-center justify-between text-body"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-elevated border border-border flex items-center justify-center">
                            <SportIcon sportId={sportId} className="w-4 h-4 text-ink" />
                          </div>
                          <div>
                            <div className="font-bold text-ink">{sp.name}</div>
                            <div className="text-[11px] text-muted">
                              {data.count} {data.count === 1 ? 'session' : 'sessions'}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono-num font-bold text-ink">
                          {formatDurationShort(data.secs)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            {/* Matching Sessions List */}
            {filtered.length > 0 && (
              <section className="space-y-2">
                <h2 className="text-micro font-bold uppercase text-muted">
                  Sessions ({filtered.length})
                </h2>
                {filtered.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => onOpenActivity(a)}
                    className="w-full min-h-[52px] bg-surface rounded-xl border border-border p-3 flex items-center justify-between text-left hover:border-active cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <SportIcon
                        sportId={a.sportId}
                        className="w-4 h-4 text-accent shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-bold text-ink truncate">
                          {a.title}
                        </div>
                        <div className="text-[11px] text-muted font-mono-num">
                          {formatActivityDate(a.startedAt, now)} ·{' '}
                          {formatDurationShort(a.elapsedS)}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted shrink-0" />
                  </button>
                ))}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};
