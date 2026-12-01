import { useMemo, useState } from 'react';
import { useToast } from '../../components/ui';
import { useBlocks, useDm, useSocial, useUser } from '../../store';
import { SocialCircle, SocialSession } from '../../types';
import {
  BuilderAsk,
  CollaborateMode,
  CommunityCategory,
  CommunityItem,
  DiscoverSpace,
  FriendsMode,
  InfoDetailPayload,
  INITIAL_ASKS,
  INITIAL_COMMUNITIES,
  INITIAL_PEOPLE,
  INITIAL_ROOMS,
  PersonCard,
  PlannedSessionMeta,
  ProjectRoomItem,
  todayIsoDate,
} from './types';

export const DAILY_CAP = 8;

export function useDiscoverState(under18Prop: boolean) {
  const { user, under18: storeUnder18, offline } = useUser();
  const effectiveUnder18 = under18Prop || storeUnder18;
  const {
    sessions,
    circles,
    joinedCommunities,
    addSession,
    joinSession,
    joinCircle,
    joinCommunity,
  } = useSocial();
  const { threads, unreadTotal, sendMessage, markRead, startOrOpenThread } = useDm();
  const { blockedUserIds, isBlocked, blockUser, unblockUser } = useBlocks();
  const { toast, showToast, dismissToast } = useToast();

  const [space, setSpace] = useState<DiscoverSpace>('for_you');
  const [friendsMode, setFriendsMode] = useState<FriendsMode>('intros');
  const [collabMode, setCollabMode] = useState<CollaborateMode>('builders');
  const [communityCat, setCommunityCat] = useState<CommunityCategory>('Recommended');

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);

  const [areaFilter, setAreaFilter] = useState('All Pune');
  const [ageBandFilter, setAgeBandFilter] = useState('All');
  const [activityFilter, setActivityFilter] = useState('All');
  const [womenOnly, setWomenOnly] = useState(false);
  const [sameLanguage, setSameLanguage] = useState(false);
  const [optInCollaborate, setOptInCollaborate] = useState(true);
  const [activityMatchingOptIn, setActivityMatchingOptIn] = useState(true);

  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [confirmedShowedUpIds, setConfirmedShowedUpIds] = useState<string[]>([]);
  const [asks, setAsks] = useState<BuilderAsk[]>(INITIAL_ASKS);
  const [rooms, setRooms] = useState<ProjectRoomItem[]>(INITIAL_ROOMS);
  const [communities, setCommunities] = useState<CommunityItem[]>(INITIAL_COMMUNITIES);
  const [dailyCapState, setDailyCapState] = useState({ date: todayIsoDate(), count: 3 });
  const [dailyRequestsLeft, setDailyRequestsLeft] = useState(4);

  const cardsSeenToday =
    dailyCapState.date === todayIsoDate() ? dailyCapState.count : 0;

  const incrementDailyCap = () => {
    const today = todayIsoDate();
    setDailyCapState((prev) => ({
      date: today,
      count: prev.date === today ? Math.min(DAILY_CAP, prev.count + 1) : 1,
    }));
  };

  // Sheets & Modals
  const [openerTarget, setOpenerTarget] = useState<PersonCard | null>(null);
  const [openerText, setOpenerText] = useState('');
  const [activeChatUserId, setActiveChatUserId] = useState<string | null>(null);
  const [planTargetThreadId, setPlanTargetThreadId] = useState<string | null>(null);
  const [plannedByThread, setPlannedByThread] = useState<Record<string, PlannedSessionMeta>>({});
  const [createSessionOpen, setCreateSessionOpen] = useState(false);
  const [collabModalTarget, setCollabModalTarget] = useState<BuilderAsk | null>(null);
  const [collabNote, setCollabNote] = useState('');
  const [collabError, setCollabError] = useState('');
  const [createRoomOpen, setCreateRoomOpen] = useState(false);
  const [createCommOpen, setCreateCommOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<{ id: string; name: string } | null>(null);
  const [reportReason, setReportReason] = useState(
    'Romantic or sexual pressure (Friends is platonic)'
  );
  const [infoPayload, setInfoPayload] = useState<InfoDetailPayload | null>(null);

  const visibleThreads = useMemo(
    () => threads.filter((t) => !isBlocked(t.userId)),
    [threads, isBlocked]
  );

  const activeChat = useMemo(
    () => visibleThreads.find((t) => t.userId === activeChatUserId) ?? null,
    [visibleThreads, activeChatUserId]
  );

  const visiblePeople = useMemo(() => {
    if (effectiveUnder18) return [];
    return INITIAL_PEOPLE.filter((p) => {
      if (isBlocked(p.id) || dismissedIds.includes(p.id)) return false;
      if (womenOnly && p.gender !== 'woman') return false;
      if (areaFilter !== 'All Pune' && !p.area.toLowerCase().includes(areaFilter.toLowerCase()))
        return false;
      if (ageBandFilter !== 'All' && p.ageBand !== ageBandFilter) return false;
      if (activityFilter !== 'All' && p.sportTag !== activityFilter) return false;
      if (sameLanguage && !p.languages.includes('Marathi')) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!`${p.name} ${p.area} ${p.interests.join(' ')} ${p.vibe}`.toLowerCase().includes(q))
          return false;
      }
      return true;
    });
  }, [
    effectiveUnder18,
    isBlocked,
    dismissedIds,
    womenOnly,
    areaFilter,
    ageBandFilter,
    activityFilter,
    sameLanguage,
    searchQuery,
  ]);

  const visibleSessions = useMemo(() => {
    return sessions.filter((s) => {
      if (s.hostUserId && isBlocked(s.hostUserId)) return false;
      if (womenOnly && !s.womenOnly) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!`${s.title} ${s.place} ${s.type}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [sessions, isBlocked, womenOnly, searchQuery]);

  const visibleAsks = useMemo(
    () => asks.filter((a) => !isBlocked(a.authorUserId)),
    [asks, isBlocked]
  );

  const visibleCommunities = useMemo(() => {
    return communities.filter((c) => {
      const isJoined = joinedCommunities.includes(c.id);
      if (communityCat === 'My Communities' && !isJoined) return false;
      if (communityCat === 'Health' && c.category !== 'Health') return false;
      if (communityCat === 'Interests' && c.category !== 'Interests') return false;
      if (communityCat === 'Local' && c.category !== 'Local') return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!`${c.name} ${c.area} ${c.weeklyRitual}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [communities, joinedCommunities, communityCat, searchQuery]);

  const handleOpenSayHi = (p: PersonCard) => {
    setOpenerTarget(p);
    setOpenerText(p.prefilledOpener);
  };

  const handleSendOpener = () => {
    if (!openerTarget || !openerText.trim()) return;
    if (offline) {
      showToast('Offline — intro queued until connected', { tone: 'info' });
      return;
    }
    startOrOpenThread(openerTarget.id, openerTarget.reason, openerText.trim());
    setActiveChatUserId(openerTarget.id);
    incrementDailyCap();
    showToast(`Intro sent to ${openerTarget.name}`, { tone: 'success' });
    setOpenerTarget(null);
  };

  const handleBlockPerson = (id: string, name: string) => {
    blockUser(id);
    if (activeChatUserId === id) setActiveChatUserId(null);
    showToast(`${name} blocked across Discover & Messages`, { tone: 'danger' });
  };

  const handleToggleSession = (s: SocialSession) => {
    joinSession(s.id);
    showToast(s.joined ? 'Left session' : 'Spot reserved! Public place shared.');
  };

  const handleToggleCommunity = (c: CommunityItem) => {
    const isJoined = joinedCommunities.includes(c.id);
    if (c.isPrivate && !isJoined) {
      setCommunities((prev) =>
        prev.map((item) => (item.id === c.id ? { ...item, requested: true } : item))
      );
      showToast(`Join request sent to ${c.name} moderators`);
      return;
    }
    joinCommunity(c.id);
    showToast(isJoined ? `Left ${c.name}` : `Joined ${c.name}!`);
  };

  const handleToggleCircle = (c: SocialCircle) => {
    joinCircle(c.id);
    showToast(c.joined ? 'Exited Circle' : 'Joined 4-week Friend Circle!');
  };

  const handleSubmitCollabRequest = () => {
    if (dailyRequestsLeft <= 0) {
      setCollabError('Daily collaboration request limit reached (4/4). Try again tomorrow.');
      return;
    }
    if (!collabNote.trim() || collabNote.trim().length < 10) {
      setCollabError('Please include a short note (what, why them, and time ask).');
      return;
    }
    const lower = collabNote.toLowerCase();
    if (lower.includes('invest') || lower.includes('send money') || lower.includes('mlm')) {
      setCollabError('Anti-scam policy: financial pitches are not allowed in first messages.');
      return;
    }
    if (!collabModalTarget) return;
    setAsks((prev) =>
      prev.map((a) => (a.id === collabModalTarget.id ? { ...a, requested: true } : a))
    );
    setDailyRequestsLeft((n) => Math.max(0, n - 1));
    showToast(`Collaboration request sent to ${collabModalTarget.author}`, { tone: 'success' });
    setCollabModalTarget(null);
    setCollabNote('');
    setCollabError('');
  };

  const handleCreateRoom = (title: string, goal: string, checkIn: string): string | null => {
    if (!title.trim() || !goal.trim() || !checkIn.trim()) {
      return 'Project Rooms require a title, written goal, and first check-in date.';
    }
    setRooms((prev) => [
      {
        id: `room_${Date.now()}`,
        title: title.trim(),
        goal: goal.trim(),
        members: [user.name],
        cadence: 'Weekly check-in',
        nextCheckIn: checkIn.trim(),
        weeksRemaining: 4,
        notes: 'Room created — invite a collaborator from Builder Matches.',
      },
      ...prev,
    ]);
    showToast('Project Room created', { tone: 'success' });
    return null;
  };

  const handleCreateCommunity = (
    name: string,
    rules: string,
    mods: string,
    plan: string
  ): string | null => {
    if (!name.trim() || !rules.trim() || !mods.trim() || !plan.trim()) {
      return 'Founders must provide rules, moderator team, and a first-month plan.';
    }
    const newId = `com_${Date.now()}`;
    setCommunities((prev) => [
      {
        id: newId,
        name: name.trim(),
        category: 'Local',
        area: user.city,
        membersCount: 1,
        healthScore: 100,
        replyRate: 'New',
        moderators: mods.split(',').map((s) => s.trim()).filter(Boolean),
        rules: rules.split('\n').map((s) => s.trim()).filter(Boolean),
        weeklyRitual: plan.trim(),
        upcomingEvents: [
          {
            id: `ev_${Date.now()}`,
            title: 'Welcome & First-Month Kickoff',
            when: 'Sun · 10:00 AM',
            spotsLeft: 10,
          },
        ],
        reason: `Founded by ${user.name}`,
      },
      ...prev,
    ]);
    joinCommunity(newId);
    showToast('Community created', { tone: 'success' });
    return null;
  };

  const handleDismissPerson = (p: PersonCard, reason: 'not_for_me' | 'fewer') => {
    setDismissedIds((prev) => [...prev, p.id]);
    incrementDailyCap();
    showToast(
      reason === 'not_for_me' ? 'Noted — not for you' : `Showing fewer like ${p.sportTag}`
    );
  };

  const handleOpenThreadById = (threadId: string) => {
    const found = visibleThreads.find((t) => t.id === threadId);
    if (found) {
      markRead(found.id);
      setActiveChatUserId(found.userId);
    }
  };

  const handleConfirmShowedUp = (id: string) => {
    setConfirmedShowedUpIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    showToast('Confirmed "Showed up"! Trust record updated.', { tone: 'success' });
  };

  const handleToggleRsvp = (
    commId: string,
    evId: string,
    title: string,
    wasRsvped: boolean
  ) => {
    setCommunities((prev) =>
      prev.map((c) =>
        c.id === commId
          ? {
              ...c,
              upcomingEvents: c.upcomingEvents.map((ev) =>
                ev.id === evId ? { ...ev, rsvped: !ev.rsvped } : ev
              ),
            }
          : c
      )
    );
    showToast(wasRsvped ? 'RSVP cancelled' : `RSVP confirmed for ${title}`);
  };

  return {
    user,
    offline,
    effectiveUnder18,
    circles,
    joinedCommunities,
    unreadTotal,
    blockedUserIds,
    toast,
    showToast,
    dismissToast,
    space,
    setSpace,
    friendsMode,
    setFriendsMode,
    collabMode,
    setCollabMode,
    communityCat,
    setCommunityCat,
    searchOpen,
    setSearchOpen,
    searchQuery,
    setSearchQuery,
    filtersOpen,
    setFiltersOpen,
    safetyOpen,
    setSafetyOpen,
    areaFilter,
    setAreaFilter,
    ageBandFilter,
    setAgeBandFilter,
    activityFilter,
    setActivityFilter,
    womenOnly,
    setWomenOnly,
    sameLanguage,
    setSameLanguage,
    optInCollaborate,
    setOptInCollaborate,
    activityMatchingOptIn,
    setActivityMatchingOptIn,
    dismissedIds,
    setDismissedIds,
    confirmedShowedUpIds,
    setConfirmedShowedUpIds,
    rooms,
    communities,
    setCommunities,
    cardsSeenToday,
    incrementDailyCap,
    dailyRequestsLeft,
    openerTarget,
    setOpenerTarget,
    openerText,
    setOpenerText,
    activeChat,
    setActiveChatUserId,
    planTargetThreadId,
    setPlanTargetThreadId,
    plannedByThread,
    setPlannedByThread,
    createSessionOpen,
    setCreateSessionOpen,
    collabModalTarget,
    setCollabModalTarget,
    collabNote,
    setCollabNote,
    collabError,
    setCollabError,
    createRoomOpen,
    setCreateRoomOpen,
    createCommOpen,
    setCreateCommOpen,
    reportTarget,
    setReportTarget,
    reportReason,
    setReportReason,
    infoPayload,
    setInfoPayload,
    visibleThreads,
    visiblePeople,
    visibleSessions,
    visibleAsks,
    visibleCommunities,
    handleOpenSayHi,
    handleSendOpener,
    handleBlockPerson,
    handleToggleSession,
    handleToggleCommunity,
    handleToggleCircle,
    handleSubmitCollabRequest,
    handleCreateRoom,
    handleCreateCommunity,
    handleDismissPerson,
    handleOpenThreadById,
    handleConfirmShowedUp,
    handleToggleRsvp,
    sendMessage,
    markRead,
    addSession,
    blockUser,
    unblockUser,
  };
}
