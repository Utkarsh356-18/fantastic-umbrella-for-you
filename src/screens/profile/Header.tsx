import React from 'react';
import { Edit3, Lock, Settings, Share2 } from 'lucide-react';
import { Pill } from '../../components/ui';
import { useSocial, useUser } from '../../store';
import { PROFILE_CLUBS, PROFILE_TABS, ProfileSubTab } from './types';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'K';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export const ProfileHeader: React.FC<{
  subTab: ProfileSubTab;
  onSelectSubTab: (tab: ProfileSubTab) => void;
  activitiesCount: number;
  sessionsThisWeekCount: number;
  streakDays: number;
  onOpenEdit: () => void;
  onShare: () => void;
  onOpenSettings: () => void;
}> = ({
  subTab,
  onSelectSubTab,
  activitiesCount,
  sessionsThisWeekCount,
  streakDays,
  onOpenEdit,
  onShare,
  onOpenSettings,
}) => {
  const { user } = useUser();
  const { joinedClubs } = useSocial();

  const primaryClub = PROFILE_CLUBS.find((c) => joinedClubs.includes(c.id));
  const initials = getInitials(user.name);

  return (
    <div className="bg-surface border-b border-border shrink-0">
      <div className="px-4 pt-2 pb-1 flex items-center justify-between">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-body-sm font-bold text-muted truncate">
            {user.handle}
          </span>
          {user.visibility === 'Private' && (
            <Lock className="w-3.5 h-3.5 text-muted shrink-0" aria-label="Private profile" />
          )}
        </div>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={onOpenEdit}
            className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-elevated text-ink cursor-pointer"
            title="Edit profile"
            aria-label="Edit profile"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onShare}
            className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-elevated text-ink cursor-pointer"
            title="Share profile"
            aria-label="Share profile"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-elevated text-ink cursor-pointer"
            title="Privacy and settings"
            aria-label="Privacy and settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Identity Row */}
      <div className="px-4 pb-3 flex items-start gap-3.5">
        <div className="w-14 h-14 rounded-full bg-ink text-canvas text-[17px] font-extrabold flex items-center justify-center shrink-0">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-[18px] font-extrabold text-ink truncate">
              {user.name}
            </h1>
            {primaryClub && (
              <Pill tone="accent">{primaryClub.name.replace(' Club', '')}</Pill>
            )}
          </div>
          <p className="text-body-sm font-semibold text-ink mt-0.5 truncate">
            {user.tagline} · {user.city}
          </p>
          <div className="flex items-center gap-3 mt-1.5 text-[11.5px] text-muted tabular-nums">
            <span>
              <strong className="text-ink">{activitiesCount}</strong> Activities
            </span>
            <span>
              <strong className="text-ink">{sessionsThisWeekCount}</strong> This Week
            </span>
            <span>
              <strong className="text-ink">{streakDays}d</strong> Streak
            </span>
          </div>
        </div>
      </div>

      {/* 6 Sub-Tabs */}
      <div
        className="px-4 pb-2.5 flex gap-1.5 overflow-x-auto no-scrollbar"
        role="tablist"
        aria-label="Profile sections"
      >
        {PROFILE_TABS.map((t) => (
          <Pill
            key={t}
            active={subTab === t}
            onClick={() => onSelectSubTab(t)}
            className="shrink-0"
          >
            {t}
          </Pill>
        ))}
      </div>
    </div>
  );
};
