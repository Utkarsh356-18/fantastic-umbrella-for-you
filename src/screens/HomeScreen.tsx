import React, { useState } from 'react';
import { Bell, MessageCircle, Plus, Search, SlidersHorizontal } from 'lucide-react';
import {
  EmptyState,
  ErrorBanner,
  OverflowMenu,
  ScreenHeader,
  ToastBanner,
  useToast,
} from '../components/ui';
import { GuidedWorkout, LoggedActivity, ScreenStateMode } from '../types';
import { CaughtUp } from './home/CaughtUp';
import { FeedList } from './home/FeedList';
import { FeedSettingsSheet } from './home/FeedSettingsSheet';
import { HomeTopPopovers } from './home/HomeTopPopovers';
import { MomentsRow } from './home/MomentsRow';
import { PostComposer } from './home/PostComposer';
import { TodayStrip } from './home/TodayStrip';
import { useHomeFeed } from './home/useHomeFeed';

export interface HomeScreenProps {
  activities: LoggedActivity[];
  onOpenActivity: (a: LoggedActivity) => void;
  onOpenDm: () => void;
  onStartWorkout?: () => void;
  onSaveGuidedWorkout?: (workout: GuidedWorkout) => void;
  onOpenDiscoverSessions?: () => void;
  under18?: boolean;
  stateMode?: ScreenStateMode;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  activities,
  onOpenActivity,
  onOpenDm,
  onStartWorkout,
  onSaveGuidedWorkout,
  onOpenDiscoverSessions,
  under18 = false,
  stateMode = 'normal',
}) => {
  const { toast, showToast, dismissToast } = useToast();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);

  const feed = useHomeFeed(activities, searchQuery);
  const handleStart = () => (onStartWorkout ? onStartWorkout() : showToast('Opening Workout...'));

  const headerRight = (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => setSearchOpen((v) => !v)}
        aria-label="Search Home"
        aria-expanded={searchOpen}
        className="min-h-[44px] min-w-[44px] rounded-full bg-elevated border border-border text-ink hover:bg-active inline-flex items-center justify-center cursor-pointer"
      >
        <Search className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => setNotificationsOpen((v) => !v)}
        aria-label="Notifications"
        aria-expanded={notificationsOpen}
        className="min-h-[44px] min-w-[44px] rounded-full bg-elevated border border-border text-ink hover:bg-active inline-flex items-center justify-center cursor-pointer relative"
      >
        <Bell className="w-4 h-4" />
        <span className="w-2 h-2 rounded-full bg-accent absolute top-2.5 right-2.5" />
      </button>
      <OverflowMenu
        ariaLabel="Home options"
        items={[
          {
            id: 'settings',
            label: 'Feed settings',
            icon: <SlidersHorizontal className="w-4 h-4" />,
            onSelect: () => setSettingsOpen(true),
          },
          {
            id: 'dm',
            label: 'Messages',
            icon: <MessageCircle className="w-4 h-4" />,
            onSelect: onOpenDm,
          },
        ]}
      />
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-canvas relative">
      <ToastBanner toast={toast} onDismiss={dismissToast} />
      <ScreenHeader title="Home" rightSlot={headerRight} />
      <HomeTopPopovers
        searchOpen={searchOpen}
        searchQuery={searchQuery}
        onChangeSearch={setSearchQuery}
        notificationsOpen={notificationsOpen}
        onCloseNotifications={() => setNotificationsOpen(false)}
      />

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4 pb-20">
        {stateMode === 'loading' ? (
          <div className="space-y-3" aria-busy="true" aria-label="Loading Home feed">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 rounded-2xl bg-surface border border-border animate-pulse" />
            ))}
          </div>
        ) : stateMode === 'error' ? (
          <ErrorBanner
            title="Could not load Home feed"
            message="Check your connection and try again."
            onRetry={() => showToast('Refreshed Home feed')}
          />
        ) : stateMode === 'empty' ? (
          <EmptyState
            title="Your feed is quiet"
            description="Follow friends in Discover or log a workout to see updates here."
            action={{ label: 'Start Workout', onClick: handleStart }}
          />
        ) : (
          <>
            <TodayStrip
              collapsed={feed.todayCollapsed}
              onToggleCollapse={() => feed.setTodayCollapsed((v) => !v)}
              openLoopDismissed={feed.openLoopDismissed}
              openLoopMoved={feed.openLoopMoved}
              onMoveOpenLoop={() => {
                feed.setOpenLoopMoved(true);
                showToast('Moved to Today’s Plan', { tone: 'success' });
              }}
              onDismissOpenLoop={() => feed.setOpenLoopDismissed(true)}
              onStartWorkout={handleStart}
            />
            <MomentsRow
              moments={feed.moments}
              onSendKudos={(m) => {
                feed.sendMomentKudos(m.id);
                showToast(`Sent kudos to ${m.name}`, { tone: 'success' });
              }}
            />
            <FeedList
              posts={feed.allPosts}
              feedOrder={feed.feedOrder}
              onChangeFeedOrder={feed.setFeedOrder}
              latestActivity={activities[0]}
              dataSaver={feed.dataSaver}
              mutePrBadges={feed.mutePrBadges}
              onOpenActivity={onOpenActivity}
              onSaveGuidedWorkout={onSaveGuidedWorkout}
              onOpenDiscoverSessions={onOpenDiscoverSessions}
              onToggleKudos={feed.toggleKudos}
              onAddComment={feed.addComment}
              onToggleThreadMute={feed.toggleThreadMute}
              onVotePoll={feed.votePoll}
              onMarkSaved={feed.markSaved}
              onShowToast={(msg, tone) => showToast(msg, { tone })}
              onResetFilters={searchQuery ? () => setSearchQuery('') : undefined}
            />
            <CaughtUp kudosSentCount={feed.kudosSentCount} onStartWorkout={handleStart} />
          </>
        )}
      </div>

      <button
        type="button"
        onClick={() => setComposerOpen(true)}
        aria-label="Create post"
        className="min-h-[44px] absolute bottom-4 right-4 z-30 px-4 py-2.5 rounded-full bg-accent hover:bg-accent-hover text-on-accent text-body-sm font-bold shadow-lg inline-flex items-center gap-1.5 cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        Post
      </button>

      <FeedSettingsSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        dataSaver={feed.dataSaver}
        onChangeDataSaver={feed.setDataSaver}
        mutePrBadges={feed.mutePrBadges}
        onChangeMutePrBadges={feed.setMutePrBadges}
      />

      <PostComposer
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        under18={under18}
        onPublish={feed.addPost}
        onShowToast={(msg, tone) => showToast(msg, { tone })}
      />
    </div>
  );
};
