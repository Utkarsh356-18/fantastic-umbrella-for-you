import React, { useMemo, useState } from 'react';
import { User } from 'lucide-react';
import { LoggedActivity, ScreenStateMode } from '../types';
import { EmptyState, ErrorBanner, ToastBanner, useToast } from '../components/ui';
import { sessionsThisWeek, streak } from '../store';
import { ProfileHeader } from './profile/Header';
import { ProfileOverview } from './profile/Overview';
import { ProfileProgress } from './profile/Progress';
import { ProfileActivities } from './profile/Activities';
import { ProfileAchievements } from './profile/Achievements';
import { ProfileFuelSummary } from './profile/FuelSummary';
import { ProfilePeople } from './profile/People';
import { EditProfileSheet } from './profile/EditProfileSheet';
import { SettingsSheet } from './profile/SettingsSheet';
import { ProfileSubTab } from './profile/types';

export const ProfileScreen: React.FC<{
  activities: LoggedActivity[];
  onOpenActivity: (a: LoggedActivity) => void;
  onOpenFuelTab: () => void;
  onOpenAnalytics?: () => void;
  stateMode?: ScreenStateMode;
  onRetryState?: () => void;
}> = ({
  activities,
  onOpenActivity,
  onOpenFuelTab,
  onOpenAnalytics,
  stateMode = 'normal',
  onRetryState,
}) => {
  const [subTab, setSubTab] = useState<ProfileSubTab>('Overview');
  const [editOpen, setEditOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [goalPaused, setGoalPaused] = useState(false);
  const [goalKm, setGoalKm] = useState(25);
  const [restWeekUsed, setRestWeekUsed] = useState(false);
  const [segmentOptIn, setSegmentOptIn] = useState(true);

  const { toast, showToast, dismissToast } = useToast();

  const now = useMemo(() => new Date(), [activities]);
  const weekSessionsCount = useMemo(
    () => sessionsThisWeek(activities, now).length,
    [activities, now]
  );
  const streakDays = useMemo(() => streak(activities, now), [activities, now]);

  const effectiveActivities = stateMode === 'empty' ? [] : activities;

  const handleViewAnalytics = () => {
    if (onOpenAnalytics) {
      onOpenAnalytics();
    } else {
      showToast('Open Analytics from the Workout tab header', { tone: 'info' });
    }
  };

  return (
    <div className="relative flex flex-col h-full bg-canvas">
      <ProfileHeader
        subTab={subTab}
        onSelectSubTab={setSubTab}
        activitiesCount={effectiveActivities.length}
        sessionsThisWeekCount={stateMode === 'empty' ? 0 : weekSessionsCount}
        streakDays={stateMode === 'empty' ? 0 : streakDays}
        onOpenEdit={() => setEditOpen(true)}
        onShare={() =>
          showToast('Profile card copied (privacy settings applied)', {
            tone: 'success',
          })
        }
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4 pb-6">
        {stateMode === 'error' && (
          <ErrorBanner
            title="Could not sync profile"
            message="Some stats may be out of date. Retry to refresh your profile."
            onRetry={onRetryState}
          />
        )}

        {stateMode === 'loading' ? (
          <div className="space-y-4" aria-busy="true" aria-label="Loading profile">
            <div className="h-36 rounded-2xl bg-surface border border-border animate-pulse" />
            <div className="h-24 rounded-2xl bg-surface border border-border animate-pulse" />
            <div className="h-44 rounded-2xl bg-surface border border-border animate-pulse" />
          </div>
        ) : stateMode === 'empty' && subTab === 'Overview' ? (
          <EmptyState
            icon={<User className="w-5 h-5" />}
            title="No workouts recorded yet"
            description="Your weekly progress, streak, and 28-day heatmap will appear here after your first session."
          />
        ) : (
          <>
            {subTab === 'Overview' && (
              <ProfileOverview
                activities={effectiveActivities}
                goalKm={goalKm}
                goalPaused={goalPaused}
                onPlanGoal={() => setSubTab('Progress')}
              />
            )}

            {subTab === 'Progress' && (
              <ProfileProgress
                activities={effectiveActivities}
                goalKm={goalKm}
                onChangeGoalKm={setGoalKm}
                goalPaused={goalPaused}
                onToggleGoalPaused={() => setGoalPaused((p) => !p)}
                restWeekUsed={restWeekUsed}
                onToggleRestWeek={() => setRestWeekUsed((r) => !r)}
                onViewAnalytics={handleViewAnalytics}
              />
            )}

            {subTab === 'Activities' && (
              <ProfileActivities
                activities={effectiveActivities}
                onOpenActivity={onOpenActivity}
              />
            )}

            {subTab === 'Achievements' && (
              <ProfileAchievements
                segmentOptIn={segmentOptIn}
                onToggleSegmentOptIn={() => setSegmentOptIn((s) => !s)}
              />
            )}

            {subTab === 'Fuel' && (
              <ProfileFuelSummary onOpenFuelTab={onOpenFuelTab} />
            )}

            {subTab === 'People' && (
              <ProfilePeople
                onNotify={(msg) => showToast(msg, { tone: 'info' })}
              />
            )}
          </>
        )}
      </div>

      <EditProfileSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={() => showToast('Profile updated', { tone: 'success' })}
      />

      <SettingsSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      <ToastBanner toast={toast} onDismiss={dismissToast} />
    </div>
  );
};
