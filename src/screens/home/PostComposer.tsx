import React, { useState } from 'react';
import { Dumbbell, FileText, Video, WifiOff } from 'lucide-react';
import { BottomSheet, Button } from '../../components/ui';
import { useUser } from '../../store';
import { FeedPost, PrivacyScope } from './types';

export interface PostComposerProps {
  open: boolean;
  onClose: () => void;
  under18: boolean;
  onPublish: (post: FeedPost) => void;
  onShowToast: (msg: string, tone?: 'info' | 'success' | 'danger') => void;
}

export const PostComposer: React.FC<PostComposerProps> = ({
  open,
  onClose,
  under18,
  onPublish,
  onShowToast,
}) => {
  const { user, offline } = useUser();
  const effectiveUnder18 = under18 || user.under18;

  const [kind, setKind] = useState<'workout' | 'video' | 'text'>('text');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [privacy, setPrivacy] = useState<PrivacyScope>(
    effectiveUnder18 ? 'Followers' : 'Everyone'
  );

  const handlePublish = () => {
    if (!title.trim()) {
      onShowToast('Add a title before posting');
      return;
    }
    if (effectiveUnder18 && kind === 'video' && privacy === 'Everyone') {
      onShowToast('Under-18 accounts cannot post public videos.', 'danger');
      return;
    }

    const newPost: FeedPost = {
      id: `post_user_${Date.now()}`,
      authorId: user.id,
      authorName: user.name,
      authorInitials: user.name.slice(0, 1).toUpperCase() || 'Y',
      isOwn: true,
      timeLabel: offline ? 'Queued · Offline' : 'Just now',
      timestampMs: Date.now(),
      privacy: effectiveUnder18 && privacy === 'Everyone' ? 'Followers' : privacy,
      kind,
      sport: kind === 'workout' ? 'Weight Training' : kind === 'video' ? 'Mobility' : 'General',
      title: title.trim(),
      note: note.trim() || undefined,
      reason: 'Posted by you',
      ...(kind === 'workout'
        ? {
            exercises: [
              { name: 'Goblet Squat', sets: '3 × 10' },
              { name: 'Push-Ups', sets: '3 × 12' },
            ],
          }
        : {}),
      ...(kind === 'video'
        ? {
            videoDurationSec: 45,
            videoCaption: note.trim() || 'Form check clip (≤90s)',
          }
        : {}),
      kudosByMe: false,
      kudosCount: 0,
      kudosNamed: [],
      comments: [],
      pendingSync: offline,
    };

    onPublish(newPost);
    setTitle('');
    setNote('');
    onClose();
    onShowToast(offline ? 'Will post when online' : 'Published to Home', offline ? 'info' : 'success');
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Share to Home"
      subtitle={offline ? 'Offline — posts queue until reconnected' : undefined}
      footer={
        <Button variant="primary" fullWidth onClick={handlePublish}>
          {offline ? 'Queue post for online' : 'Post to Home'}
        </Button>
      }
    >
      <div className="space-y-3">
        {offline && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-elevated border border-border text-body-sm text-info">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>You’re offline. Your post will publish when online.</span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: 'text', label: 'Note', icon: FileText },
              { id: 'workout', label: 'Workout', icon: Dumbbell },
              { id: 'video', label: 'Video ≤90s', icon: Video },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = kind === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setKind(t.id)}
                aria-pressed={active}
                className={`min-h-[44px] px-2 rounded-xl text-body-sm font-bold border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-active text-ink border-accent'
                    : 'bg-elevated text-muted border-border hover:text-ink'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (e.g., Morning 5 km Shakeout)"
          aria-label="Post title"
          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
        />

        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="How did it feel?"
          aria-label="Post notes"
          className="w-full p-3 rounded-xl bg-elevated border border-border text-body text-ink"
        />

        <div className="flex items-center justify-between gap-3 text-body-sm">
          <label htmlFor="home-post-privacy" className="font-semibold text-muted">
            Who can see it
          </label>
          <select
            id="home-post-privacy"
            value={effectiveUnder18 && privacy === 'Everyone' ? 'Followers' : privacy}
            onChange={(e) => setPrivacy(e.target.value as PrivacyScope)}
            className="min-h-[44px] px-3 py-1.5 rounded-xl bg-elevated border border-border font-bold text-ink"
          >
            {!effectiveUnder18 && <option value="Everyone">Everyone</option>}
            <option value="Followers">Followers</option>
            <option value="Only me">Only me</option>
          </select>
        </div>
      </div>
    </BottomSheet>
  );
};
