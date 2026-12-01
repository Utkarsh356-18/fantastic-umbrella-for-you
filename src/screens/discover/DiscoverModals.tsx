import React from 'react';
import { ChatSheet, SayHiSheet } from './ChatSheet';
import {
  CollabRequestSheet,
  CreateCommunitySheet,
  CreateRoomSheet,
  CreateSessionSheet,
} from './CreateModals';
import {
  FiltersSheet,
  InfoDetailSheet,
  ReportSheet,
  SafetySheet,
} from './ModerationSheets';
import { PlanItSheet } from './PlanItSheet';
import { useDiscoverState } from './useDiscoverState';

type DiscoverState = ReturnType<typeof useDiscoverState>;

export const DiscoverModals: React.FC<{ state: DiscoverState }> = ({ state }) => {
  return (
    <>
      <SayHiSheet
        target={state.openerTarget}
        openerText={state.openerText}
        onChangeText={state.setOpenerText}
        onClose={() => state.setOpenerTarget(null)}
        onSend={state.handleSendOpener}
      />

      <ChatSheet
        thread={state.activeChat}
        plannedSession={
          state.activeChat ? state.plannedByThread[state.activeChat.id] : undefined
        }
        onClose={() => state.setActiveChatUserId(null)}
        onSendMessage={(threadId, text) => {
          if (state.offline) {
            state.showToast('Offline — message queued', { tone: 'info' });
            return;
          }
          state.sendMessage(threadId, text);
        }}
        onOpenPlanIt={() =>
          state.activeChat && state.setPlanTargetThreadId(state.activeChat.id)
        }
        onConfirmShowedUp={(threadId) => {
          state.setPlannedByThread((prev) =>
            prev[threadId]
              ? { ...prev, [threadId]: { ...prev[threadId], confirmed: true } }
              : prev
          );
          state.showToast('Confirmed "Showed up"! Private rating saved.', {
            tone: 'success',
          });
        }}
        onVideoCall={(name) =>
          state.showToast(`Starting in-app video call with ${name} (no phone # shared)`)
        }
        onBlock={state.handleBlockPerson}
      />

      <PlanItSheet
        open={Boolean(state.planTargetThreadId)}
        onClose={() => state.setPlanTargetThreadId(null)}
        onConfirm={(plan) => {
          if (!state.planTargetThreadId) return;
          state.setPlannedByThread((prev) => ({
            ...prev,
            [state.planTargetThreadId!]: plan,
          }));
          state.setPlanTargetThreadId(null);
          state.showToast('Session planned in public place!', { tone: 'success' });
        }}
      />

      <FiltersSheet
        open={state.filtersOpen}
        onClose={() => state.setFiltersOpen(false)}
        areaFilter={state.areaFilter}
        onChangeArea={state.setAreaFilter}
        ageBandFilter={state.ageBandFilter}
        onChangeAgeBand={state.setAgeBandFilter}
        activityFilter={state.activityFilter}
        onChangeActivity={state.setActivityFilter}
        womenOnly={state.womenOnly}
        onChangeWomenOnly={state.setWomenOnly}
        sameLanguage={state.sameLanguage}
        onChangeSameLanguage={state.setSameLanguage}
        optInCollaborate={state.optInCollaborate}
        onChangeOptInCollaborate={state.setOptInCollaborate}
        activityMatchingOptIn={state.activityMatchingOptIn}
        onChangeActivityMatching={state.setActivityMatchingOptIn}
      />

      <SafetySheet
        open={state.safetyOpen}
        onClose={() => state.setSafetyOpen(false)}
        blockedUserIds={state.blockedUserIds}
        onClearBlocks={() => {
          state.blockedUserIds.forEach((id) => state.unblockUser(id));
          state.showToast('Cleared blocked users');
        }}
      />

      <ReportSheet
        target={state.reportTarget}
        reason={state.reportReason}
        onChangeReason={state.setReportReason}
        onClose={() => state.setReportTarget(null)}
        onSubmit={() => {
          if (!state.reportTarget) return;
          state.blockUser(state.reportTarget.id);
          state.setReportTarget(null);
          state.showToast('Report submitted (median action < 4h) & user blocked.', {
            tone: 'danger',
          });
        }}
      />

      <InfoDetailSheet
        payload={state.infoPayload}
        onClose={() => state.setInfoPayload(null)}
      />

      <CreateSessionSheet
        open={state.createSessionOpen}
        onClose={() => state.setCreateSessionOpen(false)}
        hostUserId={state.user.id}
        hostName={state.user.name}
        womenOnly={state.womenOnly}
        onCreate={(ses) => {
          state.addSession(ses);
          state.showToast('Session created!', { tone: 'success' });
        }}
      />

      <CollabRequestSheet
        target={state.collabModalTarget}
        note={state.collabNote}
        error={state.collabError}
        onChangeNote={(val) => {
          state.setCollabNote(val);
          state.setCollabError('');
        }}
        onClose={() => state.setCollabModalTarget(null)}
        onSubmit={state.handleSubmitCollabRequest}
      />

      <CreateRoomSheet
        open={state.createRoomOpen}
        onClose={() => state.setCreateRoomOpen(false)}
        onCreate={state.handleCreateRoom}
      />

      <CreateCommunitySheet
        open={state.createCommOpen}
        defaultModerator={state.user.name}
        onClose={() => state.setCreateCommOpen(false)}
        onCreate={state.handleCreateCommunity}
      />
    </>
  );
};
