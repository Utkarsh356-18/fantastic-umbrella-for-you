import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Info, Lock, Plus } from 'lucide-react';
import { Button, Card, EmptyState, Pill } from '../../components/ui';
import { CommunityCategory, CommunityItem, InfoDetailPayload } from './types';

interface GroupsTabProps {
  communityCat: CommunityCategory;
  onChangeCategory: (cat: CommunityCategory) => void;
  visibleCommunities: CommunityItem[];
  joinedCommunities: string[];
  onOpenCreateCommunity: () => void;
  onToggleCommunity: (community: CommunityItem) => void;
  onToggleRsvp: (communityId: string, eventId: string, eventTitle: string, wasRsvped: boolean) => void;
  onOpenInfo: (payload: InfoDetailPayload) => void;
}

const CATEGORIES: CommunityCategory[] = [
  'Recommended',
  'Health',
  'Interests',
  'Local',
  'My Communities',
];

export const GroupsTab: React.FC<GroupsTabProps> = ({
  communityCat,
  onChangeCategory,
  visibleCommunities,
  joinedCommunities,
  onOpenCreateCommunity,
  onToggleCommunity,
  onToggleRsvp,
  onOpenInfo,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {CATEGORIES.map((cat) => (
          <Pill
            key={cat}
            active={communityCat === cat}
            onClick={() => onChangeCategory(cat)}
          >
            {cat}
          </Pill>
        ))}
      </div>

      <Button
        variant="secondary"
        size="md"
        fullWidth
        leftIcon={<Plus className="w-4 h-4 text-accent" />}
        onClick={onOpenCreateCommunity}
      >
        Start a Community
      </Button>

      {visibleCommunities.length === 0 ? (
        <EmptyState
          title="No communities found"
          description="Try another category or start a local group."
          action={{ label: 'Show Recommended', onClick: () => onChangeCategory('Recommended') }}
        />
      ) : (
        <div className="space-y-3">
          {visibleCommunities.map((c) => {
            const isJoined = joinedCommunities.includes(c.id);
            const isExpanded = expandedId === c.id;

            return (
              <Card key={c.id} variant="surface" className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-card font-extrabold text-ink truncate">
                        {c.name}
                      </span>
                      {c.isPrivate && <Lock className="w-3.5 h-3.5 text-muted shrink-0" />}
                    </div>
                    <div className="text-body-sm text-muted mt-0.5 truncate">
                      {c.area} · {c.membersCount} members
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <Pill tone="success">{c.healthScore}% healthy</Pill>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInfo({
                          title: c.name,
                          subtitle: `${c.area} · ${c.replyRate}`,
                          items: [
                            { label: 'Weekly ritual', value: c.weeklyRitual },
                            { label: 'Moderators', value: c.moderators.join(', ') },
                            ...(c.membersCount > 500
                              ? [
                                  {
                                    label: 'Circle tip',
                                    value:
                                      '500+ members: split into small Circles (8–12 people) so everyone knows each other.',
                                  },
                                ]
                              : []),
                            ...(c.isHealth
                              ? [
                                  {
                                    label: 'Health guidelines',
                                    value:
                                      'No medical claims, no extreme dieting or restriction promotion.',
                                  },
                                ]
                              : []),
                          ],
                          bullets: c.rules,
                        })
                      }
                      className="w-11 h-11 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-elevated cursor-pointer"
                      aria-label={`Guidelines and details for ${c.name}`}
                    >
                      <Info className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-body-sm text-ink">
                  <span className="font-bold text-accent">Weekly Ritual: </span>
                  {c.weeklyRitual}
                </div>

                {/* Expandable upcoming events */}
                <div>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : c.id)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-elevated border border-border flex items-center justify-between text-body-sm font-semibold text-ink cursor-pointer"
                    aria-expanded={isExpanded}
                  >
                    <span>Upcoming Events ({c.upcomingEvents.length})</span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-muted" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-muted" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="mt-2 space-y-1.5">
                      {c.upcomingEvents.slice(0, 3).map((ev) => (
                        <div
                          key={ev.id}
                          className="flex items-center justify-between gap-2 bg-elevated rounded-xl px-3 py-2 text-body-sm"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-ink truncate">{ev.title}</div>
                            <div className="text-micro text-muted">
                              {ev.when} · {ev.spotsLeft} spots left
                            </div>
                          </div>
                          <Button
                            variant={ev.rsvped ? 'secondary' : 'primary'}
                            size="sm"
                            onClick={() => onToggleRsvp(c.id, ev.id, ev.title, Boolean(ev.rsvped))}
                          >
                            {ev.rsvped ? 'Going ✓' : 'RSVP'}
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Button
                  variant={isJoined ? 'secondary' : 'primary'}
                  size="sm"
                  fullWidth
                  onClick={() => onToggleCommunity(c)}
                >
                  {isJoined
                    ? 'Joined ✓'
                    : c.requested
                    ? 'Approval Requested ✓'
                    : c.isPrivate
                    ? 'Request to Join'
                    : 'Join Community'}
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
