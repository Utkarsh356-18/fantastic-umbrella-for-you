import React from 'react';
import {
  Briefcase,
  HeartHandshake,
  MessageCircle,
  Search,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { OverflowMenu, ToastBanner } from '../components/ui';
import { DiscoverBody } from './discover/DiscoverBody';
import { DiscoverModals } from './discover/DiscoverModals';
import { useDiscoverState } from './discover/useDiscoverState';

export interface DiscoverScreenProps {
  under18?: boolean;
  onOpenDm?: () => void;
  stateMode?: 'default' | 'loading' | 'empty' | 'error';
}

const SPACES = [
  { id: 'for_you', label: 'For You', icon: Sparkles },
  { id: 'friends', label: 'Friends', icon: HeartHandshake },
  { id: 'collaborate', label: 'Collaborate', icon: Briefcase },
  { id: 'communities', label: 'Groups', icon: Users },
] as const;

export const DiscoverScreen: React.FC<DiscoverScreenProps> = ({
  under18 = false,
  onOpenDm,
  stateMode = 'default',
}) => {
  const state = useDiscoverState(under18);

  return (
    <div className="flex flex-col h-full bg-canvas text-ink relative">
      <header className="px-4 pt-3 pb-2.5 bg-surface border-b border-border shrink-0 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-title font-extrabold tracking-tight text-ink">Discover</h1>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => state.setSearchOpen((v) => !v)}
              className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                state.searchOpen
                  ? 'bg-active text-ink border-accent'
                  : 'bg-elevated text-ink border-border hover:bg-active'
              }`}
              aria-label="Search Discover"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenDm?.()}
              className="w-11 h-11 rounded-full bg-elevated text-ink border border-border hover:bg-active transition-colors cursor-pointer relative flex items-center justify-center"
              aria-label="Direct Messages"
            >
              <MessageCircle className="w-4 h-4" />
              {state.unreadTotal > 0 && (
                <span className="w-2 h-2 rounded-full bg-accent absolute top-2.5 right-2.5" />
              )}
            </button>
            <OverflowMenu
              ariaLabel="Discover options"
              items={[
                {
                  id: 'safety',
                  label: 'Safety & Verification',
                  icon: <Shield className="w-4 h-4" />,
                  onSelect: () => state.setSafetyOpen(true),
                },
                {
                  id: 'filters',
                  label: 'Filters & Privacy',
                  icon: <SlidersHorizontal className="w-4 h-4" />,
                  onSelect: () => state.setFiltersOpen(true),
                },
              ]}
            />
          </div>
        </div>

        {state.searchOpen && (
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              value={state.searchQuery}
              onChange={(e) => state.setSearchQuery(e.target.value)}
              placeholder="Search people, sessions, asks, or communities..."
              aria-label="Search Discover"
              className="w-full min-h-[44px] pl-8 pr-10 py-2 rounded-xl bg-elevated border border-border text-body-sm text-ink placeholder:text-muted focus:outline-none focus:border-accent"
            />
            {state.searchQuery && (
              <button
                type="button"
                onClick={() => state.setSearchQuery('')}
                className="w-11 h-11 absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center text-muted hover:text-ink cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-4 gap-1 bg-elevated p-1 rounded-xl border border-border">
          {SPACES.map((tab) => {
            const active = state.space === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => state.setSpace(tab.id)}
                className={`min-h-[44px] py-1.5 px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                  active
                    ? 'bg-surface text-ink border border-border'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-accent' : ''}`} />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 pb-6">
        <DiscoverBody state={state} stateMode={stateMode} />
      </div>

      <DiscoverModals state={state} />
      <ToastBanner toast={state.toast} onDismiss={state.dismissToast} />
    </div>
  );
};
