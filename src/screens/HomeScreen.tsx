import React, { useMemo, useState } from 'react';
import {
  Search,
  Bell,
  MessageCircle,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Play,
  Heart,
  Bookmark,
  Users,
  Share2,
  Plus,
  X,
  CheckCircle2,
  Sparkles,
  Flame,
  Info,
  Volume2,
  VolumeX,
  ShieldCheck,
  Flag,
  Ban,
  EyeOff,
  Lock,
  Dumbbell,
  Utensils,
  Award,
  Video,
  FileText,
  Clock,
} from 'lucide-react';
import { GuidedWorkout, LoggedActivity } from '../types';
import { formatDuration } from '../utils/formatters';
import { readStoredJson, usePersistedState, writeStoredJson } from '../utils/storage';

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

type FeedOrder = 'personalized' | 'latest';
type PostKind = 'activity' | 'workout' | 'video' | 'text' | 'achievement' | 'fuel';
type PrivacyScope = 'Everyone' | 'Followers' | 'Only me';

interface CommentItem {
  id: string;
  author: string;
  text: string;
  time: string;
}

interface FeedPost {
  id: string;
  authorId: string;
  authorName: string;
  authorInitials: string;
  isOwn?: boolean;
  isFavourite?: boolean;
  verifiedCoach?: boolean;
  timeLabel: string;
  timestampMs: number;
  privacy: PrivacyScope;
  kind: PostKind;
  sport: string;
  title: string;
  note?: string;
  reason: string;
  stats?: { label: string; value: string }[];
  exercises?: { name: string; sets: string }[];
  videoDurationSec?: number;
  videoCaption?: string;
  pollOptions?: { id: string; label: string; votes: number }[];
  votedOptionId?: string;
  prBadge?: string;
  kudosByMe: boolean;
  kudosCount: number;
  kudosNamed: string[];
  comments: CommentItem[];
  saved?: boolean;
  threadMuted?: boolean;
}

interface MomentPerson {
  id: string;
  name: string;
  initials: string;
  sport: string;
  summary: string;
  justFinished: boolean;
  isFavourite?: boolean;
  kudosSent: boolean;
  postId: string;
}

/* -------------------------------------------------------------------------- */
/* INITIAL DATA                                                               */
/* -------------------------------------------------------------------------- */

const INITIAL_MOMENTS: MomentPerson[] = [
  {
    id: 'mom_1',
    name: 'Meera',
    initials: 'M',
    sport: 'Run',
    summary: '6.2 km Easy Loop · Koregaon Park',
    justFinished: true,
    isFavourite: true,
    kudosSent: false,
    postId: 'post_meera_1',
  },
  {
    id: 'mom_2',
    name: 'Rohan',
    initials: 'R',
    sport: 'Weight Training',
    summary: 'Upper Body Push · 48 min',
    justFinished: true,
    isFavourite: true,
    kudosSent: false,
    postId: 'post_rohan_1',
  },
  {
    id: 'mom_3',
    name: 'Priya',
    initials: 'P',
    sport: 'Walk',
    summary: '4.1 km Morning Park Walk',
    justFinished: false,
    kudosSent: true,
    postId: 'post_priya_1',
  },
  {
    id: 'mom_4',
    name: 'Sana',
    initials: 'S',
    sport: 'Nutrition',
    summary: '25g Protein Paneer Bowl',
    justFinished: false,
    kudosSent: false,
    postId: 'post_sana_1',
  },
];

const INITIAL_POSTS: FeedPost[] = [
  {
    id: 'post_meera_1',
    authorId: 'u_meera',
    authorName: 'Meera K.',
    authorInitials: 'M',
    isFavourite: true,
    timeLabel: 'Just finished · 18m ago',
    timestampMs: Date.now() - 18 * 60000,
    privacy: 'Followers',
    kind: 'activity',
    sport: 'Run',
    title: 'Saturday 6 km Koregaon Park Loop',
    note: 'Kept effort conversational and relaxed — legs felt springy after yesterday’s rest day.',
    reason: 'Favourite friend · Just finished in your sport (Run)',
    stats: [
      { label: 'Distance', value: '6.2 km' },
      { label: 'Time', value: '35:10' },
      { label: 'Pace', value: '5:40 /km' },
    ],
    prBadge: 'Best 5K Split this month',
    kudosByMe: false,
    kudosCount: 12,
    kudosNamed: ['Rohan', 'Priya'],
    comments: [
      { id: 'c1', author: 'Rohan', text: 'Smooth pacing! Same loop next Saturday?', time: '10m ago' },
    ],
  },
  {
    id: 'post_rohan_1',
    authorId: 'u_rohan',
    authorName: 'Rohan S.',
    authorInitials: 'R',
    isFavourite: true,
    timeLabel: '1h ago',
    timestampMs: Date.now() - 60 * 60000,
    privacy: 'Everyone',
    kind: 'workout',
    sport: 'Weight Training',
    title: 'Upper Body & Core (45 min)',
    note: 'Focused on controlled 3-second eccentrics. Tap Save workout to copy sets into My Workouts.',
    reason: 'Matches your Weight Training focus · Favourite friend',
    exercises: [
      { name: 'Incline Dumbbell Press', sets: '3 × 10 @ 22.5 kg' },
      { name: 'Chest-Supported Row', sets: '3 × 12 @ 45 kg' },
      { name: 'Dead Bug + Pallof Press', sets: '3 × 12 / side' },
    ],
    kudosByMe: false,
    kudosCount: 9,
    kudosNamed: ['Meera', 'Aman'],
    comments: [],
  },
  {
    id: 'post_coach_1',
    authorId: 'u_coach',
    authorName: 'Coach Vikram',
    authorInitials: 'V',
    verifiedCoach: true,
    timeLabel: '3h ago',
    timestampMs: Date.now() - 3 * 3600000,
    privacy: 'Everyone',
    kind: 'video',
    sport: 'Mobility',
    title: '60-Second Ankle & Hip Opener Before You Run',
    videoDurationSec: 58,
    videoCaption: '“Two slow ankle rocks per side before your first km saves your calves.”',
    reason: 'Relevant to your Saturday running rhythm',
    kudosByMe: true,
    kudosCount: 30,
    kudosNamed: ['Meera', 'Sana'],
    comments: [],
  },
  {
    id: 'post_sana_1',
    authorId: 'u_sana',
    authorName: 'Sana M.',
    authorInitials: 'S',
    timeLabel: '5h ago',
    timestampMs: Date.now() - 5 * 3600000,
    privacy: 'Followers',
    kind: 'text',
    sport: 'Cooking',
    title: 'Quick 20-min Sunday cook-along — which one should we make?',
    note: 'Keeping it simple, budget-friendly, and 25g+ protein.',
    reason: 'From your Vegetarian Muscle & Home Cooking community',
    pollOptions: [
      { id: 'opt_1', label: 'Spiced Paneer & Quinoa Bowl', votes: 14 },
      { id: 'opt_2', label: 'Crispy Chickpea & Curd Wrap', votes: 9 },
    ],
    kudosByMe: false,
    kudosCount: 6,
    kudosNamed: ['Priya'],
    comments: [],
  },
];

/* -------------------------------------------------------------------------- */
/* HOME SCREEN COMPONENT                                                      */
/* -------------------------------------------------------------------------- */

export const HomeScreen: React.FC<{
  activities: LoggedActivity[];
  onOpenActivity: (a: LoggedActivity) => void;
  onOpenDm: () => void;
  onStartWorkout?: () => void;
  onSaveGuidedWorkout?: (workout: GuidedWorkout) => void;
  onOpenDiscoverSessions?: () => void;
  under18?: boolean;
}> = ({
  activities,
  onOpenActivity,
  onOpenDm,
  onStartWorkout,
  onSaveGuidedWorkout,
  onOpenDiscoverSessions,
  under18 = false,
}) => {
  // Top bar & controls
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [feedOrder, setFeedOrder] = usePersistedState<FeedOrder>('home_feed_order', 'personalized');
  const [dataSaver, setDataSaver] = usePersistedState<boolean>('home_data_saver', true);
  const [mutePrBadges, setMutePrBadges] = usePersistedState<boolean>('home_mute_pr', false);
  const [mutedSports, setMutedSports] = usePersistedState<string[]>('home_muted_sports', []);
  const [mutedAuthors, setMutedAuthors] = usePersistedState<string[]>('home_muted_authors', []);
  const [blockedAuthors, setBlockedAuthors] = usePersistedState<string[]>('home_blocked_authors', []);

  // Today strip (FR-T1: collapsible)
  const [todayCollapsed, setTodayCollapsed] = usePersistedState<boolean>('home_today_collapsed', false);
  const [openLoopDismissed, setOpenLoopDismissed] = usePersistedState<boolean>('home_open_loop_dismissed', false);
  const [openLoopMoved, setOpenLoopMoved] = usePersistedState<boolean>('home_open_loop_moved', false);

  // Feed & Moments state
  const [moments, setMoments] = usePersistedState<MomentPerson[]>('home_moments', INITIAL_MOMENTS);
  const [posts, setPosts] = usePersistedState<FeedPost[]>('home_posts', INITIAL_POSTS);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [whyOpenId, setWhyOpenId] = useState<string | null>(null);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [videoMuted, setVideoMuted] = useState(true);

  // Composer Modal (7.6)
  const [composerOpen, setComposerOpen] = useState(false);
  const [compKind, setCompKind] = useState<'workout' | 'video' | 'text'>('text');
  const [compTitle, setCompTitle] = useState('');
  const [compNote, setCompNote] = useState('');
  const [compPrivacy, setCompPrivacy] = useState<PrivacyScope>(under18 ? 'Followers' : 'Everyone');

  // Toast
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  // Merge user's latest logged activity as an own post at top if present
  const allPosts = useMemo(() => {
    const ownLatest = activities[0];
    const ownPost: FeedPost[] = ownLatest
      ? [
          {
            id: `own_${ownLatest.id}`,
            authorId: 'u_you',
            authorName: 'You',
            authorInitials: 'Y',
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
              ...(ownLatest.distanceKm > 0 ? [{ label: 'Distance', value: `${ownLatest.distanceKm.toFixed(1)} km` }] : []),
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
      if (blockedAuthors.includes(p.authorId) || mutedAuthors.includes(p.authorId)) return false;
      if (mutedSports.includes(p.sport)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!`${p.authorName} ${p.title} ${p.sport} ${p.note || ''}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });

    if (feedOrder === 'latest') {
      return [...combined].sort((a, b) => b.timestampMs - a.timestampMs);
    }
    // Personalized: favourites near top, then recency
    return [...combined].sort((a, b) => {
      const favDiff = (b.isFavourite ? 1 : 0) - (a.isFavourite ? 1 : 0);
      if (favDiff !== 0) return favDiff;
      return b.timestampMs - a.timestampMs;
    });
  }, [activities, posts, blockedAuthors, mutedAuthors, mutedSports, searchQuery, feedOrder]);

  const kudosSentCount = useMemo(
    () => allPosts.filter((p) => p.kudosByMe).length + moments.filter((m) => m.kudosSent).length,
    [allPosts, moments]
  );

  const handleToggleKudos = (postId: string) => {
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
  };

  const handleAddComment = (postId: string, presetText?: string) => {
    const text = (presetText ?? commentInputs[postId] ?? '').trim();
    if (!text) return;
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [...p.comments, { id: `c_${Date.now()}`, author: 'You', text, time: 'Just now' }],
            }
          : p
      )
    );
    if (!presetText) {
      setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    }
  };

  const handleVotePoll = (postId: string, optionId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId || !p.pollOptions || p.votedOptionId) return p;
        return {
          ...p,
          votedOptionId: optionId,
          pollOptions: p.pollOptions.map((o) => (o.id === optionId ? { ...o, votes: o.votes + 1 } : o)),
        };
      })
    );
  };

  const handlePublishPost = () => {
    if (!compTitle.trim()) return;
    if (under18 && compKind === 'video' && compPrivacy === 'Everyone') {
      showToast('Under-18 accounts cannot post public videos.');
      return;
    }
    const newPost: FeedPost = {
      id: `post_user_${Date.now()}`,
      authorId: 'u_you',
      authorName: 'You',
      authorInitials: 'Y',
      isOwn: true,
      timeLabel: 'Just now',
      timestampMs: Date.now(),
      privacy: under18 && compPrivacy === 'Everyone' ? 'Followers' : compPrivacy,
      kind: compKind,
      sport: compKind === 'workout' ? 'Weight Training' : 'General',
      title: compTitle.trim(),
      note: compNote.trim() || undefined,
      reason: 'Posted by you',
      ...(compKind === 'workout'
        ? { exercises: [{ name: 'Goblet Squat', sets: '3 × 10' }, { name: 'Push-Ups', sets: '3 × 12' }] }
        : {}),
      ...(compKind === 'video'
        ? { videoDurationSec: 45, videoCaption: compNote.trim() || 'Form check clip (≤90s)' }
        : {}),
      kudosByMe: false,
      kudosCount: 0,
      kudosNamed: [],
      comments: [],
    };
    setPosts((prev) => [newPost, ...prev]);
    setComposerOpen(false);
    setCompTitle('');
    setCompNote('');
    showToast('Published to Home');
  };

  return (
    <div className="flex flex-col h-full bg-[#0D0E10] relative">
      {/* Toast */}
      {toast && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 rounded-full bg-[#ECE7DF] text-[#0D0E10] text-[12px] font-semibold shadow-lg whitespace-nowrap">
          {toast}
        </div>
      )}

      {/* Top Bar */}
      <header className="px-4 pt-3 pb-2.5 bg-[#16171B] border-b border-[#2A2B31] shrink-0 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-[20px] font-extrabold tracking-tight text-[#ECE7DF]">Home</h1>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2 rounded-full bg-[#1F2025] border border-[#2A2B31] text-[#ECE7DF] hover:bg-[#2A2B31] cursor-pointer"
              aria-label="Search Home"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              onClick={() => setNotificationsOpen((v) => !v)}
              className="p-2 rounded-full bg-[#1F2025] border border-[#2A2B31] text-[#ECE7DF] hover:bg-[#2A2B31] cursor-pointer relative"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="w-2 h-2 rounded-full bg-[#F0A31A] absolute top-1.5 right-1.5" />
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#A39D93] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search friends, workouts, sports..."
              className="w-full pl-8 pr-8 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px] focus:outline-none focus:border-[#0D0E10]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A39D93]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </header>

      {/* Batched Notifications Popover (Section 8: quiet hours, capped) */}
      {notificationsOpen && (
        <div className="mx-4 mt-2 bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3 shadow-md space-y-2 shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#A39D93]">
              Capped Notifications (Quiet hours 10 PM–7 AM)
            </span>
            <button onClick={() => setNotificationsOpen(false)} className="text-[#A39D93]">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="text-[12px] bg-[#1F2025] rounded-xl p-2.5 text-[#ECE7DF]">
            <b>Meera</b> finished a 6.2 km run. Send kudos?
          </div>
          <div className="text-[12px] bg-[#1F2025] rounded-xl p-2.5 text-[#ECE7DF]">
            <b>Rohan and 2 others</b> gave you kudos today.
          </div>
        </div>
      )}

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4 pb-20">
        {/* 1. TODAY STRIP (Collapsible, calm colours, max 4 items — FR-T1..FR-T3) */}
        <section className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3.5 shadow-[0_1px_2px_rgba(15,20,25,0.04)] space-y-2.5">
          <button
            onClick={() => setTodayCollapsed((v) => !v)}
            className="w-full flex items-center justify-between text-left cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#ECE7DF]">
                Today
              </span>
              <span className="text-[11px] font-semibold text-[#8DAA91]">
                2 of 3 sessions · 4-wk rhythm
              </span>
            </div>
            {todayCollapsed ? (
              <ChevronDown className="w-4 h-4 text-[#A39D93]" />
            ) : (
              <ChevronUp className="w-4 h-4 text-[#A39D93]" />
            )}
          </button>

          {!todayCollapsed && (
            <div className="space-y-2 pt-0.5">
              {/* Plan + Weekly Ring */}
              <div className="flex items-center justify-between gap-3 bg-[#1F2025] rounded-xl p-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[#A39D93]">Today’s Plan</div>
                  <div className="text-[13px] font-extrabold text-[#ECE7DF] truncate">
                    {openLoopMoved ? '20-Min Mobility & Easy Run' : 'Evening Upper & Core (25 min)'}
                  </div>
                  <div className="text-[11px] text-[#A39D93] mt-0.5">
                    Fuel brief: 25g protein + slow carbs 90m prior
                  </div>
                </div>
                <button
                  onClick={() => (onStartWorkout ? onStartWorkout() : showToast('Opening Workout...'))}
                  className="px-3.5 py-2 rounded-xl bg-[#F0A31A] text-[#0D0E10] text-[12px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Start
                </button>
              </div>

              {/* Zeigarnik Open Loop (calm, easy dismiss, zero guilt) */}
              {!openLoopDismissed && !openLoopMoved && (
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-[#2A2B31] bg-[#16171B] text-[11px]">
                  <span className="text-[#A39D93]">
                    Yesterday’s mobility plan is open. Move it to today?
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => {
                        setOpenLoopMoved(true);
                        showToast('Moved to Today’s Plan');
                      }}
                      className="font-bold text-[#F0A31A] cursor-pointer"
                    >
                      Move
                    </button>
                    <button
                      onClick={() => setOpenLoopDismissed(true)}
                      className="text-[#A39D93] cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* 2. MOMENTS ROW (Close friends who finished recently — FR-M1) */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#A39D93]">
              Recent Moments
            </span>
            <span className="text-[10px] text-[#A39D93]">Tap to cheer in 1 tap</span>
          </div>
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
            {moments.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setMoments((prev) =>
                    prev.map((item) => (item.id === m.id ? { ...item, kudosSent: true } : item))
                  );
                  showToast(`Sent kudos to ${m.name} (${m.summary})`);
                }}
                className="flex flex-col items-center gap-1 shrink-0 w-16 cursor-pointer group"
              >
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center font-extrabold text-[14px] relative transition-transform group-active:scale-95 ${
                    m.kudosSent
                      ? 'bg-[#1F2025] text-[#A39D93] border border-[#2A2B31]'
                      : 'bg-[#2A2B31] text-[#ECE7DF] ring-2 ring-[#F0A31A] ring-offset-2'
                  }`}
                >
                  {m.initials}
                  {m.justFinished && !m.kudosSent && (
                    <span className="absolute -bottom-1 px-1.5 py-0.2 rounded-full bg-[#F0A31A] text-[#0D0E10] text-[8px] font-bold">
                      Just now
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-semibold text-[#ECE7DF] truncate w-full text-center">
                  {m.name}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 3. FEED ORDER TOGGLE */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 bg-[#16171B] p-1 rounded-xl border border-[#2A2B31]">
            <button
              onClick={() => setFeedOrder('personalized')}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                feedOrder === 'personalized' ? 'bg-[#2A2B31] text-[#ECE7DF]' : 'text-[#A39D93]'
              }`}
            >
              Personalized
            </button>
            <button
              onClick={() => setFeedOrder('latest')}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                feedOrder === 'latest' ? 'bg-[#2A2B31] text-[#ECE7DF]' : 'text-[#A39D93]'
              }`}
            >
              Latest
            </button>
          </div>
          <span className="text-[11px] text-[#A39D93]">Favourites pinned near top</span>
        </div>

        {/* 4. FEED POST CARDS */}
        <div className="space-y-3.5">
          {allPosts.map((post) => {
            const totalVotes = post.pollOptions
              ? post.pollOptions.reduce((sum, o) => sum + o.votes, 0)
              : 0;

            return (
              <article
                key={post.id}
                className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-3 shadow-[0_1px_2px_rgba(15,20,25,0.04)]"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#ECE7DF] text-[#0D0E10] font-bold text-[13px] flex items-center justify-center shrink-0">
                      {post.authorInitials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[13px] font-extrabold text-[#ECE7DF]">
                          {post.authorName}
                        </span>
                        {post.verifiedCoach && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#8DAA91]/10 text-[#8DAA91]">
                            Verified Coach
                          </span>
                        )}
                        {post.privacy !== 'Everyone' && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-[#1F2025] border border-[#2A2B31] text-[#A39D93]">
                            {post.privacy}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#A39D93]">
                        {post.timeLabel} · {post.sport}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setWhyOpenId(whyOpenId === post.id ? null : post.id)}
                      className="p-1.5 rounded-full text-[#A39D93] hover:bg-[#1F2025] cursor-pointer"
                      title="Why am I seeing this?"
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>
                    {!post.isOwn && (
                      <button
                        onClick={() => {
                          setBlockedAuthors((prev) => [...prev, post.authorId]);
                          showToast(`Blocked ${post.authorName}`);
                        }}
                        className="p-1.5 rounded-full text-[#A39D93] hover:text-[#EF4444] hover:bg-[#1F2025] cursor-pointer"
                        title="Block user"
                      >
                        <Ban className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* FR-R4: Why am I seeing this? */}
                {whyOpenId === post.id && (
                  <div className="bg-[#1F2025] rounded-xl px-3 py-2 text-[11px] text-[#A39D93] flex items-center justify-between gap-2">
                    <span>
                      <b className="text-[#ECE7DF]">Why you’re seeing this:</b> {post.reason}
                    </span>
                    {!post.isOwn && (
                      <button
                        onClick={() => {
                          setMutedSports((prev) => [...prev, post.sport]);
                          showToast(`Muted ${post.sport} posts`);
                        }}
                        className="font-bold text-[#F0A31A] shrink-0 cursor-pointer"
                      >
                        Mute {post.sport}
                      </button>
                    )}
                  </div>
                )}

                {/* Title & Note (tapping own activity opens full Activity Detail S12) */}
                <div
                  onClick={() => {
                    if (post.isOwn && activities[0]) {
                      onOpenActivity(activities[0]);
                    }
                  }}
                  className={post.isOwn && activities[0] ? 'cursor-pointer hover:opacity-80' : ''}
                >
                  <h3 className="text-[14px] font-extrabold text-[#ECE7DF]">{post.title}</h3>
                  {post.note && <p className="text-[12px] text-[#A39D93] mt-1 leading-relaxed">{post.note}</p>}
                </div>

                {/* PR Badge (respects mutePrBadges) */}
                {post.prBadge && !mutePrBadges && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F0A31A]/10 border border-[#F0A31A]/25 text-[11px] font-bold text-[#F0A31A]">
                    <Award className="w-3.5 h-3.5" />
                    {post.prBadge}
                  </div>
                )}

                {/* Activity Stats */}
                {post.stats && post.stats.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 bg-[#1F2025] rounded-xl p-2.5">
                    {post.stats.map((s) => (
                      <div key={s.label}>
                        <div className="text-[10px] text-[#A39D93]">{s.label}</div>
                        <div className="text-[13px] font-extrabold text-[#ECE7DF] tabular-nums">{s.value}</div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Structured Workout Post + Save Workout */}
                {post.exercises && (
                  <div className="bg-[#1F2025] rounded-xl p-3 space-y-1.5">
                    {post.exercises.map((ex, idx) => (
                      <div key={idx} className="flex items-center justify-between text-[12px]">
                        <span className="font-semibold text-[#ECE7DF]">{ex.name}</span>
                        <span className="text-[#A39D93] tabular-nums">{ex.sets}</span>
                      </div>
                    ))}
                    <button
                      onClick={() => {
                        setPosts((prev) =>
                          prev.map((item) => (item.id === post.id ? { ...item, saved: true } : item))
                        );
                        if (onSaveGuidedWorkout && post.exercises) {
                          onSaveGuidedWorkout({
                            id: `saved_${post.id}`,
                            title: post.title,
                            sportId: 'weight_training',
                            difficulty: 'Steady',
                            estDurationMin: 45,
                            purpose: post.note || 'Saved from Home feed',
                            whyText: `Saved from ${post.authorName}'s workout post on Home.`,
                            rating: null,
                            steps: post.exercises.map((ex, i) => ({
                              id: `st_${post.id}_${i}`,
                              type: 'Main Set',
                              title: ex.name,
                              duration: '12:00',
                              target: ex.sets,
                            })),
                          });
                        }
                        showToast('Saved to Workout Hub!');
                      }}
                      className={`w-full mt-2 py-2 rounded-xl text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                        post.saved
                          ? 'bg-[#8DAA91]/10 text-[#8DAA91] border border-[#8DAA91]/30'
                          : 'bg-[#2A2B31] text-[#ECE7DF]'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      {post.saved ? 'Saved in My Workouts ✓' : 'Save this workout'}
                    </button>
                  </div>
                )}

                {/* Video Post (FR-V1..FR-V3: Captions on, data saver, max 3 loops) */}
                {post.kind === 'video' && (
                  <div className="bg-[#2A2B31] text-[#ECE7DF] rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between text-[10px] text-[#A39D93]">
                      <span>
                        {post.verifiedCoach
                          ? 'Verified Coach · ≤90s'
                          : 'Shared by a member, not coaching advice'}
                      </span>
                      <span>
                        {dataSaver ? 'Data Saver: Tap to play' : 'Autoplay (muted · max 3 loops)'}
                      </span>
                    </div>
                    <div className="py-5 text-center space-y-2">
                      <button
                        onClick={() =>
                          setPlayingVideoId(playingVideoId === post.id ? null : post.id)
                        }
                        className="w-12 h-12 rounded-full bg-[#F0A31A] text-[#0D0E10] flex items-center justify-center mx-auto cursor-pointer"
                      >
                        <Play className="w-5 h-5 fill-current" />
                      </button>
                      <div className="text-[12px] font-medium text-[#ECE7DF]">
                        {playingVideoId === post.id ? 'Playing (Muted · Captions On)' : `${post.videoDurationSec}s Form & Mobility Clip`}
                      </div>
                    </div>
                    {post.videoCaption && (
                      <div className="bg-black/40 rounded-xl px-3 py-2 text-[11px] text-[#ECE7DF] flex items-center justify-between gap-2">
                        <span>CC: {post.videoCaption}</span>
                        <button
                          onClick={() => setVideoMuted((v) => !v)}
                          className="text-[#ECE7DF]/80 shrink-0"
                        >
                          {videoMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Poll Post */}
                {post.pollOptions && (
                  <div className="space-y-1.5">
                    {post.pollOptions.map((opt) => {
                      const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                      const picked = post.votedOptionId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          onClick={() => handleVotePoll(post.id, opt.id)}
                          className={`w-full text-left px-3 py-2 rounded-xl border text-[12px] flex items-center justify-between cursor-pointer ${
                            picked
                              ? 'border-[#F0A31A] bg-[#F0A31A]/10 font-bold text-[#ECE7DF]'
                              : 'border-[#2A2B31] bg-[#1F2025] text-[#ECE7DF]'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {post.votedOptionId && (
                            <span className="text-[11px] font-bold text-[#A39D93] tabular-nums">{pct}%</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Kudos summary (Acceptance Criteria #4: Poster sees full count, viewers see names) */}
                <div className="text-[11px] text-[#A39D93]">
                  {post.isOwn
                    ? `${post.kudosCount} kudos received`
                    : `${post.kudosByMe ? 'You, ' : ''}${post.kudosNamed.join(', ')} and others cheered`}
                </div>

                {/* Reaction Bar */}
                <div className="flex items-center justify-between pt-2 border-t border-[#2A2B31]">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleKudos(post.id)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                        post.kudosByMe
                          ? 'bg-[#F0A31A]/10 text-[#F0A31A]'
                          : 'bg-[#1F2025] text-[#ECE7DF] hover:bg-[#2A2B31]'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${post.kudosByMe ? 'fill-current' : ''}`} />
                      Kudos
                    </button>
                    <button
                      onClick={() => setOpenCommentsId(openCommentsId === post.id ? null : post.id)}
                      className="px-3 py-1.5 rounded-full bg-[#1F2025] hover:bg-[#2A2B31] text-[11px] font-bold text-[#ECE7DF] flex items-center gap-1 cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      {post.comments.length > 0 ? post.comments.length : 'Comment'}
                    </button>
                  </div>
                  <button
                    onClick={() => {
                      const existing = readStoredJson<any[]>('discover_sessions', []);
                      const newSession = {
                        id: `ses_${Date.now()}`,
                        title: `${post.title} (With ${post.authorName})`,
                        type: post.sport === 'Weight Training' ? 'Gym' : post.sport === 'Cooking' ? 'Cook-along' : 'Run',
                        hostName: 'You',
                        place: 'Public Meetup Spot · Pune',
                        time: 'This Weekend · 7:00 AM',
                        capacity: 6,
                        attendees: 1,
                        joined: true,
                      };
                      writeStoredJson('discover_sessions', [newSession, ...existing]);
                      writeStoredJson('discover_space', 'friends');
                      writeStoredJson('discover_friends_mode', 'sessions');
                      if (onOpenDiscoverSessions) {
                        onOpenDiscoverSessions();
                      } else {
                        showToast(`Session created from ${post.authorName}'s post`);
                      }
                    }}
                    className="px-3 py-1.5 rounded-full bg-[#1F2025] hover:bg-[#2A2B31] text-[11px] font-bold text-[#ECE7DF] flex items-center gap-1 cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5 text-[#F0A31A]" />
                    Do it together
                  </button>
                </div>

                {/* Inline Comments & Quick Replies (FR-CM1: Leave thread without deleting comment) */}
                {openCommentsId === post.id && (
                  <div className="pt-2 space-y-2 border-t border-[#2A2B31]">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                        {['Nice pace!', 'Strong set!', 'Thanks!'].map((preset) => (
                          <button
                            key={preset}
                            onClick={() => handleAddComment(post.id, preset)}
                            className="px-2.5 py-1 rounded-full bg-[#1F2025] border border-[#2A2B31] text-[10px] font-semibold text-[#ECE7DF] shrink-0 cursor-pointer"
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={() => {
                          setPosts((prev) =>
                            prev.map((p) => (p.id === post.id ? { ...p, threadMuted: !p.threadMuted } : p))
                          );
                          showToast(post.threadMuted ? 'Thread notifications resumed' : 'Left thread (kept comments)');
                        }}
                        className="text-[10px] font-bold text-[#A39D93] shrink-0 cursor-pointer"
                      >
                        {post.threadMuted ? 'Muted ✓' : 'Leave thread'}
                      </button>
                    </div>

                    {post.comments.map((c) => (
                      <div key={c.id} className="text-[11px] bg-[#1F2025] rounded-xl px-3 py-2">
                        <span className="font-bold text-[#ECE7DF]">{c.author}: </span>
                        <span className="text-[#ECE7DF]">{c.text}</span>
                      </div>
                    ))}

                    <div className="flex items-center gap-1.5">
                      <input
                        value={commentInputs[post.id] || ''}
                        onChange={(e) =>
                          setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddComment(post.id);
                        }}
                        placeholder="Write a warm reply..."
                        className="flex-1 px-3 py-1.5 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[11px] focus:outline-none"
                      />
                      <button
                        onClick={() => handleAddComment(post.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#2A2B31] text-[#ECE7DF] text-[11px] font-bold cursor-pointer"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* 5. CAUGHT-UP SCREEN (FR-C1: No infinite scroll) */}
        <section className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-5 text-center space-y-2.5">
          <CheckCircle2 className="w-7 h-7 text-[#8DAA91] mx-auto" />
          <h2 className="text-[15px] font-extrabold text-[#ECE7DF]">You’re all caught up</h2>
          <p className="text-[12px] text-[#A39D93]">
            6 friends trained today · You sent {kudosSentCount} kudos.
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              onClick={() => (onStartWorkout ? onStartWorkout() : showToast('Starting Today’s Plan...'))}
              className="px-4 py-2 rounded-xl bg-[#F0A31A] text-[#0D0E10] text-[12px] font-bold cursor-pointer"
            >
              Start Today’s Plan
            </button>
          </div>
        </section>
      </div>

      {/* Floating + Post Button */}
      <button
        onClick={() => setComposerOpen(true)}
        className="absolute bottom-4 right-4 z-30 px-4 py-3 rounded-full bg-[#ECE7DF] hover:bg-[#2A2B31] text-[#0D0E10] text-[12px] font-bold shadow-lg flex items-center gap-1.5 cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        Post
      </button>

      {/* Feed Controls Modal (7.9) */}
      {controlsOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-[#16171B] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-extrabold text-[#ECE7DF]">Home Feed Controls</h3>
              <button onClick={() => setControlsOpen(false)} className="text-[#A39D93]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-[12px]">
              <label className="flex items-center justify-between">
                <span className="font-semibold text-[#ECE7DF]">Data-saver mode (no video autoplay)</span>
                <input type="checkbox" checked={dataSaver} onChange={(e) => setDataSaver(e.target.checked)} />
              </label>
              <label className="flex items-center justify-between">
                <span className="font-semibold text-[#ECE7DF]">Mute PR & achievement badges</span>
                <input type="checkbox" checked={mutePrBadges} onChange={(e) => setMutePrBadges(e.target.checked)} />
              </label>
              {mutedSports.length > 0 && (
                <div className="flex items-center justify-between bg-[#1F2025] p-2.5 rounded-xl">
                  <span className="text-[11px] text-[#A39D93]">Muted sports: {mutedSports.join(', ')}</span>
                  <button onClick={() => setMutedSports([])} className="text-[11px] font-bold text-[#F0A31A]">
                    Reset
                  </button>
                </div>
              )}
              {blockedAuthors.length > 0 && (
                <div className="flex items-center justify-between bg-[#1F2025] p-2.5 rounded-xl">
                  <span className="text-[11px] text-[#A39D93]">{blockedAuthors.length} user(s) blocked</span>
                  <button onClick={() => setBlockedAuthors([])} className="text-[11px] font-bold text-[#F0A31A]">
                    Unblock
                  </button>
                </div>
              )}
            </div>
            <button
              onClick={() => setControlsOpen(false)}
              className="w-full py-2.5 rounded-xl bg-[#2A2B31] text-[#ECE7DF] text-[12px] font-bold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Composer Modal (7.6) */}
      {composerOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-[#16171B] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-extrabold text-[#ECE7DF]">Share to Home</h3>
              <button onClick={() => setComposerOpen(false)} className="text-[#A39D93]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'text' as const, label: 'Note / Text', icon: FileText },
                { id: 'workout' as const, label: 'Workout', icon: Dumbbell },
                { id: 'video' as const, label: 'Video ≤90s', icon: Video },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setCompKind(t.id)}
                    className={`py-2 rounded-xl text-[11px] font-bold border flex items-center justify-center gap-1 cursor-pointer ${
                      compKind === t.id
                        ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                        : 'bg-[#1F2025] text-[#ECE7DF] border-[#2A2B31]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>
            <input
              value={compTitle}
              onChange={(e) => setCompTitle(e.target.value)}
              placeholder="Title (e.g., Morning 5 km Shakeout)"
              className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            />
            <textarea
              rows={3}
              value={compNote}
              onChange={(e) => setCompNote(e.target.value)}
              placeholder="How did it feel? (Drafts autosave)"
              className="w-full p-3 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            />
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-semibold text-[#A39D93]">Who can see it</span>
              <select
                value={compPrivacy}
                onChange={(e) => setCompPrivacy(e.target.value as PrivacyScope)}
                className="px-2.5 py-1.5 rounded-xl bg-[#1F2025] border border-[#2A2B31] font-bold text-[#ECE7DF]"
              >
                {!under18 && <option value="Everyone">Everyone</option>}
                <option value="Followers">Followers</option>
                <option value="Only me">Only me</option>
              </select>
            </div>
            <button
              onClick={handlePublishPost}
              className="w-full py-2.5 rounded-xl bg-[#F0A31A] text-[#0D0E10] text-[12px] font-bold cursor-pointer"
            >
              Post to Home
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
