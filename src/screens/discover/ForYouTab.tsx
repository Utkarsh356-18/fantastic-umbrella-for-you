import React from 'react';
import {
  CheckCircle2,
  Flag,
  Info,
  Lock,
  MapPin,
  MessageCircle,
  Ban,
  ThumbsDown,
} from 'lucide-react';
import { Button, Card, OverflowMenu, Pill } from '../../components/ui';
import { DmThread, SocialSession } from '../../types';
import { BuilderAsk, CommunityItem, InfoDetailPayload, PersonCard } from './types';

interface ForYouTabProps {
  under18: boolean;
  cardsSeenToday: number;
  dailyCap: number;
  visiblePeople: PersonCard[];
  visibleSessions: SocialSession[];
  communities: CommunityItem[];
  joinedCommunities: string[];
  asks: BuilderAsk[];
  optInCollaborate: boolean;
  threads: DmThread[];
  onSayHi: (person: PersonCard) => void;
  onDismissPerson: (person: PersonCard, reason: 'not_for_me' | 'fewer') => void;
  onReportPerson: (id: string, name: string) => void;
  onBlockPerson: (id: string, name: string) => void;
  onToggleSession: (session: SocialSession) => void;
  onToggleCommunity: (community: CommunityItem) => void;
  onOpenCollab: (ask: BuilderAsk) => void;
  onOpenThread: (threadId: string) => void;
  onOpenAllSessions: () => void;
  onOpenGroups: () => void;
  onOpenCollaborate: () => void;
  onCreateSession: () => void;
  onOpenInfo: (payload: InfoDetailPayload) => void;
}

export const ForYouTab: React.FC<ForYouTabProps> = ({
  under18,
  cardsSeenToday,
  dailyCap,
  visiblePeople,
  visibleSessions,
  communities,
  joinedCommunities,
  asks,
  optInCollaborate,
  threads,
  onSayHi,
  onDismissPerson,
  onReportPerson,
  onBlockPerson,
  onToggleSession,
  onToggleCommunity,
  onOpenCollab,
  onOpenThread,
  onOpenAllSessions,
  onOpenGroups,
  onOpenCollaborate,
  onCreateSession,
  onOpenInfo,
}) => {
  const capReached = cardsSeenToday >= dailyCap;
  const weeklyIntros = visiblePeople.filter((p) => p.isWeeklyIntro);

  return (
    <div className="space-y-4">
      {under18 && (
        <Card variant="surface" className="flex items-start gap-3">
          <Lock className="w-5 h-5 text-muted shrink-0 mt-0.5" />
          <div>
            <div className="text-body font-bold text-ink">
              Adult matching disabled (Under-18)
            </div>
            <p className="text-body-sm text-muted mt-0.5">
              Under-18 accounts cannot view adult profiles or receive private messages from adults. Moderated communities remain available.
            </p>
          </div>
        </Card>
      )}

      {!capReached ? (
        <>
          {/* 1. Weekly Intros */}
          {!under18 && weeklyIntros.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-section font-extrabold text-ink">
                  Weekly Intros ({weeklyIntros.length})
                </h2>
                <span className="text-micro text-muted">
                  {cardsSeenToday}/{dailyCap} daily cards
                </span>
              </div>

              {weeklyIntros.map((person) => (
                <Card key={person.id} variant="surface" className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-ink text-on-accent font-extrabold text-section flex items-center justify-center shrink-0">
                        {person.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-card font-extrabold text-ink truncate">
                            {person.name}, {person.ageBand}
                          </span>
                          <Pill tone="success">{person.showedUpCount} showed up</Pill>
                        </div>
                        <div className="text-body-sm text-muted flex items-center gap-1 mt-0.5 truncate">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{person.area}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenInfo({
                            title: `Why you're seeing ${person.name}`,
                            subtitle: `${person.sportTag} · ${person.paceBand}`,
                            items: [
                              { label: 'Match reason', value: person.reason },
                              { label: 'Availability', value: person.availability },
                              { label: 'Verification', value: person.verification.join(', ') },
                              { label: 'Interests', value: person.interests.join(', ') },
                            ],
                          })
                        }
                        className="w-11 h-11 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-elevated cursor-pointer"
                        aria-label={`Why you're seeing ${person.name}`}
                      >
                        <Info className="w-4 h-4" />
                      </button>
                      <OverflowMenu
                        ariaLabel={`Actions for ${person.name}`}
                        items={[
                          {
                            id: 'not_for_me',
                            label: 'Not for me',
                            icon: <ThumbsDown className="w-4 h-4" />,
                            onSelect: () => onDismissPerson(person, 'not_for_me'),
                          },
                          {
                            id: 'fewer',
                            label: `Fewer like ${person.sportTag}`,
                            onSelect: () => onDismissPerson(person, 'fewer'),
                          },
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

                  <p className="text-body-sm text-muted line-clamp-2">{person.vibe}</p>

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
              ))}
            </section>
          )}

          {/* 2. This week near you (Sessions) */}
          {visibleSessions.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-section font-extrabold text-ink">This week near you</h2>
                <button
                  type="button"
                  onClick={onOpenAllSessions}
                  className="min-h-[44px] px-2 text-body-sm font-bold text-accent cursor-pointer"
                >
                  All Sessions →
                </button>
              </div>
              {visibleSessions.slice(0, 2).map((s) => (
                <Card key={s.id} variant="surface" className="flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <Pill tone="accent">{s.type}</Pill>
                    <div className="text-card font-bold text-ink truncate">{s.title}</div>
                    <div className="text-body-sm text-muted truncate">
                      {s.time} · {s.attendees}/{s.capacity} going
                    </div>
                  </div>
                  <Button
                    variant={s.joined ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => onToggleSession(s)}
                  >
                    {s.joined ? 'Going ✓' : 'Join'}
                  </Button>
                </Card>
              ))}
            </section>
          )}

          {/* 3. Communities you might love */}
          {communities.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-section font-extrabold text-ink">
                  Communities you might love
                </h2>
                <button
                  type="button"
                  onClick={onOpenGroups}
                  className="min-h-[44px] px-2 text-body-sm font-bold text-accent cursor-pointer"
                >
                  Browse →
                </button>
              </div>
              {communities.slice(0, 2).map((c) => {
                const isJoined = joinedCommunities.includes(c.id);
                return (
                  <Card key={c.id} variant="surface" className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-card font-bold text-ink truncate">{c.name}</span>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenInfo({
                              title: c.name,
                              subtitle: `${c.area} · ${c.membersCount} members`,
                              items: [
                                { label: 'Health score', value: `${c.healthScore}% (${c.replyRate})` },
                                { label: 'Weekly ritual', value: c.weeklyRitual },
                                { label: 'Moderators', value: c.moderators.join(', ') },
                              ],
                              bullets: c.rules,
                            })
                          }
                          className="w-11 h-11 -my-3 rounded-full flex items-center justify-center text-muted hover:text-ink cursor-pointer shrink-0"
                          aria-label={`Community details for ${c.name}`}
                        >
                          <Info className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="text-body-sm text-muted truncate">
                        {c.reason || c.weeklyRitual}
                      </div>
                    </div>
                    <Button
                      variant={isJoined ? 'secondary' : 'primary'}
                      size="sm"
                      onClick={() => onToggleCommunity(c)}
                    >
                      {isJoined ? 'Joined ✓' : 'Join'}
                    </Button>
                  </Card>
                );
              })}
            </section>
          )}

          {/* 4. Builder asks (if opted in and not under18) */}
          {!under18 && optInCollaborate && asks.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-section font-extrabold text-ink">Builder asks</h2>
                <button
                  type="button"
                  onClick={onOpenCollaborate}
                  className="min-h-[44px] px-2 text-body-sm font-bold text-accent cursor-pointer"
                >
                  Collaborate →
                </button>
              </div>
              {asks.slice(0, 1).map((ask) => (
                <Card key={ask.id} variant="surface" className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Pill tone="accent">
                      {ask.kind} · {ask.stage}
                    </Pill>
                    <span className="text-micro text-muted">{ask.timeCommit}</span>
                  </div>
                  <div className="text-card font-bold text-ink">{ask.title}</div>
                  <div className="text-body-sm text-muted">
                    {ask.author} · {ask.area}
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    fullWidth
                    onClick={() => onOpenCollab(ask)}
                  >
                    {ask.requested ? 'Request Sent ✓' : 'Send Collaboration Note'}
                  </Button>
                </Card>
              ))}
            </section>
          )}
        </>
      ) : (
        /* True 8-card daily cap reached: replace discovery cards with Caught-up screen */
        <Card variant="surface" className="p-5 text-center space-y-3">
          <CheckCircle2 className="w-7 h-7 text-success mx-auto" />
          <div className="text-section font-extrabold text-ink">
            You’re all caught up for today
          </div>
          <p className="text-body-sm text-muted">
            You’ve seen {dailyCap} of {dailyCap} daily For You cards. Want to plan something instead? Create a small 2–6 person session this week.
          </p>
          <Button variant="secondary" size="sm" onClick={onCreateSession}>
            + Plan a Session
          </Button>
        </Card>
      )}

      {/* Pick up where you left off (active threads) */}
      {!under18 && threads.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="text-section font-extrabold text-ink">Pick up where you left off</h2>
          {threads.slice(0, 2).map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => onOpenThread(ch.id)}
              className="w-full min-h-[60px] bg-surface rounded-2xl border border-border p-3.5 flex items-center justify-between gap-3 text-left hover:bg-elevated transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-accent/15 text-accent font-bold text-body flex items-center justify-center shrink-0">
                  {ch.initials}
                </div>
                <div className="min-w-0">
                  <div className="text-card font-bold text-ink truncate">{ch.name}</div>
                  <div className="text-body-sm text-muted truncate">
                    {ch.messages[ch.messages.length - 1]?.text ?? ch.reason ?? 'Continue chat'}
                  </div>
                </div>
              </div>
              <Pill tone="accent">Plan it</Pill>
            </button>
          ))}
        </section>
      )}
    </div>
  );
};
