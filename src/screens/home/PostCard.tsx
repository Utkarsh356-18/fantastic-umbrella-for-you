import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Ban,
  Bookmark,
  ChevronDown,
  ChevronUp,
  EyeOff,
  Heart,
  Info,
  MessageCircle,
  Play,
  Square,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  Button,
  Card,
  OverflowMenu,
  OverflowMenuItem,
  Pill,
} from '../../components/ui';
import { useBlocks, useSocial, useUser } from '../../store';
import { GuidedWorkout, LoggedActivity, SocialSession } from '../../types';
import { FeedPost } from './types';

export interface PostCardProps {
  post: FeedPost;
  latestActivity?: LoggedActivity;
  dataSaver: boolean;
  mutePrBadges: boolean;
  onOpenActivity: (a: LoggedActivity) => void;
  onSaveGuidedWorkout?: (workout: GuidedWorkout) => void;
  onOpenDiscoverSessions?: () => void;
  onToggleKudos: (postId: string) => void;
  onAddComment: (postId: string, text: string, offline: boolean) => void;
  onToggleThreadMute: (postId: string) => void;
  onVotePoll: (postId: string, optionId: string) => void;
  onMarkSaved: (postId: string) => void;
  onShowToast: (msg: string, tone?: 'info' | 'success' | 'danger') => void;
}

function getOneLineSummary(post: FeedPost): string {
  if (post.stats && post.stats.length > 0) {
    return post.stats.map((s) => s.value).join(' · ');
  }
  if (post.exercises && post.exercises.length > 0) {
    return `${post.exercises.length} exercises · ${post.exercises[0].name}`;
  }
  if (post.kind === 'video') {
    return `${post.videoDurationSec ?? 45}s mobility & form preview`;
  }
  if (post.pollOptions && post.pollOptions.length > 0) {
    const total = post.pollOptions.reduce((sum, o) => sum + o.votes, 0);
    return `Poll · ${total} vote${total === 1 ? '' : 's'}`;
  }
  return post.note ?? post.sport;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  latestActivity,
  dataSaver,
  mutePrBadges,
  onOpenActivity,
  onSaveGuidedWorkout,
  onOpenDiscoverSessions,
  onToggleKudos,
  onAddComment,
  onToggleThreadMute,
  onVotePoll,
  onMarkSaved,
  onShowToast,
}) => {
  const { user, offline } = useUser();
  const { blockUser, muteUser, muteSport } = useBlocks();
  const { addSession } = useSocial();

  const [expanded, setExpanded] = useState(false);
  const [whyOpen, setWhyOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [playing, setPlaying] = useState<boolean>(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [loopCount, setLoopCount] = useState(0);
  const [prevDataSaver, setPrevDataSaver] = useState(dataSaver);
  const videoRef = useRef<HTMLVideoElement>(null);

  if (prevDataSaver !== dataSaver) {
    setPrevDataSaver(dataSaver);
    if (dataSaver && playing) {
      setPlaying(false);
      setLoopCount(0);
    }
  }

  // Simulate 3-loop auto-stop for preview playback (when no external video stream is attached)
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setLoopCount((c) => {
        if (c + 1 >= 3) {
          setPlaying(false);
          return 0;
        }
        return c + 1;
      });
    }, 6000);
    return () => window.clearInterval(timer);
  }, [playing]);

  const totalVotes = post.pollOptions
    ? post.pollOptions.reduce((sum, o) => sum + o.votes, 0)
    : 0;

  // Max 1 meta pill per card (R8)
  const metaPill =
    post.pendingSync
      ? { label: 'Will post when online', tone: 'info' as const }
      : post.prBadge && !mutePrBadges
        ? { label: post.prBadge, tone: 'accent' as const, icon: <Award className="w-3 h-3" /> }
        : post.verifiedCoach
          ? { label: 'Verified Coach', tone: 'success' as const }
          : post.privacy !== 'Everyone'
            ? { label: post.privacy, tone: 'neutral' as const }
            : null;

  const menuItems: OverflowMenuItem[] = [
    {
      id: 'why',
      label: whyOpen ? 'Hide why you see this' : 'Why am I seeing this?',
      icon: <Info className="w-4 h-4" />,
      onSelect: () => setWhyOpen((v) => !v),
    },
    ...(!post.isOwn
      ? [
          {
            id: 'mute_sport',
            label: `Mute ${post.sport}`,
            icon: <EyeOff className="w-4 h-4" />,
            onSelect: () => {
              muteSport(post.sport);
              onShowToast(`Muted ${post.sport} posts`);
            },
          },
          {
            id: 'mute_user',
            label: `Mute ${post.authorName}`,
            icon: <EyeOff className="w-4 h-4" />,
            onSelect: () => {
              muteUser(post.authorId);
              onShowToast(`Muted ${post.authorName}`);
            },
          },
          {
            id: 'block_user',
            label: `Block ${post.authorName}`,
            icon: <Ban className="w-4 h-4" />,
            danger: true,
            onSelect: () => {
              blockUser(post.authorId);
              onShowToast(`Blocked ${post.authorName}`, 'danger');
            },
          },
        ]
      : []),
  ];

  const handleSaveWorkout = () => {
    onMarkSaved(post.id);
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
    onShowToast('Saved to My Workouts', 'success');
  };

  const handleDoItTogether = () => {
    const sessionType: SocialSession['type'] =
      post.sport === 'Weight Training'
        ? 'Gym'
        : post.sport === 'Cooking'
          ? 'Cook-along'
          : post.sport === 'Walk'
            ? 'Walk'
            : 'Run';

    const newSession: SocialSession = {
      id: `ses_${Date.now()}`,
      title: `${post.title} (With ${post.authorName})`,
      type: sessionType,
      hostUserId: user.id,
      hostName: user.name,
      place: `Public Meetup Spot · ${user.city}`,
      time: 'This Weekend · 7:00 AM',
      capacity: 6,
      attendees: 1,
      joined: true,
    };

    addSession(newSession);
    if (onOpenDiscoverSessions) {
      onOpenDiscoverSessions();
    } else {
      onShowToast(`Session created from ${post.authorName}'s post`, 'success');
    }
  };

  const handleSubmitComment = () => {
    const trimmed = commentText.trim();
    if (!trimmed) return;
    onAddComment(post.id, trimmed, offline);
    setCommentText('');
    if (offline) {
      onShowToast('Saved offline — will post when online');
    }
  };

  const summaryLine = getOneLineSummary(post);
  const canOpenOwnActivity = Boolean(post.isOwn && latestActivity);

  return (
    <Card variant="surface" padding="md" className="space-y-2.5">
      {/* Header: Author + single OverflowMenu */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-full bg-ink text-canvas font-bold text-body flex items-center justify-center shrink-0">
            {post.authorInitials}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-body font-extrabold text-ink truncate">
                {post.authorName}
              </span>
              {metaPill && (
                <Pill tone={metaPill.tone}>
                  {metaPill.icon}
                  {metaPill.label}
                </Pill>
              )}
            </div>
            <div className="text-body-sm text-muted truncate">
              {post.timeLabel} · {post.sport}
            </div>
          </div>
        </div>

        <OverflowMenu
          items={menuItems}
          ariaLabel={`Actions for ${post.authorName}'s post`}
        />
      </div>

      {/* Why am I seeing this? (revealed via overflow menu) */}
      {whyOpen && (
        <div className="bg-elevated rounded-xl px-3 py-2 text-body-sm text-muted flex items-center justify-between gap-2">
          <span>
            <strong className="text-ink">Why you’re seeing this:</strong> {post.reason}
          </span>
        </div>
      )}

      {/* One-line Title + One-line Stat/Summary */}
      <div className="space-y-1">
        {canOpenOwnActivity ? (
          <button
            type="button"
            onClick={() => latestActivity && onOpenActivity(latestActivity)}
            className="w-full min-h-[44px] py-1 text-left cursor-pointer hover:opacity-85 transition-opacity"
          >
            <h3 className="text-card font-extrabold text-ink truncate">{post.title}</h3>
            <p className="text-body-sm text-muted truncate tabular-nums mt-0.5">
              {summaryLine}
            </p>
          </button>
        ) : (
          <div>
            <h3 className="text-card font-extrabold text-ink truncate">{post.title}</h3>
            <p className="text-body-sm text-muted truncate tabular-nums mt-0.5">
              {summaryLine}
            </p>
          </div>
        )}
      </div>

      {/* Poll options (interactive when present) */}
      {post.pollOptions && (
        <div className="space-y-1.5">
          {post.pollOptions.map((opt) => {
            const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
            const picked = post.votedOptionId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onVotePoll(post.id, opt.id)}
                className={`w-full min-h-[44px] text-left px-3 py-2 rounded-xl border text-body-sm flex items-center justify-between cursor-pointer transition-colors ${
                  picked
                    ? 'border-accent bg-accent/10 font-bold text-ink'
                    : 'border-border bg-elevated text-ink hover:bg-active'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {post.votedOptionId && (
                  <span className="text-body-sm font-bold text-muted tabular-nums shrink-0 ml-2">
                    {pct}%
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Primary Action for Workout or Video */}
      {post.kind === 'workout' && post.exercises && (
        <Button
          variant={post.saved ? 'secondary' : 'primary'}
          size="sm"
          fullWidth
          onClick={handleSaveWorkout}
          leftIcon={<Bookmark className="w-3.5 h-3.5" />}
        >
          {post.saved ? 'Saved in My Workouts ✓' : 'Save this workout'}
        </Button>
      )}

      {post.kind === 'video' && (
        <div className="bg-elevated rounded-xl p-3 space-y-2 border border-border">
          <video
            ref={videoRef}
            className="sr-only"
            muted={videoMuted}
            playsInline
            aria-label={post.title}
          />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setPlaying((p) => !p);
                setLoopCount(0);
              }}
              className="min-h-[44px] px-3 rounded-xl bg-accent text-on-accent text-body-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {playing ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Stop Preview
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Play Preview
                </>
              )}
            </button>
            <span className="text-micro text-muted truncate">
              {playing
                ? `Preview · Loop ${loopCount + 1}/3 · CC On`
                : dataSaver
                  ? 'Data Saver: Tap to play'
                  : `${post.videoDurationSec ?? 45}s · Captions On`}
            </span>
            <button
              type="button"
              onClick={() => setVideoMuted((v) => !v)}
              aria-label={videoMuted ? 'Unmute video' : 'Mute video'}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-muted hover:text-ink hover:bg-active cursor-pointer shrink-0"
            >
              {videoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
          {playing && post.videoCaption && (
            <div className="bg-canvas/70 rounded-lg px-2.5 py-1.5 text-body-sm text-ink">
              CC: {post.videoCaption}
            </div>
          )}
        </div>
      )}

      {/* Expandable Secondary Details (3-stat grid, full exercises, note) */}
      {(post.note || (post.stats && post.stats.length > 0) || (post.exercises && post.exercises.length > 0)) && (
        <div>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="min-h-[44px] px-1 inline-flex items-center gap-1 text-body-sm font-semibold text-muted hover:text-ink cursor-pointer"
          >
            {expanded ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Hide details
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                View details
              </>
            )}
          </button>

          {expanded && (
            <div className="mt-1.5 space-y-2">
              {post.note && (
                <p className="text-body-sm text-muted leading-relaxed">{post.note}</p>
              )}
              {post.stats && post.stats.length > 0 && (
                <div className="grid grid-cols-3 gap-2 bg-elevated rounded-xl p-2.5">
                  {post.stats.map((s) => (
                    <div key={s.label}>
                      <div className="text-micro text-muted">{s.label}</div>
                      <div className="text-body font-extrabold text-ink tabular-nums">
                        {s.value}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {post.exercises && post.exercises.length > 0 && (
                <div className="bg-elevated rounded-xl p-3 space-y-1.5">
                  {post.exercises.map((ex, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-body-sm gap-2"
                    >
                      <span className="font-semibold text-ink truncate">{ex.name}</span>
                      <span className="text-muted tabular-nums shrink-0">{ex.sets}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Reaction Row: Kudos / Comment / Do it together */}
      <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-border">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleKudos(post.id)}
            aria-pressed={post.kudosByMe}
            className={`min-h-[44px] px-3 rounded-full text-body-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              post.kudosByMe
                ? 'bg-accent/15 text-accent'
                : 'bg-elevated text-ink hover:bg-active'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${post.kudosByMe ? 'fill-current' : ''}`} />
            <span>
              {post.isOwn
                ? `${post.kudosCount}`
                : post.kudosByMe
                  ? 'Cheered'
                  : 'Kudos'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setCommentsOpen((v) => !v)}
            aria-expanded={commentsOpen}
            className="min-h-[44px] px-3 rounded-full bg-elevated hover:bg-active text-body-sm font-bold text-ink inline-flex items-center gap-1.5 cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{post.comments.length > 0 ? post.comments.length : 'Comment'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleDoItTogether}
          className="min-h-[44px] px-3 rounded-full bg-elevated hover:bg-active text-body-sm font-bold text-ink inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Users className="w-3.5 h-3.5 text-accent" />
          <span>Do it together</span>
        </button>
      </div>

      {/* Inline Comments */}
      {commentsOpen && (
        <div className="pt-2 space-y-2 border-t border-border">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {['Nice pace!', 'Strong set!', 'Thanks!'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    onAddComment(post.id, preset, offline);
                    if (offline) onShowToast('Saved offline — will post when online');
                  }}
                  className="min-h-[44px] px-3 rounded-full bg-elevated border border-border text-body-sm font-semibold text-ink shrink-0 cursor-pointer hover:bg-active"
                >
                  {preset}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                onToggleThreadMute(post.id);
                onShowToast(
                  post.threadMuted
                    ? 'Thread notifications resumed'
                    : 'Left thread (kept comments)'
                );
              }}
              className="min-h-[44px] px-2 text-body-sm font-bold text-muted hover:text-ink shrink-0 cursor-pointer"
            >
              {post.threadMuted ? 'Muted ✓' : 'Leave thread'}
            </button>
          </div>

          {post.comments.map((c) => (
            <div
              key={c.id}
              className="text-body-sm bg-elevated rounded-xl px-3 py-2 flex items-center justify-between gap-2"
            >
              <div>
                <span className="font-bold text-ink">{c.author}: </span>
                <span className="text-ink">{c.text}</span>
              </div>
              {c.pendingSync && (
                <span className="text-micro text-info shrink-0">Will post when online</span>
              )}
            </div>
          ))}

          <div className="flex items-center gap-1.5">
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSubmitComment();
              }}
              placeholder={offline ? 'Offline: will post when online...' : 'Write a warm reply...'}
              aria-label="Write a reply"
              className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-body-sm text-ink"
            />
            <Button variant="secondary" size="sm" onClick={handleSubmitComment}>
              Reply
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
};
