import React from 'react';
import { Info, Lock, Plus, Video } from 'lucide-react';
import { Button, Card, EmptyState, Pill } from '../../components/ui';
import { UserProfile } from '../../types';
import {
  BuilderAsk,
  CollaborateMode,
  InfoDetailPayload,
  ProjectRoomItem,
} from './types';

interface CollaborateTabProps {
  under18: boolean;
  user: UserProfile;
  collabMode: CollaborateMode;
  onChangeMode: (mode: CollaborateMode) => void;
  dailyRequestsLeft: number;
  asks: BuilderAsk[];
  rooms: ProjectRoomItem[];
  onOpenCollabModal: (ask: BuilderAsk) => void;
  onOpenCreateRoom: () => void;
  onReserveFocusSeat: () => void;
  onMatchAccountability: () => void;
  onOpenInfo: (payload: InfoDetailPayload) => void;
}

export const CollaborateTab: React.FC<CollaborateTabProps> = ({
  under18,
  user,
  collabMode,
  onChangeMode,
  dailyRequestsLeft,
  asks,
  rooms,
  onOpenCollabModal,
  onOpenCreateRoom,
  onReserveFocusSeat,
  onMatchAccountability,
  onOpenInfo,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {(
          [
            { id: 'builders', label: 'Asks & Builders' },
            { id: 'rooms', label: 'Project Rooms' },
            { id: 'cowork', label: 'Co-work & Mentors' },
          ] as const
        ).map((m) => (
          <Pill
            key={m.id}
            active={collabMode === m.id}
            onClick={() => onChangeMode(m.id)}
          >
            {m.label}
          </Pill>
        ))}
      </div>

      {under18 ? (
        <Card variant="surface" className="flex items-start gap-3">
          <Lock className="w-5 h-5 text-muted shrink-0 mt-0.5" />
          <p className="text-body-sm text-muted">
            1:1 adult builder matching is disabled for Under-18 accounts. Moderated <b className="text-ink">Groups</b> remain open.
          </p>
        </Card>
      ) : (
        <>
          {collabMode === 'builders' && (
            <div className="space-y-3">
              {/* Builder Profile summary driven by store user */}
              <Card variant="surface" className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-body font-extrabold text-ink">
                    {user.name} · {user.city}
                  </span>
                  <Pill tone="accent">{dailyRequestsLeft}/4 requests left</Pill>
                </div>
                <p className="text-body-sm text-muted">
                  {user.tagline || 'Consistency habit tools · Product & feedback'}
                </p>
              </Card>

              {asks.length === 0 ? (
                <EmptyState
                  title="No builder asks"
                  description="Check back soon for new collaboration asks in your area."
                />
              ) : (
                asks.map((ask) => (
                  <Card key={ask.id} variant="surface" className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-ink text-on-accent font-bold text-body-sm flex items-center justify-center shrink-0">
                          {ask.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="text-body font-bold text-ink truncate">
                            {ask.author}
                          </div>
                          <div className="text-micro text-muted truncate">{ask.area}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Pill tone="accent">
                          {ask.kind} · {ask.stage}
                        </Pill>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenInfo({
                              title: `${ask.author} · ${ask.kind}`,
                              subtitle: `${ask.timeCommit} · Expires in ${ask.expiresInDays}d`,
                              items: [
                                { label: 'Building', value: ask.building },
                                { label: 'Looking for', value: ask.lookingFor },
                                { label: 'Offers', value: ask.offers },
                                { label: 'Verification', value: ask.verifiedLink || 'Self-declared' },
                              ],
                            })
                          }
                          className="w-11 h-11 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-elevated cursor-pointer"
                          aria-label={`Details for ${ask.author}'s ${ask.kind}`}
                        >
                          <Info className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="text-card font-extrabold text-ink">{ask.title}</div>
                    <p className="text-body-sm text-muted line-clamp-2">{ask.building}</p>

                    <Button
                      variant="secondary"
                      size="sm"
                      fullWidth
                      onClick={() => onOpenCollabModal(ask)}
                    >
                      {ask.requested ? 'Collaboration Requested ✓' : 'Request to Collaborate'}
                    </Button>
                  </Card>
                ))
              )}
            </div>
          )}

          {collabMode === 'rooms' && (
            <div className="space-y-3">
              <Button
                variant="primary"
                size="md"
                fullWidth
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={onOpenCreateRoom}
              >
                Start a 2–8 Week Project Room
              </Button>

              {rooms.map((r) => (
                <Card key={r.id} variant="surface" className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-card font-extrabold text-ink">{r.title}</span>
                    <Pill tone="neutral">{r.weeksRemaining}w left</Pill>
                  </div>
                  <p className="text-body-sm text-ink">
                    <b>Goal:</b> {r.goal}
                  </p>
                  <p className="text-body-sm text-muted">{r.notes}</p>
                  <div className="flex items-center justify-between text-micro text-muted pt-1">
                    <span>Members: {r.members.join(', ')}</span>
                    <span>Next: {r.nextCheckIn}</span>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {collabMode === 'cowork' && (
            <div className="space-y-3">
              <Card variant="surface" className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-card font-extrabold text-ink">
                    60-Min Focus Co-Working Session
                  </span>
                  <Video className="w-4 h-4 text-accent shrink-0" />
                </div>
                <p className="text-body-sm text-muted">
                  Wed · 7:00 PM · 3 builders · Goal check-in at start &amp; finish.
                </p>
                <Button variant="secondary" size="sm" fullWidth onClick={onReserveFocusSeat}>
                  Reserve Focus Seat
                </Button>
              </Card>

              <Card variant="surface" className="space-y-2.5">
                <div className="text-card font-extrabold text-ink">
                  Accountability Partner
                </div>
                <p className="text-body-sm text-muted">
                  Pair 1:1 on a weekly training or cooking rhythm (opt-in only; no private health metrics shared).
                </p>
                <Button variant="secondary" size="sm" fullWidth onClick={onMatchAccountability}>
                  Match Accountability Partner
                </Button>
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
};
