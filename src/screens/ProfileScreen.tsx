import React, { useState } from 'react';
import {
  Settings,
  Share2,
  Edit3,
  Lock,
  Trophy,
  Flame,
  Calendar,
  Target,
  Users,
  Search,
  Check,
  Pause,
  Play,
  ChevronRight,
  X,
  Utensils,
  Shield,
  Sparkles,
  Award,
  MapPin,
} from 'lucide-react';
import { LoggedActivity } from '../types';
import { SPORTS } from '../data/mockData';
import { SportIcon } from '../components/SportIcon';
import { formatDurationShort } from '../utils/formatters';
import { usePersistedState } from '../utils/storage';

type ProfileSubTab =
  | 'Overview'
  | 'Progress'
  | 'Activities'
  | 'Achievements'
  | 'Fuel'
  | 'People';

type ChartRange = '1W' | '1M' | '3M' | '6M' | 'YTD' | '1Y';
type ChartMetric = 'Distance' | 'Time' | 'Count';

const HEATMAP_DAYS = Array.from({ length: 28 }, (_, i) => ({
  day: i + 1,
  level: [0, 2, 1, 0, 3, 2, 0, 1, 2, 0, 3, 1, 0, 2, 2, 0, 1, 3, 2, 0, 1, 2, 0, 3, 1, 2, 0, 3][i],
}));

const TROPHIES = [
  {
    id: 'tr_1',
    title: 'November Consistency',
    story: 'Completed 4 qualifying weeks in a row (60s+ per session).',
    earned: 'Nov 24, 2026',
  },
  {
    id: 'tr_2',
    title: 'First 5K Under 25:00',
    story: 'Clocked 24:10 on Lakeside Tempo Loop.',
    earned: 'Nov 12, 2026',
  },
  {
    id: 'tr_3',
    title: 'Upper Body Milestone',
    story: 'Logged 3,840 kg total volume in one session.',
    earned: 'Nov 20, 2026',
  },
  {
    id: 'tr_4',
    title: 'First Recovery Meal Cooked',
    story: 'Cooked Dal, Rice & Ghee after a 10+ km effort.',
    earned: 'Nov 18, 2026',
  },
];

export const ProfileScreen: React.FC<{
  activities: LoggedActivity[];
  onOpenActivity: (a: LoggedActivity) => void;
  onOpenFuelTab: () => void;
}> = ({ activities, onOpenActivity, onOpenFuelTab }) => {
  const [subTab, setSubTab] = usePersistedState<ProfileSubTab>('profile_subtab', 'Overview');

  // Profile Identity State (§7.1 & §7.8)
  const [name, setName] = usePersistedState('profile_name', 'Utkarsh');
  const [tagline, setTagline] = usePersistedState('profile_tagline', 'Early runner. Weekend lifter. Pune.');
  const [bio, setBio] = usePersistedState('profile_bio', 'Building aerobic base for a spring half marathon while keeping 2x strength.');
  const [city, setCity] = usePersistedState('profile_city', 'Pune');
  const [profileVisibility, setProfileVisibility] = usePersistedState<'Public' | 'Followers' | 'Private'>('profile_visibility', 'Followers');
  const [editOpen, setEditOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shareToast, setShareToast] = useState(false);

  // Progress & Goals State (§7.3)
  const [chartRange, setChartRange] = usePersistedState<ChartRange>('profile_chart_range', '1M');
  const [chartMetric, setChartMetric] = usePersistedState<ChartMetric>('profile_chart_metric', 'Distance');
  const [goalPaused, setGoalPaused] = usePersistedState('profile_goal_paused', false);
  const [weeklyGoalKm, setWeeklyGoalKm] = usePersistedState('profile_weekly_goal_km', 25);
  const [restWeekUsed, setRestWeekUsed] = usePersistedState('profile_rest_week_used', false);

  // Activities Search (§7.4)
  const [actQuery, setActQuery] = useState('');
  const [sportFilter, setSportFilter] = useState<string>('All');

  // Achievements Opt-Out (§7.5)
  const [segmentOptIn, setSegmentOptIn] = usePersistedState('profile_segment_optin', true);

  // People State (§7.7)
  const [joinedClubs, setJoinedClubs] = usePersistedState<Record<string, boolean>>('profile_joined_clubs', {
    club_1: true,
    club_2: false,
  });
  const [blockedUsers, setBlockedUsers] = usePersistedState<Record<string, boolean>>('profile_blocked_users', {});

  const totalDistKm = activities.reduce((s, a) => s + a.distanceKm, 0);
  const totalTimeS = activities.reduce((s, a) => s + a.elapsedS, 0);
  const goalPct = Math.min(100, Math.round((totalDistKm / Math.max(1, weeklyGoalKm)) * 100));

  const chartData =
    chartRange === '1W'
      ? [4.2, 0, 6.4, 3.8, 0, 5.1, Math.max(2, totalDistKm * 0.4)]
      : chartRange === '1M'
      ? [18, 22, 19, Math.max(12, Math.round(totalDistKm + 8))]
      : [48, 62, 74, 68, 85, Math.max(50, Math.round(totalDistKm + 40))];

  const maxChart = Math.max(10, ...chartData);

  const filteredActivities = activities
    .filter((a) => (sportFilter === 'All' ? true : a.sportId === sportFilter))
    .filter((a) => a.title.toLowerCase().includes(actQuery.trim().toLowerCase()));

  return (
    <div className="relative flex flex-col h-full bg-[#0D0E10]">
      {/* Top Bar + Profile Header (§7.1) */}
      <div className="bg-[#16171B] border-b border-[#2A2B31] shrink-0">
        <div className="px-4 pt-3 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-[12px] font-bold text-[#A39D93]">@utkarsh.pune</span>
            {profileVisibility === 'Private' && <Lock className="w-3.5 h-3.5 text-[#A39D93]" />}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setEditOpen(true)}
              className="p-2 rounded-full hover:bg-[#1F2025] text-[#ECE7DF] cursor-pointer"
              title="Edit profile"
              aria-label="Edit profile"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setShareToast(true);
                window.setTimeout(() => setShareToast(false), 2000);
              }}
              className="p-2 rounded-full hover:bg-[#1F2025] text-[#ECE7DF] cursor-pointer"
              title="Share profile"
              aria-label="Share profile"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="p-2 rounded-full hover:bg-[#1F2025] text-[#ECE7DF] cursor-pointer"
              title="Settings"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Identity Row */}
        <div className="px-4 pb-3 flex items-start gap-3.5">
          <div className="w-14 h-14 rounded-full bg-[#ECE7DF] text-[#0D0E10] text-[17px] font-extrabold flex items-center justify-center shrink-0">
            UT
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-[18px] font-extrabold text-[#ECE7DF] truncate">{name}</h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F0A31A]/10 text-[#F0A31A]">
                Morning Runners
              </span>
            </div>
            <p className="text-[12px] font-semibold text-[#ECE7DF] mt-0.5">{tagline}</p>
            <div className="flex items-center gap-3 mt-1.5 text-[11.5px] text-[#A39D93] tabular-nums">
              <span>
                <strong className="text-[#ECE7DF]">142</strong> Followers
              </span>
              <span>
                <strong className="text-[#ECE7DF]">98</strong> Following
              </span>
              <span>
                <strong className="text-[#ECE7DF]">{activities.length}</strong> Activities
              </span>
            </div>
          </div>
        </div>

        {/* 6 Sub-Tabs (§6) */}
        <div className="px-4 pb-2.5 flex gap-1.5 overflow-x-auto no-scrollbar">
          {(
            ['Overview', 'Progress', 'Activities', 'Achievements', 'Fuel', 'People'] as ProfileSubTab[]
          ).map((t) => (
            <button
              key={t}
              onClick={() => setSubTab(t)}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold shrink-0 cursor-pointer transition-colors ${
                subTab === t
                  ? 'bg-[#2A2B31] text-[#ECE7DF]'
                  : 'bg-[#1F2025] text-[#A39D93] hover:text-[#ECE7DF]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {shareToast && (
        <div className="bg-[#2A2B31] text-[#ECE7DF] text-[12px] font-semibold px-4 py-2 text-center shrink-0">
          Profile card copied (privacy settings applied)
        </div>
      )}

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4 pb-6">
        {/* ================================================================ */}
        {/* 1. OVERVIEW TAB (§7.2)                                           */}
        {/* ================================================================ */}
        {subTab === 'Overview' && (
          <>
            {/* This Week Card */}
            <section className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[15px] font-bold text-[#ECE7DF]">This Week</h2>
                  <p className="text-[11px] text-[#A39D93]">
                    {goalPaused ? 'Goal paused (no penalty)' : `Weekly goal: ${weeklyGoalKm} km`}
                  </p>
                </div>
                <span className="font-mono-num text-[14px] font-extrabold text-[#F0A31A]">
                  {goalPct}%
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-[#1F2025] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#F0A31A] transition-all"
                  style={{ width: `${goalPct}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div>
                  <div className="font-mono-num text-[16px] font-extrabold text-[#ECE7DF]">
                    {activities.length}
                  </div>
                  <div className="text-[10.5px] text-[#A39D93]">Activities</div>
                </div>
                <div>
                  <div className="font-mono-num text-[16px] font-extrabold text-[#ECE7DF]">
                    {totalDistKm.toFixed(1)} km
                  </div>
                  <div className="text-[10.5px] text-[#A39D93]">Distance</div>
                </div>
                <div>
                  <div className="font-mono-num text-[16px] font-extrabold text-[#ECE7DF]">
                    {formatDurationShort(totalTimeS)}
                  </div>
                  <div className="text-[10.5px] text-[#A39D93]">Time</div>
                </div>
              </div>
            </section>

            {/* Next Milestone */}
            <section className="bg-[#2A2B31] text-[#ECE7DF] rounded-2xl p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-widest text-[#F0A31A]">
                  Next Milestone
                </div>
                <div className="text-[14.5px] font-bold mt-0.5">
                  {Math.max(1, Math.round(25 - totalDistKm))} km to your 25 km week
                </div>
                <p className="text-[11.5px] text-[#ECE7DF]/65 mt-0.5">
                  One steady 6 km run gets you halfway there.
                </p>
              </div>
              <button
                onClick={() => setSubTab('Progress')}
                className="px-3 py-2 rounded-xl bg-[#16171B] text-[#ECE7DF] text-[12px] font-bold shrink-0 cursor-pointer"
              >
                Plan it
              </button>
            </section>

            {/* Story Card (§9) */}
            <section className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F0A31A]">
                <Sparkles className="w-3.5 h-3.5" />
                Story Insight
              </div>
              <p className="text-[13px] text-[#ECE7DF] leading-relaxed">
                Three weeks in a row. Your Thursday runs are 12 sec/km quicker than in October, and your two longest sessions both followed a proper dinner the night before.
              </p>
            </section>

            {/* Calendar Heat Map */}
            <section className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-bold text-[#ECE7DF] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#F0A31A]" />
                  28-Day Activity Map
                </h3>
                <span className="text-[11px] text-[#A39D93]">4-week rhythm</span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {HEATMAP_DAYS.map((d) => (
                  <div
                    key={d.day}
                    className={`h-6 rounded-md flex items-center justify-center text-[10px] font-mono-num ${
                      d.level === 0
                        ? 'bg-[#1F2025] text-[#A39D93]'
                        : d.level === 1
                        ? 'bg-[#F0A31A]/25 text-[#ECE7DF]'
                        : d.level === 2
                        ? 'bg-[#F0A31A]/60 text-[#0D0E10]'
                        : 'bg-[#F0A31A] text-[#0D0E10] font-bold'
                    }`}
                  >
                    {d.day}
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* ================================================================ */}
        {/* 2. PROGRESS TAB (§7.3)                                           */}
        {/* ================================================================ */}
        {subTab === 'Progress' && (
          <>
            {/* Summary Chart (1W to 1Y) */}
            <section className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[14px] font-bold text-[#ECE7DF]">Progress Summary</h2>
                <div className="flex gap-1">
                  {(['Distance', 'Time', 'Count'] as ChartMetric[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => setChartMetric(m)}
                      className={`px-2 py-0.5 rounded text-[10.5px] font-bold cursor-pointer ${
                        chartMetric === m
                          ? 'bg-[#2A2B31] text-[#ECE7DF]'
                          : 'bg-[#1F2025] text-[#A39D93]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-1 overflow-x-auto no-scrollbar">
                {(['1W', '1M', '3M', '6M', 'YTD', '1Y'] as ChartRange[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => setChartRange(r)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                      chartRange === r
                        ? 'bg-[#F0A31A] text-[#0D0E10]'
                        : 'bg-[#1F2025] text-[#A39D93]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <div className="flex items-end justify-between gap-2 h-28 pt-2">
                {chartData.map((val, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                    <span className="font-mono-num text-[10px] text-[#A39D93]">
                      {val > 0 ? Math.round(val) : ''}
                    </span>
                    <div className="w-full max-w-8 bg-[#1F2025] rounded-t-lg h-20 flex items-end overflow-hidden">
                      <div
                        className="w-full bg-[#F0A31A] rounded-t-lg transition-all"
                        style={{ height: `${Math.max(val > 0 ? 12 : 0, (val / maxChart) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Weekly Rhythm (Forgiving Streak) */}
            <section className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame className="w-4.5 h-4.5 text-[#F0A31A]" />
                  <h3 className="text-[14px] font-bold text-[#ECE7DF]">Weekly Rhythm</h3>
                </div>
                <span className="font-mono-num text-[13px] font-extrabold text-[#ECE7DF]">
                  4 weeks
                </span>
              </div>
              <p className="text-[12px] text-[#A39D93]">
                1+ qualifying session (60s+) Mon–Sun. One rest week per quarter keeps your rhythm intact.
              </p>
              <button
                onClick={() => setRestWeekUsed(!restWeekUsed)}
                className="w-full py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[12px] font-bold text-[#ECE7DF] cursor-pointer"
              >
                {restWeekUsed ? '✓ Rest week active (Rhythm protected)' : 'Use Quarterly Rest Week'}
              </button>
            </section>

            {/* Goals with Pause/Resume (§7.3 FR-P1) */}
            <section className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target className="w-4.5 h-4.5 text-[#F0A31A]" />
                  <h3 className="text-[14px] font-bold text-[#ECE7DF]">Weekly Distance Goal</h3>
                </div>
                <button
                  onClick={() => setGoalPaused(!goalPaused)}
                  className="px-2.5 py-1 rounded-lg bg-[#1F2025] border border-[#2A2B31] text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  {goalPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                  {goalPaused ? 'Resume' : 'Pause'}
                </button>
              </div>
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="text-[#A39D93]">Target</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setWeeklyGoalKm((g) => Math.max(5, g - 5))}
                    className="w-6 h-6 rounded bg-[#1F2025] border border-[#2A2B31] font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-mono-num font-bold text-[#ECE7DF]">{weeklyGoalKm} km</span>
                  <button
                    onClick={() => setWeeklyGoalKm((g) => Math.min(150, g + 5))}
                    className="w-6 h-6 rounded bg-[#1F2025] border border-[#2A2B31] font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {/* ================================================================ */}
        {/* 3. ACTIVITIES TAB (§7.4)                                         */}
        {/* ================================================================ */}
        {subTab === 'Activities' && (
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#A39D93] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={actQuery}
                onChange={(e) => setActQuery(e.target.value)}
                placeholder="Search activities..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#16171B] border border-[#2A2B31] text-[13px]"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {['All', 'run', 'weight_training', 'ride'].map((sp) => (
                <button
                  key={sp}
                  onClick={() => setSportFilter(sp)}
                  className={`px-3 py-1 rounded-full text-[11.5px] font-bold border shrink-0 cursor-pointer ${
                    sportFilter === sp
                      ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                      : 'bg-[#16171B] text-[#A39D93] border-[#2A2B31]'
                  }`}
                >
                  {sp === 'All'
                    ? 'All Sports'
                    : SPORTS.find((s) => s.id === sp)?.name ?? sp}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {filteredActivities.map((a) => (
                <button
                  key={a.id}
                  onClick={() => onOpenActivity(a)}
                  className="w-full bg-[#16171B] rounded-xl border border-[#2A2B31] p-3.5 flex items-center justify-between text-left hover:border-[#3A3B42] cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#ECE7DF] text-[#0D0E10] flex items-center justify-center shrink-0">
                      <SportIcon sportId={a.sportId} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-bold text-[#ECE7DF] truncate">{a.title}</div>
                      <div className="text-[11px] text-[#A39D93] font-mono-num">
                        {a.startedAt} · {formatDurationShort(a.elapsedS)}
                        {a.distanceKm > 0 ? ` · ${a.distanceKm.toFixed(1)} km` : ''}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#A39D93] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* 4. ACHIEVEMENTS TAB (§7.5)                                       */}
        {/* ================================================================ */}
        {subTab === 'Achievements' && (
          <div className="space-y-3">
            <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3.5 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-bold text-[#ECE7DF]">Local Segment Awards</div>
                <div className="text-[11px] text-[#A39D93]">Only counts public (Everyone) activities</div>
              </div>
              <button
                onClick={() => setSegmentOptIn(!segmentOptIn)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                  segmentOptIn ? 'bg-[#2A2B31] text-[#ECE7DF]' : 'bg-[#1F2025] text-[#A39D93]'
                }`}
              >
                {segmentOptIn ? 'Opted In' : 'Opted Out'}
              </button>
            </div>

            {TROPHIES.map((tr) => (
              <div
                key={tr.id}
                className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 flex items-start gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#F0A31A]/10 text-[#F0A31A] flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[14px] font-bold text-[#ECE7DF]">{tr.title}</h3>
                    <span className="text-[10.5px] text-[#A39D93] shrink-0">{tr.earned}</span>
                  </div>
                  <p className="text-[12px] text-[#A39D93] mt-0.5 leading-relaxed">{tr.story}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================================================================ */}
        {/* 5. FUEL TAB (NUTRITION STORY) (§7.6)                             */}
        {/* ================================================================ */}
        {subTab === 'Fuel' && (
          <div className="space-y-3">
            <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#F0A31A] flex items-center gap-1">
                  <Utensils className="w-3.5 h-3.5" />
                  Fuel Story (Private by default)
                </span>
                <Lock className="w-3.5 h-3.5 text-[#A39D93]" />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="p-2.5 rounded-xl bg-[#1F2025]">
                  <div className="font-mono-num text-[17px] font-extrabold text-[#ECE7DF]">4 wks</div>
                  <div className="text-[10.5px] text-[#A39D93]">Cook Rhythm</div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#1F2025]">
                  <div className="font-mono-num text-[17px] font-extrabold text-[#ECE7DF]">14</div>
                  <div className="text-[10.5px] text-[#A39D93]">Meals Cooked</div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#1F2025]">
                  <div className="font-mono-num text-[17px] font-extrabold text-[#ECE7DF]">Ep 2</div>
                  <div className="text-[10.5px] text-[#A39D93]">Protein Gap</div>
                </div>
              </div>
              <button
                onClick={onOpenFuelTab}
                className="w-full py-2.5 rounded-xl bg-[#2A2B31] text-[#ECE7DF] text-[12.5px] font-bold cursor-pointer"
              >
                Open Fuel Tab →
              </button>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* 6. PEOPLE TAB (§7.7)                                             */}
        {/* ================================================================ */}
        {subTab === 'People' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#A39D93]">
                Clubs
              </div>
              {[
                { id: 'club_1', name: 'Morning Runners Club', members: '142 members · Pune' },
                { id: 'club_2', name: 'Pune Strength Collective', members: '86 members · Gym' },
              ].map((c) => {
                const joined = !!joinedClubs[c.id];
                return (
                  <div
                    key={c.id}
                    className="bg-[#16171B] rounded-xl border border-[#2A2B31] p-3.5 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-[13.5px] font-bold text-[#ECE7DF]">{c.name}</div>
                      <div className="text-[11px] text-[#A39D93]">{c.members}</div>
                    </div>
                    <button
                      onClick={() => setJoinedClubs((p) => ({ ...p, [c.id]: !p[c.id] }))}
                      className={`px-3 py-1.5 rounded-full text-[11.5px] font-bold cursor-pointer ${
                        joined
                          ? 'bg-[#1F2025] text-[#ECE7DF]'
                          : 'bg-[#F0A31A] text-[#0D0E10]'
                      }`}
                    >
                      {joined ? 'Joined' : 'Join'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#A39D93]">
                Friends &amp; Highlights
              </div>
              {[
                { id: 'u_meera', name: 'Meera Kulkarni', note: 'Hit a 10 km PR · 48:12' },
                { id: 'u_aarav', name: 'Aarav Mehta', note: '4-week running rhythm' },
              ].map((u) => {
                const blocked = !!blockedUsers[u.id];
                return (
                  <div
                    key={u.id}
                    className="bg-[#16171B] rounded-xl border border-[#2A2B31] p-3.5 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-[13.5px] font-bold text-[#ECE7DF]">
                        {u.name} {blocked && <span className="text-[11px] text-red-500">(Muted)</span>}
                      </div>
                      <div className="text-[11px] text-[#A39D93]">{u.note}</div>
                    </div>
                    <button
                      onClick={() => setBlockedUsers((p) => ({ ...p, [u.id]: !p[u.id] }))}
                      className="text-[11px] font-bold text-[#A39D93] hover:text-red-600 cursor-pointer"
                    >
                      {blocked ? 'Unmute' : 'Mute / Block'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Edit Profile Modal (§7.8) */}
      {editOpen && (
        <div className="absolute inset-0 z-50 bg-black/45 flex items-end">
          <div className="w-full max-h-[85%] bg-[#16171B] rounded-t-3xl flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[#2A2B31] flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-[#ECE7DF]">Edit Profile</h2>
              <button onClick={() => setEditOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-[#A39D93]" />
              </button>
            </div>
            <div className="p-4 space-y-3 overflow-y-auto">
              <div>
                <label className="text-[11px] font-bold uppercase text-[#A39D93]">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[13px]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-[#A39D93]">Identity Tagline</label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[13px]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-[#A39D93]">Bio (160 chars)</label>
                <textarea
                  rows={2}
                  maxLength={160}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[13px] resize-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-[#A39D93]">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[13px]"
                />
              </div>
              <button
                onClick={() => setEditOpen(false)}
                className="w-full py-3 rounded-full bg-[#ECE7DF] text-[#0D0E10] font-bold text-[14px] cursor-pointer"
              >
                Save Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Privacy & Settings Modal (§7.8 & §11) */}
      {settingsOpen && (
        <div className="absolute inset-0 z-50 bg-black/45 flex items-end">
          <div className="w-full max-h-[85%] bg-[#16171B] rounded-t-3xl flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[#2A2B31] flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-[#ECE7DF]">Privacy &amp; Settings</h2>
              <button onClick={() => setSettingsOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-[#A39D93]" />
              </button>
            </div>
            <div className="p-4 space-y-4 overflow-y-auto">
              <div>
                <div className="text-[11px] font-bold uppercase text-[#A39D93] mb-1.5">
                  Profile Visibility
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Public', 'Followers', 'Private'] as const).map((v) => (
                    <button
                      key={v}
                      onClick={() => setProfileVisibility(v)}
                      className={`py-2 rounded-xl text-[12px] font-bold border cursor-pointer ${
                        profileVisibility === v
                          ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                          : 'bg-[#1F2025] text-[#A39D93] border-[#2A2B31]'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#1F2025] border border-[#2A2B31] flex items-start gap-2 text-[11.5px] text-[#A39D93]">
                <Shield className="w-4 h-4 text-[#ECE7DF] shrink-0 mt-0.5" />
                <span>
                  Non-critical notifications capped at 5/week. Health &amp; nutrition data are private by default.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
