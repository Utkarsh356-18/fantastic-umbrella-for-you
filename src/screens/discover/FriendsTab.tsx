import React from 'react';
import {
  Ban,
  Clock,
  Flag,
  Info,
  Lock,
  MapPin,
  MessageCircle,
  Plus,
} from 'lucide-react';
import { Button, Card, EmptyState, OverflowMenu, Pill } from '../../components/ui';
import { SocialCircle, SocialSession } from '../../types';
import { FriendsMode, InfoDetailPayload, PersonCard } from './types';

interface FriendsTabProps {
  under18: boolean;
  friendsMode: FriendsMode;
  onChangeMode: (mode: FriendsMode) => void;
  areaFilter: string;
  womenOnly: boolean;
  onOpenFilters: () => void;
  visiblePeople: PersonCard[];
  visibleSessions: SocialSession[];
  circles: SocialCircle[];
  confirmedShowedUpIds: string[];
  onSayHi: (person: PersonCard) => void;
  onBlockPerson: (id: string, name: string) => void;
  onReportPerson: (id: string, name: string) => void;
  onOpenCreateSession: () => void;
  onToggleSession: (session: SocialSession) => void;
  onConfirmShowedUp: (sessionId: string) => void;
  onToggleCircle: (circle: SocialCircle) => void;
  onOpenInfo: (payload: InfoDetailPayload) => void;
}

export const FriendsTab: React.FC<FriendsTabProps> = ({
  under18,
  friendsMode,
  onChangeMode,
  areaFilter,
  womenOnly,
  onOpenFilters,
  visiblePeople,
  visibleSessions,
  circles,
  confirmedShowedUpIds,
  onSayHi,
  onBlockPerson,
  onReportPerson,
  onOpenCreateSession,
  onToggleSession,
  onConfirmShowedUp,
  onToggleCircle,
  onOpenInfo,
}) => {
  return (
    <div className="space-y-3">
      {/* Sub-modes (one visible sub-mode at a time) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {(
          [
            { id: 'intros', label: 'Weekly Intros' },
            { id: 'nearby', label: 'Nearby Now' },
            { id: 'sessions', label: 'Sessions (2–6)' },
            { id: 'circles', label: 'Friend Circles' },
          ] as const
        ).map((m) => (
          <Pill
            key={m.id}
            active={friendsMode === m.id}
            onClick={() => onChangeMode(m.id)}
          >
            {m.label}
          </Pill>
        ))}
      </div>

      {/* Platonic & Safety Strip */}
      <div className="flex items-center justify-between bg-surface rounded-xl border border-border px-3 py-1.5 text-body-sm">
        <span className="text-muted truncate">
          Platonic only · <b className="text-ink">{areaFilter}</b>
          {womenOnly ? ' · Women-only' : ''}
        </span>
        <button
          type="button"
          onClick={onOpenFilters}
          className="min-h-[44px] px-2 font-bold text-accent cursor-pointer shrink-0"
        >
          Filters
        </button>
      </div>

      {under18 ? (
        <Card variant="surface" className="flex items-start gap-3">
          <Lock className="w-5 h-5 text-muted shrink-0 mt-0.5" />
          <p className="text-body-sm text-muted">
            Under-18 accounts cannot browse adult friend profiles. Visit <b className="text-ink">Groups</b> for moderated youth communities.
          </p>
        </Card>
      ) : (
        <>
          {(friendsMode === 'intros' || friendsMode === 'nearby') && (
            <div className="space-y-3">
              {visiblePeople.length === 0 ? (
                <EmptyState
                  title="No matching people"
                  description="Try adjusting your neighbourhood or activity filters."
                  action={{ label: 'Open Filters', onClick: onOpenFilters }}
                />
              ) : (
                visiblePeople.map((person) => (
                  <Card key={person.id} variant="surface" className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-full bg-ink text-on-accent font-extrabold text-section flex items-center justify-center shrink-0">
                          {person.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-card font-extrabold text-ink truncate">
                              {person.name} · {person.ageBand}
                            </span>
                            <Pill tone="success">{person.showedUpCount} showed up</Pill>
                          </div>
                          <div className="text-body-sm text-muted truncate mt-0.5">
                            {person.area} · {person.vibe}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenInfo({
                              title: `${person.name}'s Profile Details`,
                              subtitle: `${person.area} · ${person.sportTag}`,
                              items: [
                                { label: person.promptQuestion, value: `“${person.promptAnswer}”` },
                                { label: 'Languages', value: person.languages.join(', ') },
                                { label: 'Availability', value: person.availability },
                                { label: 'Verification', value: person.verification.join(', ') },
                              ],
                            })
                          }
                          className="w-11 h-11 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-elevated cursor-pointer"
                          aria-label={`Details for ${person.name}`}
                        >
                          <Info className="w-4 h-4" />
                        </button>
                        <OverflowMenu
                          ariaLabel={`More options for ${person.name}`}
                          items={[
                            {
                              id: 'report',
                              label: 'Report',
                              icon: <Flag className="w-4 h-4" />,
                              onSelect: () => onReportPerson(person.id, person.name),
                            },
                            {
                              id: 'block',
                              label: 'Block user',
                              icon: <Ban className="w-4 h-4" />,
                              danger: true,
                              onSelect: () => onBlockPerson(person.id, person.name),
                            },
                          ]}
                        />
                      </div>
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      fullWidth
                      leftIcon={<MessageCircle className="w-4 h-4" />}
                      onClick={() => onSayHi(person)}
                    >
                      Say hi
                    </Button>
                  </Card>
                ))
              )}
            </div>
          )}

          {friendsMode === 'sessions' && (
            <div className="space-y-3">
              <Button
                variant="secondary"
                size="md"
                fullWidth
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={onOpenCreateSession}
              >
                Create Small Session (2–6 people)
              </Button>

              {visibleSessions.length === 0 ? (
                <EmptyState
                  title="No sessions match"
                  description="Create a small 2–6 person session or clear your filters."
                />
              ) : (
                visibleSessions.map((s) => {
                  const showedUp = s.confirmedShowedUp || confirmedShowedUpIds.includes(s.id);
                  return (
                    <Card key={s.id} variant="surface" className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <Pill tone="accent">{s.type}</Pill>
                        <span className="text-micro font-bold text-muted">
                          {s.attendees}/{s.capacity} spots
                        </span>
                      </div>
                      <div className="text-card font-extrabold text-ink">{s.title}</div>
                      <div className="text-body-sm text-muted space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>{s.time}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span>{s.place}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <Button
                          variant={s.joined ? 'secondary' : 'primary'}
                          size="sm"
                          fullWidth
                          onClick={() => onToggleSession(s)}
                        >
                          {s.joined ? 'Joined ✓' : 'Join Session'}
                        </Button>
                        {s.joined && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onConfirmShowedUp(s.id)}
                          >
                            {showedUp ? 'Showed up ✓' : 'Showed up'}
                          </Button>
                        )}
                      </div>
                    </Card>
                  );
                })
              )}
            </div>
          )}

          {friendsMode === 'circles' && (
            <div className="space-y-3">
              {circles.map((c) => (
                <Card key={c.id} variant="surface" className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-card font-extrabold text-ink truncate">{c.name}</span>
                    <Pill tone="neutral">{c.weeksLeft} wks left</Pill>
                  </div>
                  <p className="text-body-sm text-muted">{c.focus}</p>
                  <div className="flex items-center justify-between text-micro text-muted">
                    <span>{c.cadence}</span>
                    <span>
                      {c.membersCount}/{c.maxMembers} members
                    </span>
                  </div>
                  <Button
                    variant={c.joined ? 'secondary' : 'primary'}
                    size="sm"
                    fullWidth
                    onClick={() => onToggleCircle(c)}
                  >
                    {c.joined ? 'In Circle (Exit anytime)' : 'Opt in for 4 Weeks'}
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
