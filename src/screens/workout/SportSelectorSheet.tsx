import React, { useState } from 'react';
import { Check, Search } from 'lucide-react';
import { BottomSheet, Button, EmptyState, ErrorBanner } from '../../components/ui';
import { SportIcon } from '../../components/SportIcon';
import { SPORTS } from '../../data/mockData';
import type { ScreenStateMode, SportCategory, SportType } from '../../types';

export interface SportSelectorSheetProps {
  selectedSportId: string;
  onSelect: (sport: SportType) => void;
  onClose: () => void;
  stateMode: ScreenStateMode;
}

const SportRow: React.FC<{
  sport: SportType;
  selected: boolean;
  onSelect: (s: SportType) => void;
}> = ({ sport, selected, onSelect }) => (
  <button
    type="button"
    onClick={() => onSelect(sport)}
    className={`w-full min-h-[44px] flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors cursor-pointer ${
      selected ? 'bg-accent/12 text-accent' : 'hover:bg-elevated text-ink'
    }`}
  >
    <div className="flex items-center gap-3">
      <SportIcon sportId={sport.id} className="w-4.5 h-4.5" />
      <span className="text-[14px] font-semibold">{sport.name}</span>
      {!sport.isGps && (
        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-elevated text-muted">
          Timer
        </span>
      )}
    </div>
    {selected && <Check className="w-4 h-4" />}
  </button>
);

export const SportSelectorSheet: React.FC<SportSelectorSheetProps> = ({
  selectedSportId,
  onSelect,
  onClose,
  stateMode,
}) => {
  const [query, setQuery] = useState('');
  const [requestedSport, setRequestedSport] = useState(false);

  const filtered = SPORTS.filter((s) =>
    s.name.toLowerCase().includes(query.trim().toLowerCase())
  );
  const recent = filtered.filter((s) => s.recent);
  const categories: SportCategory[] = ['Outdoor', 'Indoor', 'Strength', 'Other'];

  return (
    <BottomSheet
      open
      onClose={onClose}
      title="Select Sport"
      maxHeightClass="max-h-[86%]"
    >
      <div className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setRequestedSport(false);
            }}
            placeholder="Search sports..."
            className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl bg-elevated border border-border text-[13px] text-ink focus:outline-none focus:border-accent"
          />
        </div>

        {stateMode === 'error' && (
          <ErrorBanner message="Sport catalogue offline — using bundled local list." />
        )}

        {stateMode === 'loading' ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-11 rounded-xl bg-elevated animate-pulse"
              />
            ))}
          </div>
        ) : stateMode === 'empty' || filtered.length === 0 ? (
          <div className="py-4 space-y-3">
            <EmptyState
              title="No sport found"
              description={`Couldn't find "${query || 'that sport'}" in the catalogue.`}
            />
            <div className="flex justify-center">
              {requestedSport ? (
                <span className="inline-flex items-center gap-1 text-[12px] font-bold text-success min-h-[44px]">
                  <Check className="w-4 h-4" /> Request submitted
                </span>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setRequestedSport(true)}
                >
                  Request a sport
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {recent.length > 0 && !query && (
              <div>
                <div className="text-micro font-bold uppercase text-muted mb-2">
                  Recent
                </div>
                <div className="space-y-1">
                  {recent.map((s) => (
                    <SportRow
                      key={`rec-${s.id}`}
                      sport={s}
                      selected={s.id === selectedSportId}
                      onSelect={onSelect}
                    />
                  ))}
                </div>
              </div>
            )}

            {categories.map((cat) => {
              const items = filtered.filter((s) => s.category === cat);
              if (items.length === 0) return null;
              return (
                <div key={cat}>
                  <div className="text-micro font-bold uppercase text-muted mb-2">
                    {cat}
                  </div>
                  <div className="space-y-1">
                    {items.map((s) => (
                      <SportRow
                        key={s.id}
                        sport={s}
                        selected={s.id === selectedSportId}
                        onSelect={onSelect}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
