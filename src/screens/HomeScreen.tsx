import React, { useMemo, useState } from 'react';
import { Bell, MessageCircle, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  Card,
  EmptyState,
  ErrorBanner,
  OverflowMenu,
  ScreenHeader,
  ToastBanner,
  useToast,
} from '../components/ui';
import { useBlocks, useUser } from '../store';
import { GuidedWorkout, LoggedActivity, ScreenStateMode } from '../types';
import { formatDuration } from '../utils/formatters';
import { usePersistedState } from '../utils/storage';
import { CaughtUp } from './home/CaughtUp';
import { FeedList } from './home/FeedList';
import { FeedSettingsSheet } from './home/FeedSettingsSheet';
import { MomentsRow } from './home/MomentsRow';
import { PostComposer } from './home/PostComposer';
import { TodayStrip } from './home/TodayStrip';
import {
  FeedOrder,
  FeedPost,
  INITIAL_MOMENTS,
  INITIAL_POSTS,
  MomentPerson,
} from './home/types';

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
  const { user } = useUser();
  const { isBlocked, isMuted, mutedSports } = useBlocks();
  const { toast, showToast, dismissToast } = useToast();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);

  const [feedOrder, setFeedOrder] = usePersistedState<FeedOrder>('home_feed_order', 'personalized');
  const [dataSaver, setDataSaver] = usePersistedState<boolean>('home_data_saver', true);
  const [mutePrBadges, setMutePrBadges] = usePersistedState<boolean>('home_mute_pr', false);
  const [todayCollapsed, setTodayCollapsed] = usePersistedState<boolean>('home_today_collapsed', false);
  const [openLoopDismissed, setOpenLoopDismissed] = usePersistedState<boolean>('home_open_loop_dismissed', false);
  const [openLoopMoved, setOpenLoopMoved] = usePersistedState<boolean>('home_open_loop_moved', false);
  const [moments, setMoments] = usePersistedState<MomentPerson[]>('home_moments', INITIAL_MOMENTS);
  const [posts, setPosts] = usePersistedState<FeedPost[]>('home_posts', INITIAL_POSTS);

  const allPosts = useMemo(() => {
    const ownLatest = activities[0];
    const ownPost: FeedPost[] = ownLatest
      ? [
          {
            id: `own_${ownLatest.id}`,
            authorId: user.id,
            authorName: user.name,
            authorInitials: user.name.slice(0, 1).toUpperCase() || 'Y',
            isOwn: true,
            timeLabel: 'Today',
            timestampMs: new Date(ownLatest.startedAt).getTime() || Date.now(),
            privacy: ownLatest.privacy,
            kind: 'activity',
            sport: ownLatest.sportId === 'strength' ? 'Weight Training' : 'Run',
            title: ownLatest.title,
            note: ownLatest.description || 'Logged via Quick Record.',
            reason: 'Your recent activity',
            stats: [
              ...(ownLatest.distanceKm > 0
                ? [{ label: 'Distance', value: `${ownLatest.distanceKm.toFixed(1)} km` }]
                : []),
              { label: 'Duration', value: formatDuration(ownLatest.elapsedS) },
            ],
            kudosByMe: false,
            kudosCount: 4,
            kudosNamed: ['Meera', 'Rohan'],
            comments: [],
          },
        ]
      : [];

    const combined = [...ownPost, ...posts].filter((p) => {
      if (isBlocked(p.authorId) || isMuted(p.authorId)) return false;
      if (mutedSports.includes(p.sport)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!`${p.authorName} ${p.title} ${p.sport} ${p.note || ''}`.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });

    if (feedOrder === 'latest') {
      return [...combined].sort((a, b) => b.timestampMs - a.timestampMs);
    }
    return [...combined].sort((a, b) => {
      const favDiff = (b.isFavourite ? 1 : 0) - (a.isFavourite ? 1 : 0);
      return favDiff !== 0 ? favDiff : b.timestampMs - a.timestampMs;
    });
  }, [activities, posts, user.id, user.name, isBlocked, isMuted, mutedSports, searchQuery, feedOrder]);

  const kudosSentCount = useMemo(
    () => allPosts.filter((p) => p.kudosByMe).length + moments.filter((m) => m.kudosSent).length,
    [allPosts, moments]
  );

  const handleStart = () =>
    onStartWorkout ? onStartWorkout() : showToast('Opening Workout...');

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

      {searchOpen && (
        <div className="px-4 py-2 bg-surface border-b border-border shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search friends, workouts, sports..."
              aria-label="Search Home feed"
              className="w-full min-h-[44px] pl-9 pr-10 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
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
              onClick={() => setNotificationsOpen(false)}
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
              collapsed={todayCollapsed}
              onToggleCollapse={() => setTodayCollapsed((v) => !v)}
              openLoopDismissed={openLoopDismissed}
              openLoopMoved={openLoopMoved}
              onMoveOpenLoop={() => {
                setOpenLoopMoved(true);
                showToast('Moved to Today’s Plan', { tone: 'success' });
              }}
              onDismissOpenLoop={() => setOpenLoopDismissed(true)}
              onStartWorkout={handleStart}
            />

            <MomentsRow
              moments={moments}
              onSendKudos={(m) => {
                setMoments((prev) =>
                  prev.map((item) => (item.id === m.id ? { ...item, kudosSent: true } : item))
                );
                showToast(`Sent kudos to ${m.name}`, { tone: 'success' });
              }}
            />

            <FeedList
              posts={allPosts}
              feedOrder={feedOrder}
              onChangeFeedOrder={setFeedOrder}
              latestActivity={activities[0]}
              dataSaver={dataSaver}
              mutePrBadges={mutePrBadges}
              onOpenActivity={onOpenActivity}
              onSaveGuidedWorkout={onSaveGuidedWorkout}
              onOpenDiscoverSessions={onOpenDiscoverSessions}
              onToggleKudos={(postId) =>
                setPosts((prev) =>
                  prev.map((p) =>
                    p.id === postId
                      ? {
                          ...p,
                          kudosByMe: !p.kudosByMe,
                          kudosCount: p.kudosByMe ? Math.max(0, p.kudosCount - 1) : p.kudosCount + 1,
                        }
                      : p
                  )
                )
              }
              onAddComment={(postId, text, isOffline) =>
                setPosts((prev) =>
                  prev.map((p) =>
                    p.id === postId
                      ? {
                          ...p,
                          comments: [
                            ...p.comments,
                            {
                              id: `c_${Date.now()}`,
                              author: user.name,
                              text,
                              time: isOffline ? 'Queued' : 'Just now',
                              pendingSync: isOffline,
                            },
                          ],
                        }
                      : p
                  )
                )
              }
              onToggleThreadMute={(postId) =>
                setPosts((prev) =>
                  prev.map((p) => (p.id === postId ? { ...p, threadMuted: !p.threadMuted } : p))
                )
              }
              onVotePoll={(postId, optionId) =>
                setPosts((prev) =>
                  prev.map((p) =>
                    p.id === postId && p.pollOptions && !p.votedOptionId
                      ? {
                          ...p,
                          votedOptionId: optionId,
                          pollOptions: p.pollOptions.map((o) =>
                            o.id === optionId ? { ...o, votes: o.votes + 1 } : o
                          ),
                        }
                      : p
                  )
                )
              }
              onMarkSaved={(postId) =>
                setPosts((prev) =>
                  prev.map((item) => (item.id === postId ? { ...item, saved: true } : item))
                )
              }
              onShowToast={(msg, tone) => showToast(msg, { tone })}
              onResetFilters={searchQuery ? () => setSearchQuery('') : undefined}
            />

            <CaughtUp kudosSentCount={kudosSentCount} onStartWorkout={handleStart} />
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
        dataSaver={dataSaver}
        onChangeDataSaver={setDataSaver}
        mutePrBadges={mutePrBadges}
        onChangeMutePrBadges={setMutePrBadges}
      />

      <PostComposer
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        under18={under18}
        onPublish={(newPost) => setPosts((prev) => [newPost, ...prev])}
        onShowToast={(msg, tone) => showToast(msg, { tone })}
      />
    </div>
  );
};
