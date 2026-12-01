import React from 'react';
import { Search, X } from 'lucide-react';
import { Card } from '../../components/ui';

export interface HomeTopPopoversProps {
  searchOpen: boolean;
  searchQuery: string;
  onChangeSearch: (q: string) => void;
  notificationsOpen: boolean;
  onCloseNotifications: () => void;
}

export const HomeTopPopovers: React.FC<HomeTopPopoversProps> = ({
  searchOpen,
  searchQuery,
  onChangeSearch,
  notificationsOpen,
  onCloseNotifications,
}) => (
  <>
    {searchOpen && (
      <div className="px-4 py-2 bg-surface border-b border-border shrink-0">
        <div className="relative">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="Search friends, workouts, sports..."
            aria-label="Search Home feed"
            className="w-full min-h-[44px] pl-9 pr-10 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onChangeSearch('')}
              aria-label="Clear search"
              className="min-h-[44px] min-w-[44px] absolute right-0 top-1/2 -translate-y-1/2 inline-flex items-center justify-center text-muted hover:text-ink cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    )}

    {notificationsOpen && (
      <Card variant="surface" padding="sm" className="mx-4 mt-2 space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-micro font-bold uppercase text-muted">
            Capped Notifications (Quiet hours 10 PM–7 AM)
          </span>
          <button
            type="button"
            onClick={onCloseNotifications}
            aria-label="Close notifications"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-muted hover:text-ink cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="text-body-sm bg-elevated rounded-xl p-2.5 text-ink">
          <strong>Meera</strong> finished a 6.2 km run. Send kudos?
        </div>
      </Card>
    )}
  </>
);
