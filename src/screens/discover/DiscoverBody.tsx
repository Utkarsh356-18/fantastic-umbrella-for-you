import React from 'react';
import { EmptyState, ErrorBanner } from '../../components/ui';
import { CollaborateTab } from './CollaborateTab';
import { ForYouTab } from './ForYouTab';
import { FriendsTab } from './FriendsTab';
import { GroupsTab } from './GroupsTab';
import { DAILY_CAP, useDiscoverState } from './useDiscoverState';

type DiscoverState = ReturnType<typeof useDiscoverState>;

interface DiscoverBodyProps {
  state: DiscoverState;
  stateMode: 'default' | 'loading' | 'empty' | 'error';
}

export const DiscoverBody: React.FC<DiscoverBodyProps> = ({ state, stateMode }) => {
  if (stateMode === 'loading') {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-28 rounded-2xl bg-surface animate-pulse" />
        ))}
      </div>
    );
  }

  if (stateMode === 'error') {
    return <ErrorBanner message="Could not load Discover right now. Please try again." />;
  }

  if (stateMode === 'empty') {
    return (
      <EmptyState
        title="Nothing to discover yet"
        description="Adjust your filters or check back tomorrow for fresh local matches."
        action={{ label: 'Open Filters', onClick: () => state.setFiltersOpen(true) }}
      />
    );
  }

  if (state.space === 'for_you') {
    return (
      <ForYouTab
        under18={state.effectiveUnder18}
        cardsSeenToday={state.cardsSeenToday}
        dailyCap={DAILY_CAP}
        visiblePeople={state.visiblePeople}
        visibleSessions={state.visibleSessions}
        communities={state.communities}
        joinedCommunities={state.joinedCommunities}
        asks={state.visibleAsks}
        optInCollaborate={state.optInCollaborate}
        threads={state.visibleThreads}
        onSayHi={state.handleOpenSayHi}
        onDismissPerson={state.handleDismissPerson}
        onReportPerson={(id, name) => state.setReportTarget({ id, name })}
        onBlockPerson={state.handleBlockPerson}
        onToggleSession={state.handleToggleSession}
        onToggleCommunity={state.handleToggleCommunity}
        onOpenCollab={(ask) => {
          state.setCollabError('');
          state.setCollabModalTarget(ask);
        }}
        onOpenThread={state.handleOpenThreadById}
        onOpenAllSessions={() => {
          state.setSpace('friends');
          state.setFriendsMode('sessions');
        }}
        onOpenGroups={() => state.setSpace('communities')}
        onOpenCollaborate={() => state.setSpace('collaborate')}
        onCreateSession={() => state.setCreateSessionOpen(true)}
        onOpenInfo={state.setInfoPayload}
      />
    );
  }

  if (state.space === 'friends') {
    return (
      <FriendsTab
        under18={state.effectiveUnder18}
        friendsMode={state.friendsMode}
        onChangeMode={state.setFriendsMode}
        areaFilter={state.areaFilter}
        womenOnly={state.womenOnly}
        onOpenFilters={() => state.setFiltersOpen(true)}
        visiblePeople={state.visiblePeople}
        visibleSessions={state.visibleSessions}
        circles={state.circles}
        confirmedShowedUpIds={state.confirmedShowedUpIds}
        onSayHi={state.handleOpenSayHi}
        onBlockPerson={state.handleBlockPerson}
        onReportPerson={(id, name) => state.setReportTarget({ id, name })}
        onOpenCreateSession={() => state.setCreateSessionOpen(true)}
        onToggleSession={state.handleToggleSession}
        onConfirmShowedUp={state.handleConfirmShowedUp}
        onToggleCircle={state.handleToggleCircle}
        onOpenInfo={state.setInfoPayload}
      />
    );
  }

  if (state.space === 'collaborate') {
    return (
      <CollaborateTab
        under18={state.effectiveUnder18}
        user={state.user}
        collabMode={state.collabMode}
        onChangeMode={state.setCollabMode}
        dailyRequestsLeft={state.dailyRequestsLeft}
        asks={state.visibleAsks}
        rooms={state.rooms}
        onOpenCollabModal={(ask) => {
          state.setCollabError('');
          state.setCollabModalTarget(ask);
        }}
        onOpenCreateRoom={() => state.setCreateRoomOpen(true)}
        onReserveFocusSeat={() =>
          state.showToast('Reserved spot for 60-min Focus Session', { tone: 'success' })
        }
        onMatchAccountability={() =>
          state.showToast('Accountability pairing preference saved', { tone: 'success' })
        }
        onOpenInfo={state.setInfoPayload}
      />
    );
  }

  return (
    <GroupsTab
      communityCat={state.communityCat}
      onChangeCategory={state.setCommunityCat}
      visibleCommunities={state.visibleCommunities}
      joinedCommunities={state.joinedCommunities}
      onOpenCreateCommunity={() => state.setCreateCommOpen(true)}
      onToggleCommunity={state.handleToggleCommunity}
      onToggleRsvp={state.handleToggleRsvp}
      onOpenInfo={state.setInfoPayload}
    />
  );
};
