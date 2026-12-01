import React from 'react';
import { EmptyState, Pill } from '../../components/ui';
import { GuidedWorkout, LoggedActivity } from '../../types';
import { PostCard } from './PostCard';
import { FeedOrder, FeedPost } from './types';

export interface FeedListProps {
  posts: FeedPost[];
  feedOrder: FeedOrder;
  onChangeFeedOrder: (order: FeedOrder) => void;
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
  onResetFilters?: () => void;
}

export const FeedList: React.FC<FeedListProps> = ({
  posts,
  feedOrder,
  onChangeFeedOrder,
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
  onResetFilters,
}) => {
  return (
    <section className="space-y-3" aria-label="Activity Feed">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Pill
            active={feedOrder === 'personalized'}
            onClick={() => onChangeFeedOrder('personalized')}
          >
            Personalized
          </Pill>
          <Pill
            active={feedOrder === 'latest'}
            onClick={() => onChangeFeedOrder('latest')}
          >
            Latest
          </Pill>
        </div>
        <span className="text-micro text-muted truncate">Favourites pinned</span>
      </div>

      {posts.length === 0 ? (
        <EmptyState
          title="No matching posts"
          description="Try clearing your search or adjusting muted sports in Feed settings."
          action={
            onResetFilters
              ? { label: 'Reset filters', onClick: onResetFilters }
              : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              latestActivity={latestActivity}
              dataSaver={dataSaver}
              mutePrBadges={mutePrBadges}
              onOpenActivity={onOpenActivity}
              onSaveGuidedWorkout={onSaveGuidedWorkout}
              onOpenDiscoverSessions={onOpenDiscoverSessions}
              onToggleKudos={onToggleKudos}
              onAddComment={onAddComment}
              onToggleThreadMute={onToggleThreadMute}
              onVotePoll={onVotePoll}
              onMarkSaved={onMarkSaved}
              onShowToast={onShowToast}
            />
          ))}
        </div>
      )}
    </section>
  );
};
