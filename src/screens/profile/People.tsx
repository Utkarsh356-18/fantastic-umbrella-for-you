import React from 'react';
import { Button, Card } from '../../components/ui';
import { useBlocks, useSocial } from '../../store';
import { DISCOVER_COMMUNITIES_SYNC, PROFILE_CLUBS } from './types';

const FRIEND_IDS = ['u_meera', 'u_aarav', 'u_rohan', 'u_priya'] as const;

export const ProfilePeople: React.FC<{
  onNotify?: (msg: string) => void;
}> = ({ onNotify }) => {
  const {
    joinedClubs,
    toggleClub,
    joinedCommunities,
    joinCommunity,
    usersById,
  } = useSocial();
  const { isBlocked, blockUser, unblockUser } = useBlocks();

  const friends = FRIEND_IDS.map((id) => usersById[id]).filter(Boolean);

  return (
    <div className="space-y-4">
      {/* Clubs */}
      <div className="space-y-2">
        <div className="text-micro font-bold uppercase text-muted">Clubs</div>
        {PROFILE_CLUBS.map((c) => {
          const joined = joinedClubs.includes(c.id);
          return (
            <Card key={c.id} padding="sm" className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[13.5px] font-bold text-ink truncate">{c.name}</div>
                <div className="text-[11px] text-muted">{c.members}</div>
              </div>
              <Button
                variant={joined ? 'secondary' : 'primary'}
                size="sm"
                onClick={() => {
                  toggleClub(c.id);
                  onNotify?.(joined ? `Left ${c.name}` : `Joined ${c.name}`);
                }}
              >
                {joined ? 'Joined' : 'Join'}
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Synced Discover Communities */}
      <div className="space-y-2">
        <div className="text-micro font-bold uppercase text-muted">
          Discover Communities
        </div>
        {DISCOVER_COMMUNITIES_SYNC.map((com) => {
          const joined = joinedCommunities.includes(com.id);
          return (
            <Card key={com.id} padding="sm" className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[13.5px] font-bold text-ink truncate">{com.name}</div>
                <div className="text-[11px] text-muted">{com.meta}</div>
              </div>
              <Button
                variant={joined ? 'secondary' : 'primary'}
                size="sm"
                onClick={() => {
                  joinCommunity(com.id);
                  onNotify?.(joined ? `Left ${com.name}` : `Joined ${com.name}`);
                }}
              >
                {joined ? 'Joined' : 'Join'}
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Friends & Highlights (canonical usersById + unified useBlocks) */}
      <div className="space-y-2">
        <div className="text-micro font-bold uppercase text-muted">
          Friends &amp; Highlights
        </div>
        {friends.map((u) => {
          const blocked = isBlocked(u.id);
          return (
            <Card key={u.id} padding="sm" className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[13.5px] font-bold text-ink truncate">
                  {u.displayName}{' '}
                  {blocked && (
                    <span className="text-[11px] text-danger-text">(Blocked)</span>
                  )}
                </div>
                <div className="text-[11px] text-muted truncate">
                  {u.note ?? u.role ?? u.area}
                </div>
              </div>
              <Button
                variant={blocked ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => {
                  if (blocked) {
                    unblockUser(u.id);
                    onNotify?.(`Unblocked ${u.displayName}`);
                  } else {
                    blockUser(u.id);
                    onNotify?.(`Blocked ${u.displayName} across KINETA`);
                  }
                }}
              >
                {blocked ? 'Unblock' : 'Block'}
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
