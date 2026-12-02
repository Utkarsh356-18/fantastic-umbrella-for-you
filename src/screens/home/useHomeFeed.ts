import { useMemo } from 'react';
import { useBlocks, useUser } from '../../store';
import { LoggedActivity } from '../../types';
import { formatDuration } from '../../utils/formatters';
import { usePersistedState } from '../../utils/storage';
import {
  FeedOrder,
  FeedPost,
  INITIAL_MOMENTS,
  INITIAL_POSTS,
  MomentPerson,
} from './types';

export function useHomeFeed(activities: LoggedActivity[], searchQuery: string) {
  const { user } = useUser();
  const { isBlocked, isMuted, mutedSports } = useBlocks();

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
            timestampMs: (() => {
              const ms = new Date(ownLatest.startedAt).getTime();
              return Number.isFinite(ms) ? ms : 0;
            })(),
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

  const toggleKudos = (postId: string) =>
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
    );

  const addComment = (postId: string, text: string, isOffline: boolean) =>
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
    );

  const toggleThreadMute = (postId: string) =>
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, threadMuted: !p.threadMuted } : p))
    );

  const votePoll = (postId: string, optionId: string) =>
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
    );

  const markSaved = (postId: string) =>
    setPosts((prev) =>
      prev.map((item) => (item.id === postId ? { ...item, saved: true } : item))
    );

  const addPost = (newPost: FeedPost) => setPosts((prev) => [newPost, ...prev]);

  const sendMomentKudos = (momentId: string) =>
    setMoments((prev) =>
      prev.map((item) => (item.id === momentId ? { ...item, kudosSent: true } : item))
    );

  return {
    allPosts,
    kudosSentCount,
    feedOrder,
    setFeedOrder,
    dataSaver,
    setDataSaver,
    mutePrBadges,
    setMutePrBadges,
    todayCollapsed,
    setTodayCollapsed,
    openLoopDismissed,
    setOpenLoopDismissed,
    openLoopMoved,
    setOpenLoopMoved,
    moments,
    sendMomentKudos,
    toggleKudos,
    addComment,
    toggleThreadMute,
    votePoll,
    markSaved,
    addPost,
  };
}
