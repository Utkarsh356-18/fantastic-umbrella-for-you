import React, { useMemo, useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import { LoggedActivity } from '../../types';
import { SPORTS } from '../../data/mockData';
import { SportIcon } from '../../components/SportIcon';
import { EmptyState, Pill } from '../../components/ui';
import { formatActivityDate, formatDurationShort } from '../../utils/formatters';

const SPORT_FILTERS = ['All', 'run', 'weight_training', 'ride'] as const;

export const ProfileActivities: React.FC<{
  activities: LoggedActivity[];
  onOpenActivity: (a: LoggedActivity) => void;
}> = ({ activities, onOpenActivity }) => {
  const [actQuery, setActQuery] = useState('');
  const [sportFilter, setSportFilter] = useState<string>('All');
  const now = useMemo(() => new Date(), [activities]);

  const filteredActivities = useMemo(
    () =>
      activities
        .filter((a) => (sportFilter === 'All' ? true : a.sportId === sportFilter))
        .filter((a) =>
          a.title.toLowerCase().includes(actQuery.trim().toLowerCase())
        ),
    [activities, sportFilter, actQuery]
  );

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={actQuery}
          onChange={(e) => setActQuery(e.target.value)}
          placeholder="Search activities..."
          aria-label="Search activities"
          className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl bg-surface border border-border text-body text-ink"
        />
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {SPORT_FILTERS.map((sp) => (
          <Pill
            key={sp}
            active={sportFilter === sp}
            onClick={() => setSportFilter(sp)}
            className="shrink-0"
          >
            {sp === 'All'
              ? 'All Sports'
              : SPORTS.find((s) => s.id === sp)?.name ?? sp}
          </Pill>
        ))}
      </div>

      {filteredActivities.length === 0 ? (
        <EmptyState
          title="No matching activities"
          description="Try clearing your search or choosing another sport filter."
          action={
            actQuery || sportFilter !== 'All'
              ? {
                  label: 'Reset Filters',
                  onClick: () => {
                    setActQuery('');
                    setSportFilter('All');
                  },
                }
              : undefined
          }
        />
      ) : (
        <div className="space-y-2">
          {filteredActivities.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => onOpenActivity(a)}
              className="w-full min-h-[56px] bg-surface rounded-xl border border-border p-3.5 flex items-center justify-between text-left hover:border-active cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-ink text-canvas flex items-center justify-center shrink-0">
                  <SportIcon sportId={a.sportId} className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-bold text-ink truncate">
                    {a.title}
                  </div>
                  <div className="text-[11px] text-muted font-mono-num">
                    {formatActivityDate(a.startedAt, now)} ·{' '}
                    {formatDurationShort(a.elapsedS)}
                    {a.distanceKm > 0 ? ` · ${a.distanceKm.toFixed(1)} km` : ''}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-muted shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
