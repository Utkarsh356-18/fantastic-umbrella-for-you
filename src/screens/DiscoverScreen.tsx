import React, { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  ShieldCheck,
  Bell,
  Sparkles,
  Users,
  Briefcase,
  Compass,
  MapPin,
  Clock,
  Check,
  X,
  MessageCircle,
  Calendar,
  Flag,
  Ban,
  Plus,
  ChevronRight,
  Lock,
  HeartHandshake,
  AlertTriangle,
  CheckCircle2,
  UserCheck,
  Video,
  Share2,
  ThumbsDown,
  Info,
} from 'lucide-react';
import { usePersistedState } from '../utils/storage';

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

type DiscoverSpace = 'for_you' | 'friends' | 'collaborate' | 'communities';
type FriendsMode = 'intros' | 'nearby' | 'sessions' | 'circles';
type CollaborateMode = 'builders' | 'asks' | 'rooms' | 'cowork';
type CommunityCategory = 'Recommended' | 'Health' | 'Interests' | 'Local' | 'My Communities';

interface PersonCard {
  id: string;
  name: string;
  initials: string;
  ageBand: string;
  gender: 'woman' | 'man' | 'other';
  area: string;
  interests: string[];
  vibe: string;
  languages: string[];
  availability: string;
  promptQuestion: string;
  promptAnswer: string;
  verification: ('Phone' | 'Selfie' | 'ID' | 'Pro')[];
  showedUpCount: number;
  reason: string;
  sportTag: string;
  paceBand: string;
  prefilledOpener: string;
  isWeeklyIntro?: boolean;
}

interface SessionItem {
  id: string;
  title: string;
  type: 'Run' | 'Walk' | 'Gym' | 'Cook-along' | 'Coffee' | 'Co-work';
  hostName: string;
  place: string;
  time: string;
  capacity: number;
  attendees: number;
  joined: boolean;
  womenOnly?: boolean;
  confirmedShowedUp?: boolean;
  trustedContactShared?: boolean;
}

interface CircleItem {
  id: string;
  name: string;
  focus: string;
  cadence: string;
  membersCount: number;
  maxMembers: number;
  weeksLeft: number;
  joined: boolean;
}

interface BuilderAsk {
  id: string;
  author: string;
  initials: string;
  area: string;
  kind: 'Ask' | 'Offer';
  building: string;
  stage: 'Idea' | 'Early' | 'Live';
  title: string;
  lookingFor: string;
  offers: string;
  timeCommit: string;
  expiresInDays: number;
  verifiedLink?: string;
  reason: string;
  requested?: boolean;
}

interface ProjectRoomItem {
  id: string;
  title: string;
  goal: string;
  members: string[];
  cadence: string;
  nextCheckIn: string;
  weeksRemaining: number;
  notes: string;
}

interface CommunityItem {
  id: string;
  name: string;
  category: 'Health' | 'Interests' | 'Local';
  area: string;
  membersCount: number;
  healthScore: number;
  replyRate: string;
  moderators: string[];
  rules: string[];
  weeklyRitual: string;
  upcomingEvents: { id: string; title: string; when: string; spotsLeft: number; rsvped?: boolean }[];
  isPrivate?: boolean;
  joined: boolean;
  requested?: boolean;
  reason?: string;
  isHealth?: boolean;
}

interface ChatThread {
  id: string;
  personId: string;
  name: string;
  initials: string;
  reason: string;
  messages: { id: string; from: 'me' | 'them' | 'system'; text: string; time: string }[];
  plannedSession?: { type: string; place: string; time: string; trustedShared: boolean; confirmed: boolean; rated?: boolean };
}

/* -------------------------------------------------------------------------- */
/* MOCK DATA (Pune-first launch, realistic personas from PRD)                 */
/* -------------------------------------------------------------------------- */

const INITIAL_PEOPLE: PersonCard[] = [
  {
    id: 'p_meera',
    name: 'Meera',
    initials: 'M',
    ageBand: '30–35',
    gender: 'woman',
    area: 'Koregaon Park',
    interests: ['Morning Running', 'Filter Coffee', 'Half Marathon'],
    vibe: 'Morning runner, Sunday cook',
    languages: ['English', 'Hindi', 'Marathi'],
    availability: 'Sat & Sun · 6:15 AM',
    promptQuestion: 'A perfect weekend is…',
    promptAnswer: 'An easy 6 km loop along Lane 7 followed by South Indian breakfast.',
    verification: ['Phone', 'Selfie', 'ID'],
    showedUpCount: 14,
    reason: 'You both run 6 km on Saturday mornings in Koregaon Park (~5:40/km)',
    sportTag: 'Run',
    paceBand: '5:30–6:00/km',
    prefilledOpener: 'Hey Meera! Saw we both do 6 km Saturday morning loops around Koregaon Park — want to pace one together this weekend?',
    isWeeklyIntro: true,
  },
  {
    id: 'p_rohan',
    name: 'Rohan',
    initials: 'R',
    ageBand: '26–30',
    gender: 'man',
    area: 'Baner',
    interests: ['Strength Training', 'Veg High-Protein', 'Mobility'],
    vibe: 'Evening lifter, meal-prep nerd',
    languages: ['English', 'Hindi'],
    availability: 'Mon, Wed, Fri · 6:30 PM',
    promptQuestion: 'Currently building…',
    promptAnswer: 'Consistency on compound lifts and quick 25g-protein vegetarian dinners.',
    verification: ['Phone', 'Selfie'],
    showedUpCount: 9,
    reason: 'You both log evening upper-body strength and vegetarian protein goals',
    sportTag: 'Weight Training',
    paceBand: 'Intermediate',
    prefilledOpener: 'Hi Rohan! Looks like we share the evening strength + veg protein routine. Down for a spotter/gym session this week?',
    isWeeklyIntro: true,
  },
  {
    id: 'p_priya',
    name: 'Priya',
    initials: 'P',
    ageBand: '28–33',
    gender: 'woman',
    area: 'Aundh',
    interests: ['Brisk Walking', 'Podcasts', 'Strength Basics'],
    vibe: 'Returning to fitness, calm mornings',
    languages: ['English', 'Marathi'],
    availability: 'Tue & Thu · 7:00 AM',
    promptQuestion: 'What helps me show up…',
    promptAnswer: 'Knowing someone is waiting at the park gate at 7 AM sharp.',
    verification: ['Phone', 'Selfie'],
    showedUpCount: 7,
    reason: 'Both prefer early-morning low-pressure park walks & consistency',
    sportTag: 'Walk',
    paceBand: 'Easy / Conversational',
    prefilledOpener: 'Hey Priya! I also love calm 7 AM walks to start the day — fancy a 40-min walk at Aundh Botanical Park?',
    isWeeklyIntro: true,
  },
  {
    id: 'p_sana',
    name: 'Sana',
    initials: 'S',
    ageBand: '21–25',
    gender: 'woman',
    area: 'Viman Nagar',
    interests: ['Books', 'Home Cooking', 'Yoga'],
    vibe: 'Student, quiet cafes & Sunday cook-alongs',
    languages: ['English', 'Hindi'],
    availability: 'Sun · 4:00 PM',
    promptQuestion: 'A perfect weekend is…',
    promptAnswer: 'Reading in a quiet courtyard and trying one new 20-minute recipe.',
    verification: ['Phone', 'Selfie'],
    showedUpCount: 11,
    reason: 'You both saved high-protein quick recipes and Sunday yoga sessions',
    sportTag: 'Yoga',
    paceBand: 'All levels',
    prefilledOpener: 'Hi Sana! Saw you’re into quiet Sunday cook-alongs and yoga — would love to swap a quick recipe or join a session.',
  },
];

const INITIAL_SESSIONS: SessionItem[] = [
  {
    id: 'ses_1',
    title: 'Saturday 6 km Easy Loop',
    type: 'Run',
    hostName: 'Meera',
    place: 'Osho Teerth Park Gate (Public)',
    time: 'Sat · 6:30 AM (45 min)',
    capacity: 6,
    attendees: 4,
    joined: false,
    womenOnly: false,
  },
  {
    id: 'ses_2',
    title: 'Women-Only Morning Walk & Coffee',
    type: 'Walk',
    hostName: 'Priya',
    place: 'Balewadi High Street Plaza (Public)',
    time: 'Sun · 7:15 AM (50 min)',
    capacity: 5,
    attendees: 3,
    joined: false,
    womenOnly: true,
  },
  {
    id: 'ses_3',
    title: 'Veg High-Protein Meal Prep Cook-Along',
    type: 'Cook-along',
    hostName: 'Rohan',
    place: 'Live Video + Kitchen Check-in',
    time: 'Sun · 5:30 PM (45 min)',
    capacity: 6,
    attendees: 4,
    joined: true,
    confirmedShowedUp: false,
    trustedContactShared: true,
  },
];

const INITIAL_CIRCLES: CircleItem[] = [
  {
    id: 'cir_1',
    name: 'KP Saturday Sunrise Runners',
    focus: '4-week 5–7 km consistent Saturday loop',
    cadence: 'Every Sat · 6:30 AM',
    membersCount: 5,
    maxMembers: 6,
    weeksLeft: 3,
    joined: false,
  },
  {
    id: 'cir_2',
    name: 'Pune Evening Strength Crew',
    focus: '3x/week check-in + form feedback',
    cadence: 'Tue & Thu · 7:00 PM',
    membersCount: 4,
    maxMembers: 6,
    weeksLeft: 4,
    joined: true,
  },
];

const INITIAL_ASKS: BuilderAsk[] = [
  {
    id: 'ask_1',
    author: 'Aman',
    initials: 'A',
    area: 'Kothrud · Pune',
    kind: 'Ask',
    building: 'Habit-first strength tracker for Indian home cooks',
    stage: 'Early',
    title: 'Looking for a Product Designer for a 4-week MVP sprint',
    lookingFor: 'Design partner (UI/UX)',
    offers: 'Full-stack engineering + user research with 40 runners',
    timeCommit: '6 hrs/week · evenings',
    expiresInDays: 24,
    verifiedLink: 'LinkedIn & GitHub verified',
    reason: 'Complements your fitness + nutrition product interest',
  },
  {
    id: 'ask_2',
    author: 'Neha',
    initials: 'N',
    area: 'Baner · Pune',
    kind: 'Offer',
    building: 'Independent nutrition & sports science writer',
    stage: 'Live',
    title: 'Can review pitch decks & onboarding copy for health founders',
    lookingFor: 'Accountability partner for weekly writing',
    offers: 'Product copy & nutrition accuracy review',
    timeCommit: '2 hrs/week',
    expiresInDays: 18,
    verifiedLink: 'Portfolio verified',
    reason: 'Matches your Collaborate accountability preference',
  },
];

const INITIAL_ROOMS: ProjectRoomItem[] = [
  {
    id: 'room_1',
    title: '4-Week Half Marathon + Fuel Playbook',
    goal: 'Ship a clean 28-day training & vegetarian fueling guide',
    members: ['You', 'Aman'],
    cadence: 'Check-in every Wed · 8:00 PM',
    nextCheckIn: 'Wed · 8:00 PM',
    weeksRemaining: 3,
    notes: 'Week 1 milestone: finalize 5 pre-run snack templates.',
  },
];

const INITIAL_COMMUNITIES: CommunityItem[] = [
  {
    id: 'com_1',
    name: 'Pune Sunrise Runners',
    category: 'Health',
    area: 'Pune · Citywide',
    membersCount: 540,
    healthScore: 96,
    replyRate: '88% replies < 4h',
    moderators: ['Meera K.', 'Vikram D.'],
    rules: [
      'All paces welcome; no pace-shaming.',
      'Public meeting spots only for first runs.',
      'No medical advice or extreme-diet promotion.',
    ],
    weeklyRitual: 'Monday 7 AM: Drop your 1-line weekly run intention',
    upcomingEvents: [
      { id: 'ev_1', title: 'Saturday 6 km Koregaon Park Loop', when: 'Sat · 6:30 AM', spotsLeft: 4 },
      { id: 'ev_2', title: 'Beginner 3 km Walk-Jog', when: 'Sun · 7:00 AM', spotsLeft: 6 },
      { id: 'ev_3', title: 'Monday Intention Thread', when: 'Mon · 7:00 AM', spotsLeft: 25 },
    ],
    joined: true,
    reason: 'Matches your Saturday morning running rhythm',
    isHealth: true,
  },
  {
    id: 'com_2',
    name: 'Vegetarian Muscle & Home Cooking',
    category: 'Health',
    area: 'Pune & Online',
    membersCount: 184,
    healthScore: 94,
    replyRate: '82% replies < 6h',
    moderators: ['Rohan S.'],
    rules: [
      'Share realistic, budget-friendly whole-food meals.',
      'No supplement spam or extreme restriction claims.',
    ],
    weeklyRitual: 'Sunday 5 PM: 20-minute protein meal prep photo thread',
    upcomingEvents: [
      { id: 'ev_4', title: 'Paneer & Lentil Bowl Cook-Along', when: 'Sun · 5:30 PM', spotsLeft: 3 },
      { id: 'ev_5', title: 'Post-Workout Smoothie Swap', when: 'Tue · 8:00 PM', spotsLeft: 8 },
      { id: 'ev_6', title: 'Weekly Grocery List Share', when: 'Thu · 7:00 PM', spotsLeft: 12 },
    ],
    joined: false,
    reason: 'Aligned with your daily protein target in Fuel',
    isHealth: true,
  },
  {
    id: 'com_3',
    name: 'Pune Quiet Books & Coffee',
    category: 'Interests',
    area: 'Koregaon Park & Viman Nagar',
    membersCount: 92,
    healthScore: 91,
    replyRate: '79% replies < 8h',
    moderators: ['Sana M.'],
    rules: [
      'Small tables (max 8 per meetup) so everyone speaks.',
      'Phones away during the 45-min reading block.',
    ],
    weeklyRitual: 'Thursday: Share 1 paragraph you loved this week',
    upcomingEvents: [
      { id: 'ev_7', title: 'Silent Reading + Tea (Max 8)', when: 'Sun · 4:00 PM', spotsLeft: 2 },
      { id: 'ev_8', title: 'Thursday Paragraph Thread', when: 'Thu · 8:00 PM', spotsLeft: 15 },
      { id: 'ev_9', title: 'Book Swap Walk', when: 'Next Sat · 9:00 AM', spotsLeft: 5 },
    ],
    joined: false,
    reason: 'Great low-pressure weekend social ritual near you',
  },
  {
    id: 'com_4',
    name: 'Pune Indie Builders & Side Projects',
    category: 'Local',
    area: 'Baner & Kothrud',
    membersCount: 128,
    healthScore: 93,
    replyRate: '85% replies < 5h',
    moderators: ['Aman P.', 'Neha R.'],
    rules: [
      'No cold pitching, MLM, or crypto/investment spam.',
      'Show what you shipped this week.',
    ],
    weeklyRitual: 'Friday 6 PM: 3-line Demo & Blocker check-in',
    upcomingEvents: [
      { id: 'ev_10', title: '60-Min Focus Co-Working', when: 'Wed · 7:00 PM', spotsLeft: 3 },
      { id: 'ev_11', title: 'Friday Demo Thread', when: 'Fri · 6:00 PM', spotsLeft: 20 },
      { id: 'ev_12', title: 'Coffee & Feedback Table', when: 'Sat · 11:00 AM', spotsLeft: 4 },
    ],
    isPrivate: true,
    joined: false,
    reason: 'Active local builders meeting weekly in person',
  },
];

const INITIAL_CHATS: ChatThread[] = [
  {
    id: 'chat_1',
    personId: 'p_meera',
    name: 'Meera',
    initials: 'M',
    reason: 'Both run 6 km on Saturday mornings in Koregaon Park',
    messages: [
      { id: 'm1', from: 'me', text: 'Hey Meera! Saw we both do 6 km Saturday loops around KP — want to pace one together?', time: 'Yesterday' },
      { id: 'm2', from: 'them', text: 'Would love that! I usually start around 6:30 AM near Osho Teerth Park.', time: 'Yesterday' },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* MAIN DISCOVER SCREEN                                                       */
/* -------------------------------------------------------------------------- */

export const DiscoverScreen: React.FC<{
  under18?: boolean;
  onOpenDm?: () => void;
}> = ({ under18 = false, onOpenDm }) => {
  const [space, setSpace] = usePersistedState<DiscoverSpace>('discover_space', 'for_you');
  const [friendsMode, setFriendsMode] = usePersistedState<FriendsMode>('discover_friends_mode', 'intros');
  const [collabMode, setCollabMode] = usePersistedState<CollaborateMode>('discover_collab_mode', 'builders');
  const [communityCat, setCommunityCat] = usePersistedState<CommunityCategory>('discover_comm_cat', 'Recommended');

  // Top bar utilities
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Filters & Preferences (FR-FR5, FR-F1)
  const [areaFilter, setAreaFilter] = usePersistedState<string>('discover_area_filter', 'All Pune');
  const [ageBandFilter, setAgeBandFilter] = usePersistedState<string>('discover_age_filter', 'All');
  const [activityFilter, setActivityFilter] = usePersistedState<string>('discover_activity_filter', 'All');
  const [womenOnly, setWomenOnly] = usePersistedState<boolean>('discover_women_only', false);
  const [sameLanguage, setSameLanguage] = usePersistedState<boolean>('discover_same_lang', false);
  const [optInCollaborate, setOptInCollaborate] = usePersistedState<boolean>('discover_opt_collab', true);
  const [activityMatchingOptIn, setActivityMatchingOptIn] = usePersistedState<boolean>('discover_opt_activity', true);

  // Core interactive state
  const [people] = useState<PersonCard[]>(INITIAL_PEOPLE);
  const [dismissedIds, setDismissedIds] = usePersistedState<string[]>('discover_dismissed', []);
  const [blockedIds, setBlockedIds] = usePersistedState<string[]>('discover_blocked', []);
  const [sessions, setSessions] = usePersistedState<SessionItem[]>('discover_sessions', INITIAL_SESSIONS);
  const [circles, setCircles] = usePersistedState<CircleItem[]>('discover_circles', INITIAL_CIRCLES);
  const [asks, setAsks] = usePersistedState<BuilderAsk[]>('discover_asks', INITIAL_ASKS);
  const [rooms, setRooms] = usePersistedState<ProjectRoomItem[]>('discover_rooms', INITIAL_ROOMS);
  const [communities, setCommunities] = usePersistedState<CommunityItem[]>('discover_communities', INITIAL_COMMUNITIES);
  const [chats, setChats] = usePersistedState<ChatThread[]>('discover_chats', INITIAL_CHATS);

  // Daily cap (FR-F1: max 8 cards per day)
  const [cardsSeenToday, setCardsSeenToday] = usePersistedState<number>('discover_cards_seen', 3);
  const [dailyRequestsLeft, setDailyRequestsLeft] = usePersistedState<number>('discover_collab_left', 4);

  // Modals / Sheets
  const [openerTarget, setOpenerTarget] = useState<PersonCard | null>(null);
  const [openerText, setOpenerText] = useState('');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [planModalChatId, setPlanModalChatId] = useState<string | null>(null);
  const [planType, setPlanType] = useState<'Run' | 'Walk' | 'Coffee' | 'Cook-along'>('Run');
  const [planPlace, setPlanPlace] = useState('Osho Teerth Park Main Gate (Public)');
  const [planTime, setPlanTime] = useState('Sat · 6:30 AM');
  const [shareTrusted, setShareTrusted] = useState(true);

  const [createSessionOpen, setCreateSessionOpen] = useState(false);
  const [newSesTitle, setNewSesTitle] = useState('');
  const [newSesType, setNewSesType] = useState<'Run' | 'Walk' | 'Gym' | 'Cook-along' | 'Coffee'>('Run');
  const [newSesPlace, setNewSesPlace] = useState('');
  const [newSesTime, setNewSesTime] = useState('');

  const [collabModalTarget, setCollabModalTarget] = useState<BuilderAsk | null>(null);
  const [collabNote, setCollabNote] = useState('');
  const [collabError, setCollabError] = useState('');

  const [createRoomOpen, setCreateRoomOpen] = useState(false);
  const [newRoomTitle, setNewRoomTitle] = useState('');
  const [newRoomGoal, setNewRoomGoal] = useState('');
  const [newRoomCheckIn, setNewRoomCheckIn] = useState('');
  const [roomError, setRoomError] = useState('');

  const [createCommOpen, setCreateCommOpen] = useState(false);
  const [newCommName, setNewCommName] = useState('');
  const [newCommRules, setNewCommRules] = useState('');
  const [newCommMods, setNewCommMods] = useState('You');
  const [newCommPlan, setNewCommPlan] = useState('');
  const [commError, setCommError] = useState('');

  const [reportTarget, setReportTarget] = useState<{ id: string; name: string } | null>(null);
  const [reportReason, setReportReason] = useState('Romantic or sexual pressure (Friends is platonic)');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  // Filtered people respecting blocks, dismissals, under18, women-only, area, search
  const visiblePeople = useMemo(() => {
    if (under18) return [];
    return people.filter((p) => {
      if (blockedIds.includes(p.id) || dismissedIds.includes(p.id)) return false;
      if (womenOnly && p.gender !== 'woman') return false;
      if (areaFilter !== 'All Pune' && !p.area.toLowerCase().includes(areaFilter.toLowerCase())) return false;
      if (ageBandFilter !== 'All' && p.ageBand !== ageBandFilter) return false;
      if (activityFilter !== 'All' && p.sportTag !== activityFilter) return false;
      if (sameLanguage && !p.languages.includes('Marathi')) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${p.name} ${p.area} ${p.interests.join(' ')} ${p.vibe}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [people, blockedIds, dismissedIds, under18, womenOnly, areaFilter, ageBandFilter, activityFilter, sameLanguage, searchQuery]);

  const visibleSessions = useMemo(() => {
    return sessions.filter((s) => {
      if (womenOnly && !s.womenOnly) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!`${s.title} ${s.place} ${s.type}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [sessions, womenOnly, searchQuery]);

  const visibleCommunities = useMemo(() => {
    return communities.filter((c) => {
      if (communityCat === 'My Communities' && !c.joined) return false;
      if (communityCat === 'Health' && c.category !== 'Health') return false;
      if (communityCat === 'Interests' && c.category !== 'Interests') return false;
      if (communityCat === 'Local' && c.category !== 'Local') return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!`${c.name} ${c.area} ${c.weeklyRitual}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [communities, communityCat, searchQuery]);

  const handleOpenSayHi = (p: PersonCard) => {
    setOpenerTarget(p);
    setOpenerText(p.prefilledOpener);
  };

  const handleSendOpener = () => {
    if (!openerTarget || !openerText.trim()) return;
    const existing = chats.find((c) => c.personId === openerTarget.id);
    if (existing) {
      setActiveChatId(existing.id);
    } else {
      const newChat: ChatThread = {
        id: `chat_${Date.now()}`,
        personId: openerTarget.id,
        name: openerTarget.name,
        initials: openerTarget.initials,
        reason: openerTarget.reason,
        messages: [
          { id: `m_${Date.now()}`, from: 'me', text: openerText.trim(), time: 'Just now' },
          {
            id: `m_${Date.now() + 1}`,
            from: 'system',
            text: `Waiting for ${openerTarget.name} to accept your intro (mutual consent required).`,
            time: 'Just now',
          },
        ],
      };
      setChats((prev) => [newChat, ...prev]);
      setActiveChatId(newChat.id);
    }
    setCardsSeenToday((n) => Math.min(8, n + 1));
    setOpenerTarget(null);
    showToast(`Intro sent to ${openerTarget.name}`);
  };

  const handleBlockPerson = (id: string, name: string) => {
    setBlockedIds((prev) => [...prev, id]);
    setChats((prev) => prev.filter((c) => c.personId !== id));
    if (activeChatId) setActiveChatId(null);
    showToast(`${name} blocked and removed from suggestions & history`);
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
      setCollabError('Anti-scam policy: financial pitches or recruitment are not allowed in first messages.');
      return;
    }
    if (!collabModalTarget) return;
    setAsks((prev) =>
      prev.map((a) => (a.id === collabModalTarget.id ? { ...a, requested: true } : a))
    );
    setDailyRequestsLeft((n) => Math.max(0, n - 1));
    setCollabModalTarget(null);
    setCollabNote('');
    setCollabError('');
    showToast(`Collaboration request sent to ${collabModalTarget.author}`);
  };

  const handleCreateRoom = () => {
    if (!newRoomTitle.trim() || !newRoomGoal.trim() || !newRoomCheckIn.trim()) {
      setRoomError('Project Rooms require a title, written goal, and first check-in date.');
      return;
    }
    setRooms((prev) => [
      {
        id: `room_${Date.now()}`,
        title: newRoomTitle.trim(),
        goal: newRoomGoal.trim(),
        members: ['You'],
        cadence: 'Weekly check-in',
        nextCheckIn: newRoomCheckIn.trim(),
        weeksRemaining: 4,
        notes: 'Room created — invite a collaborator from Builder Matches.',
      },
      ...prev,
    ]);
    setCreateRoomOpen(false);
    setNewRoomTitle('');
    setNewRoomGoal('');
    setNewRoomCheckIn('');
    setRoomError('');
    showToast('Project Room created');
  };

  const handleCreateCommunity = () => {
    if (!newCommName.trim() || !newCommRules.trim() || !newCommMods.trim() || !newCommPlan.trim()) {
      setCommError('Founders must provide rules, moderator team, and a first-month plan.');
      return;
    }
    setCommunities((prev) => [
      {
        id: `com_${Date.now()}`,
        name: newCommName.trim(),
        category: 'Local',
        area: 'Pune',
        membersCount: 1,
        healthScore: 100,
        replyRate: 'New',
        moderators: newCommMods.split(',').map((s) => s.trim()).filter(Boolean),
        rules: newCommRules.split('\n').map((s) => s.trim()).filter(Boolean),
        weeklyRitual: newCommPlan.trim(),
        upcomingEvents: [
          { id: `ev_${Date.now()}`, title: 'Welcome & First-Month Kickoff', when: 'Sun · 10:00 AM', spotsLeft: 10 },
        ],
        joined: true,
        reason: 'Founded by you',
      },
      ...prev,
    ]);
    setCreateCommOpen(false);
    setNewCommName('');
    setNewCommRules('');
    setNewCommPlan('');
    setCommError('');
    showToast('Community created');
  };

  const activeChat = chats.find((c) => c.id === activeChatId) || null;

  return (
    <div className="flex flex-col h-full bg-[#0D0E10] relative">
      {/* Toast */}
      {toast && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 rounded-full bg-[#ECE7DF] text-[#0D0E10] text-[12px] font-semibold shadow-lg whitespace-nowrap">
          {toast}
        </div>
      )}

      {/* Top Header */}
      <header className="px-4 pt-3 pb-2.5 bg-[#16171B] border-b border-[#2A2B31] shrink-0 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-[20px] font-extrabold tracking-tight text-[#ECE7DF]">Discover</h1>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSearchOpen((v) => !v)}
              className={`p-2 rounded-full border transition-colors cursor-pointer ${
                searchOpen
                  ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                  : 'bg-[#1F2025] text-[#ECE7DF] border-[#2A2B31] hover:bg-[#2A2B31]'
              }`}
              aria-label="Search Discover"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              onClick={() => onOpenDm && onOpenDm()}
              className="p-2 rounded-full bg-[#1F2025] text-[#ECE7DF] border border-[#2A2B31] hover:bg-[#2A2B31] transition-colors cursor-pointer relative"
              aria-label="Direct Messages"
              title="Direct Messages"
            >
              <MessageCircle className="w-4 h-4" />
              {chats.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#F0A31A] absolute top-1.5 right-1.5" />
              )}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {searchOpen && (
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#A39D93] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search people, sessions, asks, or communities..."
              className="w-full pl-8 pr-8 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px] text-[#ECE7DF] focus:outline-none focus:border-[#0D0E10]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A39D93]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Segmented Control (4 spaces) */}
        <div className="grid grid-cols-4 gap-1 bg-[#1F2025] p-1 rounded-xl border border-[#2A2B31]">
          {[
            { id: 'for_you' as const, label: 'For You', icon: Sparkles },
            { id: 'friends' as const, label: 'Friends', icon: HeartHandshake },
            { id: 'collaborate' as const, label: 'Collaborate', icon: Briefcase },
            { id: 'communities' as const, label: 'Groups', icon: Users },
          ].map((tab) => {
            const active = space === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSpace(tab.id)}
                className={`py-1.5 px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#16171B] text-[#ECE7DF] shadow-xs border border-[#2A2B31]'
                    : 'text-[#A39D93] hover:text-[#ECE7DF]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#F0A31A]' : ''}`} />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Gentle Notifications Dropdown */}
      {notificationsOpen && (
        <div className="mx-4 mt-2 bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3 shadow-md space-y-2 shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#A39D93]">
              Gentle Nudges (Weekly Cap)
            </span>
            <button onClick={() => setNotificationsOpen(false)} className="text-[#A39D93]">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="text-[12px] text-[#ECE7DF] bg-[#1F2025] rounded-xl p-2.5">
            Your Saturday 6 km run plan with <b>Meera</b> is coming up. Say hi?
          </div>
          <div className="text-[12px] text-[#ECE7DF] bg-[#1F2025] rounded-xl p-2.5">
            <b>Weekly Intros dropped:</b> 3 curated people matched on your activity rhythm.
          </div>
        </div>
      )}

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4 pb-6">
        {/* ================================================================ */}
        {/* 1. FOR YOU                                                       */}
        {/* ================================================================ */}
        {space === 'for_you' && (
          <>

            {under18 && (
              <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 flex items-start gap-3">
                <Lock className="w-5 h-5 text-[#A39D93] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[13px] font-bold text-[#ECE7DF]">
                    Adult matching disabled (Under-18)
                  </div>
                  <p className="text-[12px] text-[#A39D93] mt-0.5">
                    Under-18 accounts cannot view adult profiles or receive private messages from adults. Moderated communities remain available.
                  </p>
                </div>
              </div>
            )}

            {/* Section 1: Weekly Intros (hidden once 8-card daily cap is reached) */}
            {!under18 && cardsSeenToday < 8 && (
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[13px] font-extrabold text-[#ECE7DF]">
                    Your Weekly Intros ({visiblePeople.filter((p) => p.isWeeklyIntro).length})
                  </h2>
                  <span className="text-[11px] text-[#A39D93]">Refreshes Mon</span>
                </div>

                {visiblePeople.filter((p) => p.isWeeklyIntro).map((person) => (
                  <div
                    key={person.id}
                    className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-3 shadow-[0_1px_2px_rgba(15,20,25,0.04)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-full bg-[#ECE7DF] text-[#0D0E10] font-extrabold text-[15px] flex items-center justify-center shrink-0">
                          {person.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[14px] font-extrabold text-[#ECE7DF]">
                              {person.name}, {person.ageBand}
                            </span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#8DAA91]/10 text-[#8DAA91] flex items-center gap-0.5">
                              <UserCheck className="w-3 h-3" />
                              {person.showedUpCount} showed up
                            </span>
                          </div>
                          <div className="text-[11px] text-[#A39D93] flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" />
                            <span>{person.area} (neighbourhood only)</span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => setReportTarget({ id: person.id, name: person.name })}
                        className="p-1.5 rounded-full text-[#A39D93] hover:bg-[#1F2025] cursor-pointer"
                        title="Report"
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Why you're seeing this (FR-F2) */}
                    <div className="bg-[#F0A31A]/10 border border-[#F0A31A]/20 rounded-xl px-3 py-2 flex items-start gap-2">
                      <Info className="w-3.5 h-3.5 text-[#F0A31A] shrink-0 mt-0.5" />
                      <div className="text-[11px] text-[#ECE7DF] leading-snug">
                        <span className="font-bold">Why you’re seeing this: </span>
                        {person.reason}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {person.interests.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#1F2025] border border-[#2A2B31] text-[#ECE7DF]"
                        >
                          {tag}
                        </span>
                      ))}
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#1F2025] border border-[#2A2B31] text-[#A39D93]">
                        {person.availability}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => handleOpenSayHi(person)}
                        className="flex-1 py-2.5 rounded-xl bg-[#F0A31A] hover:bg-[#D99114] text-[#0D0E10] text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Say hi
                      </button>
                      <button
                        onClick={() => {
                          setDismissedIds((prev) => [...prev, person.id]);
                          setCardsSeenToday((n) => Math.min(8, n + 1));
                          showToast('Noted — not for you');
                        }}
                        className="px-2.5 py-2.5 rounded-xl bg-[#1F2025] hover:bg-[#2A2B31] border border-[#2A2B31] text-[11px] font-bold text-[#A39D93] flex items-center gap-1 cursor-pointer"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                        Not for me
                      </button>
                      <button
                        onClick={() => {
                          setDismissedIds((prev) => [...prev, person.id]);
                          setCardsSeenToday((n) => Math.min(8, n + 1));
                          showToast(`Showing fewer like ${person.sportTag}`);
                        }}
                        className="px-2.5 py-2.5 rounded-xl bg-[#1F2025] hover:bg-[#2A2B31] border border-[#2A2B31] text-[11px] font-bold text-[#A39D93] cursor-pointer"
                      >
                        Fewer
                      </button>
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* Section 2: This week near you (Sessions) */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[13px] font-extrabold text-[#ECE7DF]">This week near you</h2>
                <button
                  onClick={() => {
                    setSpace('friends');
                    setFriendsMode('sessions');
                  }}
                  className="text-[11px] font-bold text-[#F0A31A] cursor-pointer"
                >
                  All Sessions →
                </button>
              </div>
              {visibleSessions.slice(0, 2).map((s) => (
                <div
                  key={s.id}
                  className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F0A31A]/10 text-[#F0A31A]">
                        {s.type}
                      </span>
                      {s.womenOnly && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1F2025] border border-[#2A2B31] text-[#ECE7DF]">
                          Women-only
                        </span>
                      )}
                    </div>
                    <div className="text-[13px] font-bold text-[#ECE7DF] mt-1 truncate">{s.title}</div>
                    <div className="text-[11px] text-[#A39D93] mt-0.5">
                      {s.time} · {s.place}
                    </div>
                    <div className="text-[11px] text-[#A39D93] mt-0.5">
                      {s.attendees}/{s.capacity} going · Host: {s.hostName}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSessions((prev) =>
                        prev.map((item) =>
                          item.id === s.id
                            ? {
                                ...item,
                                joined: !item.joined,
                                attendees: item.joined ? item.attendees - 1 : item.attendees + 1,
                              }
                            : item
                        )
                      );
                      showToast(s.joined ? 'Left session' : 'Spot reserved! Public place shared.');
                    }}
                    className={`px-3 py-2 rounded-xl text-[11px] font-bold shrink-0 cursor-pointer ${
                      s.joined
                        ? 'bg-[#8DAA91]/10 text-[#8DAA91] border border-[#8DAA91]/30'
                        : 'bg-[#2A2B31] text-[#ECE7DF]'
                    }`}
                  >
                    {s.joined ? 'Going ✓' : 'Join'}
                  </button>
                </div>
              ))}
            </section>

            {/* Section 3: Communities you might love */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[13px] font-extrabold text-[#ECE7DF]">Communities you might love</h2>
                <button
                  onClick={() => setSpace('communities')}
                  className="text-[11px] font-bold text-[#F0A31A] cursor-pointer"
                >
                  Browse →
                </button>
              </div>
              {communities.slice(0, 2).map((c) => (
                <div
                  key={c.id}
                  className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold text-[#ECE7DF] truncate">{c.name}</div>
                    <div className="text-[11px] text-[#A39D93] mt-0.5">
                      {c.reason || c.weeklyRitual}
                    </div>
                    <div className="text-[10px] font-semibold text-[#8DAA91] mt-1">
                      {c.healthScore}% healthy · {c.membersCount} members
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setCommunities((prev) =>
                        prev.map((item) => (item.id === c.id ? { ...item, joined: !item.joined } : item))
                      );
                      showToast(c.joined ? `Left ${c.name}` : `Joined ${c.name}`);
                    }}
                    className={`px-3 py-2 rounded-xl text-[11px] font-bold shrink-0 cursor-pointer ${
                      c.joined
                        ? 'bg-[#1F2025] text-[#ECE7DF] border border-[#2A2B31]'
                        : 'bg-[#F0A31A] text-[#0D0E10]'
                    }`}
                  >
                    {c.joined ? 'Joined ✓' : 'Join'}
                  </button>
                </div>
              ))}
            </section>

            {/* Section 4: Builder asks (if opted in) */}
            {optInCollaborate && (
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[13px] font-extrabold text-[#ECE7DF]">Builder asks</h2>
                  <button
                    onClick={() => setSpace('collaborate')}
                    className="text-[11px] font-bold text-[#F0A31A] cursor-pointer"
                  >
                    Collaborate →
                  </button>
                </div>
                {asks.slice(0, 1).map((ask) => (
                  <div key={ask.id} className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#ECE7DF] text-[#0D0E10]">
                        {ask.kind} · {ask.stage}
                      </span>
                      <span className="text-[10px] text-[#A39D93]">{ask.timeCommit}</span>
                    </div>
                    <div className="text-[13px] font-bold text-[#ECE7DF]">{ask.title}</div>
                    <div className="text-[11px] text-[#A39D93]">
                      {ask.author} ({ask.area}) · {ask.reason}
                    </div>
                    <button
                      onClick={() => setCollabModalTarget(ask)}
                      className="w-full py-2 rounded-xl bg-[#1F2025] hover:bg-[#2A2B31] border border-[#2A2B31] text-[12px] font-bold text-[#ECE7DF] cursor-pointer"
                    >
                      {ask.requested ? 'Request Sent ✓' : 'Send Collaboration Note'}
                    </button>
                  </div>
                ))}
              </section>
            )}

            {/* Section 5: Pick up where you left off */}
            {chats.length > 0 && (
              <section className="space-y-2.5">
                <h2 className="text-[13px] font-extrabold text-[#ECE7DF]">Pick up where you left off</h2>
                {chats.map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => setActiveChatId(ch.id)}
                    className="w-full bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3.5 flex items-center justify-between gap-3 text-left hover:border-[#3A3B42] cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-[#F0A31A]/10 text-[#F0A31A] font-bold text-[13px] flex items-center justify-center shrink-0">
                        {ch.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-[#ECE7DF]">{ch.name}</div>
                        <div className="text-[11px] text-[#A39D93] truncate">
                          {ch.messages[ch.messages.length - 1]?.text}
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#F0A31A] text-[#0D0E10] shrink-0">
                      Plan it
                    </span>
                  </button>
                ))}
              </section>
            )}

            {/* Calm End Screen (FR-F1) */}
            <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-5 text-center space-y-2.5">
              <CheckCircle2 className="w-6 h-6 text-[#8DAA91] mx-auto" />
              <div className="text-[14px] font-extrabold text-[#ECE7DF]">
                You’re all caught up
              </div>
              <p className="text-[12px] text-[#A39D93]">
                Want to plan something instead? Create a small 2–6 person session this week.
              </p>
              <button
                onClick={() => setCreateSessionOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#2A2B31] text-[#ECE7DF] text-[12px] font-bold cursor-pointer"
              >
                + Plan a Session
              </button>
            </div>
          </>
        )}

        {/* ================================================================ */}
        {/* 2. FRIENDS                                                       */}
        {/* ================================================================ */}
        {space === 'friends' && (
          <>
            {/* Sub-modes */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {[
                { id: 'intros' as const, label: 'Weekly Intros' },
                { id: 'nearby' as const, label: 'Nearby Now' },
                { id: 'sessions' as const, label: 'Sessions (2–6)' },
                { id: 'circles' as const, label: 'Friend Circles' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setFriendsMode(m.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold border shrink-0 cursor-pointer ${
                    friendsMode === m.id
                      ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                      : 'bg-[#16171B] text-[#A39D93] border-[#2A2B31]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Platonic & Safety Strip */}
            <div className="flex items-center justify-between bg-[#16171B] rounded-xl border border-[#2A2B31] px-3 py-2 text-[11px]">
              <span className="text-[#A39D93]">
                Platonic friendship only · <b className="text-[#ECE7DF]">{areaFilter}</b>
                {womenOnly ? ' · Women-only' : ''}
              </span>
              <button
                onClick={() => setFiltersOpen(true)}
                className="font-bold text-[#F0A31A] cursor-pointer"
              >
                Filters
              </button>
            </div>

            {under18 ? (
              <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 text-[12px] text-[#A39D93]">
                Under-18 accounts cannot browse adult friend profiles. Visit <b>Groups</b> for moderated youth communities.
              </div>
            ) : (
              <>
                {(friendsMode === 'intros' || friendsMode === 'nearby') && (
                  <div className="space-y-3">
                    {visiblePeople.map((person) => (
                      <div
                        key={person.id}
                        className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-full bg-[#ECE7DF] text-[#0D0E10] font-extrabold text-[15px] flex items-center justify-center">
                              {person.initials}
                            </div>
                            <div>
                              <div className="text-[14px] font-extrabold text-[#ECE7DF]">
                                {person.name} · {person.ageBand}
                              </div>
                              <div className="text-[11px] text-[#A39D93]">
                                {person.area} · {person.vibe}
                              </div>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#8DAA91]/10 text-[#8DAA91]">
                            {person.showedUpCount} showed up
                          </span>
                        </div>

                        <div className="text-[11px] text-[#ECE7DF] bg-[#1F2025] rounded-xl p-2.5">
                          <span className="text-[#A39D93] font-semibold">{person.promptQuestion} </span>
                          “{person.promptAnswer}”
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-[#A39D93]">
                          <span>{person.languages.join(', ')}</span>
                          <span>{person.availability}</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {person.verification.map((v) => (
                            <span
                              key={v}
                              className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1F2025] border border-[#2A2B31] text-[#ECE7DF]"
                            >
                              ✓ {v}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleOpenSayHi(person)}
                            className="flex-1 py-2.5 rounded-xl bg-[#F0A31A] text-[#0D0E10] text-[12px] font-bold cursor-pointer"
                          >
                            Say hi (Prefilled opener)
                          </button>
                          <button
                            onClick={() => handleBlockPerson(person.id, person.name)}
                            className="p-2.5 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[#A39D93] hover:text-[#EF4444] cursor-pointer"
                            title="Block user"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {friendsMode === 'sessions' && (
                  <div className="space-y-3">
                    <button
                      onClick={() => setCreateSessionOpen(true)}
                      className="w-full py-3 rounded-2xl bg-[#2A2B31] text-[#ECE7DF] text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Create Small Session (2–6 people)
                    </button>

                    {visibleSessions.map((s) => (
                      <div key={s.id} className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F0A31A]/10 text-[#F0A31A]">
                            {s.type} · Public first-meet
                          </span>
                          <span className="text-[11px] font-bold text-[#A39D93]">
                            {s.attendees}/{s.capacity} spots
                          </span>
                        </div>
                        <div className="text-[14px] font-extrabold text-[#ECE7DF]">{s.title}</div>
                        <div className="text-[11px] text-[#A39D93] space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{s.time}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5" />
                            <span>{s.place}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            onClick={() => {
                              setSessions((prev) =>
                                prev.map((item) =>
                                  item.id === s.id
                                    ? {
                                        ...item,
                                        joined: !item.joined,
                                        attendees: item.joined ? item.attendees - 1 : item.attendees + 1,
                                      }
                                    : item
                                )
                              );
                            }}
                            className={`flex-1 py-2 rounded-xl text-[12px] font-bold cursor-pointer ${
                              s.joined
                                ? 'bg-[#8DAA91]/10 text-[#8DAA91] border border-[#8DAA91]/30'
                                : 'bg-[#F0A31A] text-[#0D0E10]'
                            }`}
                          >
                            {s.joined ? 'Joined ✓' : 'Join Session'}
                          </button>
                          {s.joined && (
                            <button
                              onClick={() => {
                                setSessions((prev) =>
                                  prev.map((item) =>
                                    item.id === s.id ? { ...item, confirmedShowedUp: true } : item
                                  )
                                );
                                showToast('Confirmed "Showed up"! Trust record updated.');
                              }}
                              className="px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[11px] font-bold text-[#ECE7DF] cursor-pointer"
                            >
                              {s.confirmedShowedUp ? 'Showed up ✓' : 'Confirm Showed up'}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {friendsMode === 'circles' && (
                  <div className="space-y-3">
                    {circles.map((c) => (
                      <div key={c.id} className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[14px] font-extrabold text-[#ECE7DF]">{c.name}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1F2025] border border-[#2A2B31] text-[#A39D93]">
                            {c.weeksLeft} wks left
                          </span>
                        </div>
                        <p className="text-[12px] text-[#A39D93]">{c.focus}</p>
                        <div className="flex items-center justify-between text-[11px] text-[#A39D93]">
                          <span>{c.cadence}</span>
                          <span>{c.membersCount}/{c.maxMembers} members</span>
                        </div>
                        <button
                          onClick={() => {
                            setCircles((prev) =>
                              prev.map((item) => (item.id === c.id ? { ...item, joined: !item.joined } : item))
                            );
                            showToast(c.joined ? 'Exited Circle' : 'Joined 4-week Friend Circle!');
                          }}
                          className={`w-full py-2 rounded-xl text-[12px] font-bold cursor-pointer ${
                            c.joined
                              ? 'bg-[#1F2025] text-[#ECE7DF] border border-[#2A2B31]'
                              : 'bg-[#2A2B31] text-[#ECE7DF]'
                          }`}
                        >
                          {c.joined ? 'In Circle (Exit anytime)' : 'Opt in for 4 Weeks'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* ================================================================ */}
        {/* 3. COLLABORATE                                                   */}
        {/* ================================================================ */}
        {space === 'collaborate' && (
          <>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {[
                { id: 'builders' as const, label: 'Asks & Builders' },
                { id: 'rooms' as const, label: 'Project Rooms' },
                { id: 'cowork' as const, label: 'Co-work & Mentors' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setCollabMode(m.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold border shrink-0 cursor-pointer ${
                    collabMode === m.id
                      ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                      : 'bg-[#16171B] text-[#A39D93] border-[#2A2B31]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {collabMode === 'builders' && (
              <div className="space-y-3">
                {/* My Builder Profile summary */}
                <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-extrabold text-[#ECE7DF]">Your Builder Profile</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F0A31A]/10 text-[#F0A31A]">
                      Stage: Early
                    </span>
                  </div>
                  <p className="text-[11px] text-[#A39D93]">
                    <b>Building:</b> Consistency habit tools · <b>Offering:</b> Product & feedback · <b>Time:</b> 4 hrs/wk
                  </p>
                </div>

                <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3 flex items-center justify-between text-[11px]">
                  <span className="text-[#A39D93]">
                    Daily request limit: <b className="text-[#ECE7DF]">{dailyRequestsLeft}/4 left</b>
                  </span>
                  <span className="text-[#8DAA91] font-bold">Anti-spam active</span>
                </div>

                {asks.map((ask) => (
                  <div key={ask.id} className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-[#ECE7DF] text-[#0D0E10] font-bold text-[12px] flex items-center justify-center">
                          {ask.initials}
                        </div>
                        <div>
                          <div className="text-[13px] font-bold text-[#ECE7DF]">{ask.author}</div>
                          <div className="text-[10px] text-[#A39D93]">{ask.area}</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F0A31A]/10 text-[#F0A31A]">
                        {ask.kind} · {ask.stage}
                      </span>
                    </div>

                    <div className="text-[13px] font-extrabold text-[#ECE7DF]">{ask.title}</div>
                    <div className="text-[11px] text-[#A39D93] space-y-1">
                      <div><b>Building:</b> {ask.building}</div>
                      <div><b>Looking for:</b> {ask.lookingFor}</div>
                      <div><b>Offers:</b> {ask.offers}</div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-[#A39D93] pt-1">
                      <span>{ask.verifiedLink || 'Self-declared'}</span>
                      <span>Expires in {ask.expiresInDays}d</span>
                    </div>

                    <button
                      onClick={() => {
                        setCollabError('');
                        setCollabModalTarget(ask);
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#2A2B31] text-[#ECE7DF] text-[12px] font-bold cursor-pointer"
                    >
                      {ask.requested ? 'Collaboration Requested ✓' : 'Request to Collaborate (Note required)'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {collabMode === 'rooms' && (
              <div className="space-y-3">
                <button
                  onClick={() => {
                    setRoomError('');
                    setCreateRoomOpen(true);
                  }}
                  className="w-full py-3 rounded-2xl bg-[#F0A31A] text-[#0D0E10] text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Start a 2–8 Week Project Room
                </button>

                {rooms.map((r) => (
                  <div key={r.id} className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[14px] font-extrabold text-[#ECE7DF]">{r.title}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1F2025] border border-[#2A2B31] text-[#A39D93]">
                        {r.weeksRemaining}w left
                      </span>
                    </div>
                    <p className="text-[12px] text-[#ECE7DF]"><b>Goal:</b> {r.goal}</p>
                    <p className="text-[11px] text-[#A39D93]">{r.notes}</p>
                    <div className="flex items-center justify-between text-[11px] text-[#A39D93] pt-1">
                      <span>Members: {r.members.join(', ')}</span>
                      <span>Next check-in: {r.nextCheckIn}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {collabMode === 'cowork' && (
              <div className="space-y-3">
                <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-extrabold text-[#ECE7DF]">
                      60-Min Focus Co-Working Session
                    </span>
                    <Video className="w-4 h-4 text-[#F0A31A]" />
                  </div>
                  <p className="text-[12px] text-[#A39D93]">
                    Wed · 7:00 PM · 3 builders · Goal check-in at start & finish.
                  </p>
                  <button
                    onClick={() => showToast('Reserved spot for 60-min Focus Session')}
                    className="w-full py-2 rounded-xl bg-[#2A2B31] text-[#ECE7DF] text-[12px] font-bold cursor-pointer"
                  >
                    Reserve Focus Seat
                  </button>
                </div>

                <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-2">
                  <div className="text-[13px] font-extrabold text-[#ECE7DF]">
                    Accountability Partner (Progress Tie-In)
                  </div>
                  <p className="text-[12px] text-[#A39D93]">
                    Pair 1:1 on a weekly training or cooking rhythm (opt-in only; no private health metrics shared).
                  </p>
                  <button
                    onClick={() => showToast('Accountability pairing preference saved')}
                    className="w-full py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px] font-bold text-[#ECE7DF] cursor-pointer"
                  >
                    Match Accountability Partner
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* ================================================================ */}
        {/* 4. COMMUNITIES                                                   */}
        {/* ================================================================ */}
        {space === 'communities' && (
          <>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(['Recommended', 'Health', 'Interests', 'Local', 'My Communities'] as CommunityCategory[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCommunityCat(cat)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold border shrink-0 cursor-pointer ${
                    communityCat === cat
                      ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                      : 'bg-[#16171B] text-[#A39D93] border-[#2A2B31]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                setCommError('');
                setCreateCommOpen(true);
              }}
              className="w-full py-2.5 rounded-2xl bg-[#16171B] border border-[#2A2B31] text-[12px] font-bold text-[#ECE7DF] flex items-center justify-center gap-1.5 hover:bg-[#1F2025] cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#F0A31A]" />
              Start a Community (Rules & Mod Plan required)
            </button>

            <div className="space-y-3">
              {visibleCommunities.map((c) => (
                <div key={c.id} className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[14px] font-extrabold text-[#ECE7DF]">{c.name}</span>
                        {c.isPrivate && <Lock className="w-3.5 h-3.5 text-[#A39D93]" />}
                      </div>
                      <div className="text-[11px] text-[#A39D93] mt-0.5">
                        {c.area} · {c.membersCount} members · Mods: {c.moderators.join(', ')}
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#8DAA91]/10 text-[#8DAA91] shrink-0">
                      {c.healthScore}% healthy
                    </span>
                  </div>

                  {/* Size Nudge > 500 members (Acceptance criteria #7) */}
                  {c.membersCount > 500 && (
                    <div className="bg-[#F0A31A]/12 border border-[#F0A31A]/30 rounded-xl px-3 py-2 text-[11px] text-[#FFD98A]">
                      <b>500+ members:</b> Split into small Circles (8–12 people) so everyone knows each other.
                    </div>
                  )}

                  {/* Health Community Safety Guidelines (FR-CO4) */}
                  {c.isHealth && (
                    <div className="bg-[#1F2025] rounded-xl px-3 py-2 text-[10px] text-[#A39D93]">
                      <b>Health Guidelines:</b> No medical claims, no extreme dieting or restriction promotion.
                    </div>
                  )}

                  <div className="text-[11px] text-[#ECE7DF]">
                    <span className="font-bold text-[#F0A31A]">Weekly Ritual: </span>
                    {c.weeklyRitual}
                  </div>

                  {/* 3 Upcoming Events (FR-CO2) */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#A39D93]">
                      Upcoming Events & Rituals
                    </div>
                    {c.upcomingEvents.slice(0, 3).map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-center justify-between bg-[#1F2025] rounded-xl px-3 py-2 text-[11px]"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-[#ECE7DF] truncate">{ev.title}</div>
                          <div className="text-[#A39D93]">{ev.when} · {ev.spotsLeft} spots left</div>
                        </div>
                        <button
                          onClick={() => {
                            setCommunities((prev) =>
                              prev.map((item) =>
                                item.id === c.id
                                  ? {
                                      ...item,
                                      upcomingEvents: item.upcomingEvents.map((e) =>
                                        e.id === ev.id ? { ...e, rsvped: !e.rsvped } : e
                                      ),
                                    }
                                  : item
                              )
                            );
                            showToast(ev.rsvped ? 'RSVP cancelled' : `RSVP confirmed for ${ev.title}`);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold shrink-0 cursor-pointer ${
                            ev.rsvped
                              ? 'bg-[#8DAA91]/10 text-[#8DAA91]'
                              : 'bg-[#16171B] border border-[#2A2B31] text-[#ECE7DF]'
                          }`}
                        >
                          {ev.rsvped ? 'Going ✓' : 'RSVP'}
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      if (c.isPrivate && !c.joined) {
                        setCommunities((prev) =>
                          prev.map((item) => (item.id === c.id ? { ...item, requested: true } : item))
                        );
                        showToast(`Join request sent to ${c.name} moderators`);
                      } else {
                        setCommunities((prev) =>
                          prev.map((item) => (item.id === c.id ? { ...item, joined: !item.joined } : item))
                        );
                        showToast(c.joined ? `Left ${c.name}` : `Joined ${c.name}!`);
                      }
                    }}
                    className={`w-full py-2.5 rounded-xl text-[12px] font-bold cursor-pointer ${
                      c.joined
                        ? 'bg-[#1F2025] text-[#ECE7DF] border border-[#2A2B31]'
                        : 'bg-[#F0A31A] text-[#0D0E10]'
                    }`}
                  >
                    {c.joined
                      ? 'Joined ✓'
                      : c.requested
                      ? 'Approval Requested ✓'
                      : c.isPrivate
                      ? 'Request to Join'
                      : 'Join Community'}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ================================================================== */}
      {/* MODALS & SHEETS                                                    */}
      {/* ================================================================== */}

      {/* 1. Say Hi / Prefilled Opener Modal */}
      {openerTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-[#16171B] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-extrabold text-[#ECE7DF]">
                Say hi to {openerTarget.name}
              </h3>
              <button onClick={() => setOpenerTarget(null)} className="text-[#A39D93]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-[#A39D93]">
              Mutual consent is required before private chat. Edit your opener below:
            </p>
            <textarea
              rows={3}
              value={openerText}
              onChange={(e) => setOpenerText(e.target.value)}
              className="w-full p-3 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px] text-[#ECE7DF] focus:outline-none focus:border-[#0D0E10]"
            />
            <button
              onClick={handleSendOpener}
              className="w-full py-3 rounded-xl bg-[#F0A31A] text-[#0D0E10] text-[13px] font-bold cursor-pointer"
            >
              Send Intro
            </button>
          </div>
        </div>
      )}

      {/* 2. Chat Thread Modal (with "Plan it" after 2 exchanges — FR-FR3) */}
      {activeChat && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-[#16171B] rounded-2xl p-4 space-y-3 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#2A2B31] pb-2.5">
              <div>
                <div className="text-[14px] font-extrabold text-[#ECE7DF]">{activeChat.name}</div>
                <div className="text-[10px] text-[#A39D93]">{activeChat.reason}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => showToast(`Starting in-app video call with ${activeChat.name} (no phone # shared)`)}
                  className="p-1.5 rounded-full bg-[#1F2025] text-[#ECE7DF] hover:bg-[#2A2B31] cursor-pointer"
                  title="In-app video call before meeting"
                >
                  <Video className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setPlanModalChatId(activeChat.id)}
                  className="px-2.5 py-1 rounded-full bg-[#F0A31A] text-[#0D0E10] text-[11px] font-bold cursor-pointer"
                >
                  Plan it
                </button>
                <button
                  onClick={() => handleBlockPerson(activeChat.personId, activeChat.name)}
                  className="p-1.5 rounded-full bg-[#1F2025] text-[#A39D93] hover:text-[#EF4444]"
                  title="Block"
                >
                  <Ban className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => setActiveChatId(null)} className="text-[#A39D93]">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Core Loop Progress Strip */}
            <div className="flex items-center justify-between text-[10px] font-bold text-[#A39D93] bg-[#1F2025] rounded-xl px-2.5 py-1.5">
              <span className="text-[#8DAA91]">Intro</span>
              <span>→</span>
              <span className="text-[#8DAA91]">Say hi</span>
              <span>→</span>
              <span className={activeChat.plannedSession ? 'text-[#8DAA91]' : 'text-[#F0A31A]'}>Plan it</span>
              <span>→</span>
              <span className={activeChat.plannedSession ? 'text-[#ECE7DF]' : ''}>Meet</span>
              <span>→</span>
              <span className={activeChat.plannedSession?.confirmed ? 'text-[#8DAA91]' : ''}>Showed up</span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 py-1">
              {activeChat.messages.map((m) => (
                <div
                  key={m.id}
                  className={`text-[12px] p-2.5 rounded-xl max-w-[85%] ${
                    m.from === 'me'
                      ? 'ml-auto bg-[#2A2B31] text-[#ECE7DF]'
                      : m.from === 'system'
                      ? 'mx-auto bg-[#1F2025] text-[#A39D93] text-[11px] text-center'
                      : 'bg-[#1F2025] text-[#ECE7DF]'
                  }`}
                >
                  {m.text}
                </div>
              ))}

              {/* FR-FR3: "Plan it" suggestion after 2 exchanges */}
              {activeChat.messages.length >= 2 && !activeChat.plannedSession && (
                <div className="bg-[#F0A31A]/10 border border-[#F0A31A]/30 rounded-xl p-3 space-y-2">
                  <div className="text-[11px] font-bold text-[#ECE7DF]">
                    Ready to turn this chat into a real plan?
                  </div>
                  <button
                    onClick={() => setPlanModalChatId(activeChat.id)}
                    className="w-full py-2 rounded-lg bg-[#F0A31A] text-[#0D0E10] text-[11px] font-bold cursor-pointer"
                  >
                    Pick a Session Template (Run / Walk / Coffee)
                  </button>
                </div>
              )}

              {activeChat.plannedSession && (
                <div className="bg-[#8DAA91]/12 border border-[#8DAA91]/30 rounded-xl p-3 space-y-1.5 text-[11px]">
                  <div className="font-bold text-[#8DAA91]">
                    Planned: {activeChat.plannedSession.type} · {activeChat.plannedSession.time}
                  </div>
                  <div className="text-[#ECE7DF]">{activeChat.plannedSession.place}</div>
                  {activeChat.plannedSession.trustedShared && (
                    <div className="text-[#A39D93] flex items-center gap-1">
                      <Share2 className="w-3 h-3" /> Plan shared with trusted contact
                    </div>
                  )}
                  <button
                    onClick={() => {
                      setChats((prev) =>
                        prev.map((c) =>
                          c.id === activeChat.id && c.plannedSession
                            ? { ...c, plannedSession: { ...c.plannedSession, confirmed: true } }
                            : c
                        )
                      );
                      showToast('Confirmed "Showed up"! Private rating saved.');
                    }}
                    className="w-full py-1.5 rounded-lg bg-[#8DAA91] text-[#0D0E10] font-bold mt-1 cursor-pointer"
                  >
                    {activeChat.plannedSession.confirmed ? 'Showed up Confirmed ✓' : 'Post-Meet: Confirm "Showed up"'}
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && chatInput.trim()) {
                    setChats((prev) =>
                      prev.map((c) =>
                        c.id === activeChat.id
                          ? {
                              ...c,
                              messages: [
                                ...c.messages,
                                { id: `m_${Date.now()}`, from: 'me', text: chatInput.trim(), time: 'Just now' },
                              ],
                            }
                          : c
                      )
                    );
                    setChatInput('');
                  }
                }}
                placeholder="Write a message..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px] focus:outline-none"
              />
              <button
                onClick={() => {
                  if (!chatInput.trim()) return;
                  setChats((prev) =>
                    prev.map((c) =>
                      c.id === activeChat.id
                        ? {
                            ...c,
                            messages: [
                              ...c.messages,
                              { id: `m_${Date.now()}`, from: 'me', text: chatInput.trim(), time: 'Just now' },
                            ],
                          }
                        : c
                    )
                  );
                  setChatInput('');
                }}
                className="px-3.5 py-2 rounded-xl bg-[#2A2B31] text-[#ECE7DF] text-[12px] font-bold cursor-pointer"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Plan It Session Template Modal */}
      {planModalChatId && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-[#16171B] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-extrabold text-[#ECE7DF]">Plan First Meeting</h3>
              <button onClick={() => setPlanModalChatId(null)} className="text-[#A39D93]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(['Run', 'Walk', 'Coffee', 'Cook-along'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setPlanType(t)}
                  className={`py-2 rounded-xl text-[11px] font-bold border cursor-pointer ${
                    planType === t ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]' : 'bg-[#1F2025] text-[#ECE7DF] border-[#2A2B31]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <input
              value={planPlace}
              onChange={(e) => setPlanPlace(e.target.value)}
              placeholder="Public place (required for first meet)"
              className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            />
            <input
              value={planTime}
              onChange={(e) => setPlanTime(e.target.value)}
              placeholder="Day & time"
              className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            />
            <label className="flex items-center gap-2 text-[12px] text-[#ECE7DF]">
              <input
                type="checkbox"
                checked={shareTrusted}
                onChange={(e) => setShareTrusted(e.target.checked)}
              />
              <span>Share my plan with a trusted contact (recommended)</span>
            </label>
            <button
              onClick={() => {
                setChats((prev) =>
                  prev.map((c) =>
                    c.id === planModalChatId
                      ? {
                          ...c,
                          plannedSession: {
                            type: planType,
                            place: planPlace,
                            time: planTime,
                            trustedShared: shareTrusted,
                            confirmed: false,
                          },
                        }
                      : c
                  )
                );
                setPlanModalChatId(null);
                showToast('Session planned in public place!');
              }}
              className="w-full py-2.5 rounded-xl bg-[#F0A31A] text-[#0D0E10] text-[12px] font-bold cursor-pointer"
            >
              Confirm Plan
            </button>
          </div>
        </div>
      )}

      {/* 4. Filters & Preferences Modal */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-[#16171B] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-extrabold text-[#ECE7DF]">Discover Filters & Privacy</h3>
              <button onClick={() => setFiltersOpen(false)} className="text-[#A39D93]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-[12px]">
              <label className="block font-bold text-[#ECE7DF]">Neighbourhood (Area-level only)</label>
              <select
                value={areaFilter}
                onChange={(e) => setAreaFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31]"
              >
                <option>All Pune</option>
                <option>Koregaon Park</option>
                <option>Baner</option>
                <option>Aundh</option>
                <option>Viman Nagar</option>
              </select>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-[#ECE7DF] mb-1">Age Band</label>
                  <select
                    value={ageBandFilter}
                    onChange={(e) => setAgeBandFilter(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31]"
                  >
                    <option value="All">All Ages</option>
                    <option value="21–25">21–25</option>
                    <option value="26–30">26–30</option>
                    <option value="28–33">28–33</option>
                    <option value="30–35">30–35</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#ECE7DF] mb-1">Activity</label>
                  <select
                    value={activityFilter}
                    onChange={(e) => setActivityFilter(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31]"
                  >
                    <option value="All">All Activities</option>
                    <option value="Run">Run</option>
                    <option value="Weight Training">Weight Training</option>
                    <option value="Walk">Walk</option>
                    <option value="Yoga">Yoga</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center justify-between py-1.5">
                <span className="font-semibold text-[#ECE7DF]">Women-only profiles & sessions</span>
                <input type="checkbox" checked={womenOnly} onChange={(e) => setWomenOnly(e.target.checked)} />
              </label>
              <label className="flex items-center justify-between py-1.5">
                <span className="font-semibold text-[#ECE7DF]">Same language (Marathi)</span>
                <input type="checkbox" checked={sameLanguage} onChange={(e) => setSameLanguage(e.target.checked)} />
              </label>
              <label className="flex items-center justify-between py-1.5">
                <span className="font-semibold text-[#ECE7DF]">Show Collaborate asks in For You</span>
                <input
                  type="checkbox"
                  checked={optInCollaborate}
                  onChange={(e) => setOptInCollaborate(e.target.checked)}
                />
              </label>
              <label className="flex items-center justify-between py-1.5">
                <span className="font-semibold text-[#ECE7DF]">Opt-in activity-based matching</span>
                <input
                  type="checkbox"
                  checked={activityMatchingOptIn}
                  onChange={(e) => setActivityMatchingOptIn(e.target.checked)}
                />
              </label>
            </div>
            <button
              onClick={() => setFiltersOpen(false)}
              className="w-full py-2.5 rounded-xl bg-[#2A2B31] text-[#ECE7DF] text-[12px] font-bold cursor-pointer"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      {/* 5. Safety Shield Modal */}
      {safetyOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-[#16171B] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-extrabold text-[#ECE7DF]">Safety & Verification</h3>
              <button onClick={() => setSafetyOpen(false)} className="text-[#A39D93]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-[12px] text-[#ECE7DF]">
              <div className="p-3 rounded-xl bg-[#8DAA91]/12 text-[#8DAA91] font-semibold">
                ✓ Phone & Selfie Verified (Required for in-person meetings)
              </div>
              <div className="p-3 rounded-xl bg-[#1F2025] space-y-1">
                <div className="font-bold">Safety Standards</div>
                <p className="text-[11px] text-[#A39D93]">
                  • Platonic Friends only — romantic pressure is reportable as harassment.
                  <br />• Neighbourhood-level area only; never exact GPS or home routes.
                  <br />• Public first meetings & trusted-contact sharing built in.
                </p>
              </div>
              {blockedIds.length > 0 && (
                <div className="p-3 rounded-xl bg-[#1F2025] flex items-center justify-between">
                  <span className="text-[11px] text-[#A39D93]">{blockedIds.length} user(s) blocked</span>
                  <button
                    onClick={() => setBlockedIds([])}
                    className="text-[11px] font-bold text-[#F0A31A] cursor-pointer"
                  >
                    Clear blocks
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. Create Session Modal */}
      {createSessionOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-[#16171B] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-extrabold text-[#ECE7DF]">Plan a Small Session (2–6)</h3>
              <button onClick={() => setCreateSessionOpen(false)} className="text-[#A39D93]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              value={newSesTitle}
              onChange={(e) => setNewSesTitle(e.target.value)}
              placeholder="Title (e.g., Sunday 5 km Easy Jog)"
              className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            />
            <select
              value={newSesType}
              onChange={(e) => setNewSesType(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            >
              <option value="Run">Run</option>
              <option value="Walk">Walk</option>
              <option value="Gym">Gym</option>
              <option value="Cook-along">Cook-along</option>
              <option value="Coffee">Coffee</option>
            </select>
            <input
              value={newSesPlace}
              onChange={(e) => setNewSesPlace(e.target.value)}
              placeholder="Public meeting place"
              className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            />
            <input
              value={newSesTime}
              onChange={(e) => setNewSesTime(e.target.value)}
              placeholder="Day & time (e.g., Sun · 7:00 AM)"
              className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            />
            <button
              onClick={() => {
                if (!newSesTitle.trim() || !newSesPlace.trim() || !newSesTime.trim()) return;
                setSessions((prev) => [
                  {
                    id: `ses_${Date.now()}`,
                    title: newSesTitle.trim(),
                    type: newSesType,
                    hostName: 'You',
                    place: `${newSesPlace.trim()} (Public)`,
                    time: newSesTime.trim(),
                    capacity: 6,
                    attendees: 1,
                    joined: true,
                    womenOnly,
                  },
                  ...prev,
                ]);
                setCreateSessionOpen(false);
                setNewSesTitle('');
                setNewSesPlace('');
                setNewSesTime('');
                showToast('Session created!');
              }}
              className="w-full py-2.5 rounded-xl bg-[#F0A31A] text-[#0D0E10] text-[12px] font-bold cursor-pointer"
            >
              Publish Session
            </button>
          </div>
        </div>
      )}

      {/* 7. Collaborate Request Modal (FR-C1, FR-C4) */}
      {collabModalTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-[#16171B] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-extrabold text-[#ECE7DF]">
                Collaborate with {collabModalTarget.author}
              </h3>
              <button onClick={() => setCollabModalTarget(null)} className="text-[#A39D93]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-[#A39D93]">
              Required note: share what you’re building, why them, and your time commitment.
            </p>
            <textarea
              rows={3}
              value={collabNote}
              onChange={(e) => {
                setCollabNote(e.target.value);
                setCollabError('');
              }}
              placeholder="Hi! I'd love to help with UI/UX for 5 hrs/week..."
              className="w-full p-3 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            />
            {collabError && (
              <div className="text-[11px] text-[#EF4444] font-semibold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{collabError}</span>
              </div>
            )}
            <button
              onClick={handleSubmitCollabRequest}
              className="w-full py-2.5 rounded-xl bg-[#2A2B31] text-[#ECE7DF] text-[12px] font-bold cursor-pointer"
            >
              Send Collaboration Note
            </button>
          </div>
        </div>
      )}

      {/* 8. Create Project Room Modal (FR-C3) */}
      {createRoomOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-[#16171B] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-extrabold text-[#ECE7DF]">New Project Room</h3>
              <button onClick={() => setCreateRoomOpen(false)} className="text-[#A39D93]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              value={newRoomTitle}
              onChange={(e) => setNewRoomTitle(e.target.value)}
              placeholder="Room title"
              className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            />
            <input
              value={newRoomGoal}
              onChange={(e) => setNewRoomGoal(e.target.value)}
              placeholder="Written goal (required)"
              className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            />
            <input
              value={newRoomCheckIn}
              onChange={(e) => setNewRoomCheckIn(e.target.value)}
              placeholder="First check-in date (e.g., Wed · 8:00 PM)"
              className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            />
            {roomError && <div className="text-[11px] text-[#EF4444] font-semibold">{roomError}</div>}
            <button
              onClick={handleCreateRoom}
              className="w-full py-2.5 rounded-xl bg-[#F0A31A] text-[#0D0E10] text-[12px] font-bold cursor-pointer"
            >
              Create Project Room
            </button>
          </div>
        </div>
      )}

      {/* 9. Create Community Modal (FR-CO5) */}
      {createCommOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-[#16171B] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-extrabold text-[#ECE7DF]">Start a Community</h3>
              <button onClick={() => setCreateCommOpen(false)} className="text-[#A39D93]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              value={newCommName}
              onChange={(e) => setNewCommName(e.target.value)}
              placeholder="Community name"
              className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            />
            <textarea
              rows={2}
              value={newCommRules}
              onChange={(e) => setNewCommRules(e.target.value)}
              placeholder="Community rules (required)"
              className="w-full p-2.5 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            />
            <input
              value={newCommMods}
              onChange={(e) => setNewCommMods(e.target.value)}
              placeholder="Moderator team (required)"
              className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            />
            <input
              value={newCommPlan}
              onChange={(e) => setNewCommPlan(e.target.value)}
              placeholder="First-month weekly ritual plan (required)"
              className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            />
            {commError && <div className="text-[11px] text-[#EF4444] font-semibold">{commError}</div>}
            <button
              onClick={handleCreateCommunity}
              className="w-full py-2.5 rounded-xl bg-[#2A2B31] text-[#ECE7DF] text-[12px] font-bold cursor-pointer"
            >
              Launch Community
            </button>
          </div>
        </div>
      )}

      {/* 10. Report Modal (FR-FR6) */}
      {reportTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-md bg-[#16171B] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-extrabold text-[#ECE7DF]">Report {reportTarget.name}</h3>
              <button onClick={() => setReportTarget(null)} className="text-[#A39D93]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px]"
            >
              <option>Romantic or sexual pressure (Friends is platonic)</option>
              <option>Financial pitch / scam / solicitation</option>
              <option>Harassment or unsafe behaviour</option>
              <option>Fake profile</option>
            </select>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  handleBlockPerson(reportTarget.id, reportTarget.name);
                  setReportTarget(null);
                  showToast('Report submitted (median action < 4h) & user blocked.');
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#EF4444] text-[#ECE7DF] text-[12px] font-bold cursor-pointer"
              >
                Submit Report & Block
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
