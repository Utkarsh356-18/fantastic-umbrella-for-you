import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  ChevronDown,
  ChevronRight,
  Target,
  Sparkles,
  RefreshCw,
  AlertCircle,
  Search,
  X,
  ThumbsUp,
  ThumbsDown,
  MapPin,
  Clock,
  Check,
  ShieldAlert,
  ArrowLeft,
  Watch,
  Lock,
  BarChart3,
  Flame,
  ShieldCheck,
} from 'lucide-react';
import {
  ActivityExercise,
  Difficulty,
  FocusCategory,
  FocusState,
  GuidedWorkout,
  LoggedActivity,
  ScreenStateMode,
  SportCategory,
  SportType,
} from '../types';
import { FOCUS_LABELS, SPORTS } from '../data/mockData';
import { SportIcon } from '../components/SportIcon';
import { RouteMapSvg } from '../components/RouteMapSvg';
import { GoalCardItem, StrengthSwipeDeck } from '../components/StrengthSwipeDeck';
import { checkFocusModeration } from '../utils/formatters';
import { usePersistedState } from '../utils/storage';

/* -------------------------------------------------------------------------- */
/* S1: WORKOUT TAB HOME & S8: GUIDED WORKOUTS HUB                             */
/* -------------------------------------------------------------------------- */

interface WorkoutHomeProps {
  selectedSport: SportType;
  onSelectSport: (sport: SportType) => void;
  focus: FocusState;
  workouts: GuidedWorkout[];
  difficultyFilter: Difficulty | 'All';
  onChangeDifficulty: (d: Difficulty | 'All') => void;
  onTapStart: () => void;
  onOpenSportSelector: () => void;
  onOpenFocusSheet: () => void;
  onOpenWorkoutDetail: (w: GuidedWorkout) => void;
  onOpenHub: () => void;
  onSelectGoal: (goal: GoalCardItem) => void;
  onOpenAnalytics: () => void;
  onOpenStrengthLogDemo: () => void;
  stateMode: ScreenStateMode;
  onRetryState: () => void;
  under18: boolean;
  activities?: LoggedActivity[];
  fullHub?: boolean;
  onBackFromHub?: () => void;
}

const DIFFICULTIES: (Difficulty | 'All')[] = ['All', 'Easier', 'Steady', 'Harder', 'Variety'];

const DIFFICULTY_BADGE: Record<Difficulty, string> = {
  Easier: 'bg-[#8DAA91]/12 text-[#8DAA91] border-emerald-200',
  Steady: 'bg-[#8AA0BD]/12 text-sky-700 border-sky-200',
  Harder: 'bg-orange-50 text-[#D99114] border-orange-200',
  Variety: 'bg-violet-50 text-violet-700 border-violet-200',
};

export const WorkoutHomeScreen: React.FC<WorkoutHomeProps> = ({
  selectedSport,
  onSelectSport,
  focus,
  workouts,
  difficultyFilter,
  onChangeDifficulty,
  onTapStart,
  onOpenSportSelector,
  onOpenFocusSheet,
  onOpenWorkoutDetail,
  onOpenHub,
  onSelectGoal,
  onOpenAnalytics,
  onOpenStrengthLogDemo,
  stateMode,
  onRetryState,
  under18,
  activities = [],
  fullHub = false,
  onBackFromHub,
}) => {
  const [whyOpenId, setWhyOpenId] = useState<string | null>(null);
  const [todayCommitted, setTodayCommitted] = usePersistedState<boolean>('workout_today_committed', false);

  const hasWorkoutToday = activities.some((a) => {
    if (!a.startedAt) return false;
    const lower = a.startedAt.toLowerCase();
    if (lower === 'just now' || lower.includes('today')) return true;
    const d = new Date(a.startedAt);
    if (Number.isNaN(d.getTime())) return false;
    const now = new Date();
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  });
  const streakDays = hasWorkoutToday ? 7 : 6;
  const weekDays = [
    { label: 'M', level: 3 },
    { label: 'T', level: 2 },
    { label: 'W', level: 1 },
    { label: 'T', level: 3 },
    { label: 'F', level: 2 },
    { label: 'S', level: 2 },
    { label: 'Today', level: hasWorkoutToday ? 3 : 0, isToday: true },
  ];

  const filteredWorkouts = workouts.filter((w) =>
    difficultyFilter === 'All' ? true : w.difficulty === difficultyFilter
  );

  const visibleWorkouts = fullHub ? filteredWorkouts : filteredWorkouts.slice(0, 3);

  const daysUntilTarget = focus.targetDate
    ? Math.max(0, Math.ceil((new Date(focus.targetDate).getTime() - Date.now()) / 86400000))
    : null;

  return (
    <div className="flex flex-col h-full bg-[#0D0E10]">
      {/* Header */}
      <div className="px-4 pt-3 pb-2.5 bg-[#16171B] border-b border-[#2A2B31] flex items-center justify-between shrink-0">
        {fullHub ? (
          <div className="flex items-center gap-2.5">
            <button
              onClick={onBackFromHub}
              className="p-1.5 -ml-1.5 rounded-full hover:bg-[#1F2025] text-[#ECE7DF]"
              aria-label="Back to Workout tab"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-[17px] font-bold tracking-tight text-[#ECE7DF]">Guided Workouts</h1>
              <p className="text-[11px] text-[#A39D93]">Weekly batch · Refreshes Mon 00:00</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between w-full">
            <h1 className="text-[20px] font-extrabold tracking-tight text-[#ECE7DF]">Workout</h1>
            <button
              onClick={onOpenAnalytics}
              className="px-3 py-1.5 rounded-full bg-[#1F2025] hover:bg-[#2A2B31] border border-[#2A2B31] text-[12px] font-bold text-[#ECE7DF] flex items-center gap-1.5 cursor-pointer"
            >
              <BarChart3 className="w-3.5 h-3.5 text-[#F0A31A]" />
              Analytics
            </button>
          </div>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4 pb-6">
        {/* S1 Minimal Habit & Streak Hook (Behavioral Psychology: Zeigarnik open loop + Tiny Habits + Loss Aversion) */}
        {!fullHub && (
          <section className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3.5 shadow-[0_1px_2px_rgba(15,20,25,0.04)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-full bg-[#F0A31A]/10 text-[#F0A31A] flex items-center justify-center shrink-0">
                  <Flame className="w-4 h-4 fill-current" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[14px] font-extrabold text-[#ECE7DF] tabular-nums">
                      {streakDays}-Day Streak
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#1F2025] border border-[#2A2B31] text-[#A39D93] tabular-nums">
                      {hasWorkoutToday ? '5/5 wk' : '4/5 wk'}
                    </span>
                  </div>
                </div>
              </div>
              <div
                className="flex items-center gap-1 px-2 py-1 rounded-full bg-[#1F2025] border border-[#2A2B31] text-[10px] font-bold text-[#ECE7DF] shrink-0"
                title="Streak Shield protects your chain on an unplanned rest day"
              >
                <ShieldCheck className="w-3 h-3 text-[#8DAA91]" />
                <span>1 Shield</span>
              </div>
            </div>

            {/* 7-Day Rhythm Chain (matches 28-Day Activity Map aesthetic) */}
            <div className="grid grid-cols-7 gap-1.5">
              {weekDays.map((d, i) => {
                const bg =
                  d.isToday && !hasWorkoutToday
                    ? todayCommitted
                      ? 'bg-[#F0A31A]/12 border border-dashed border-[#F0A31A] text-[#F0A31A]'
                      : 'bg-[#F0A31A]/10 border border-dashed border-[#F0A31A]/70 text-[#F0A31A] animate-pulse'
                    : d.level === 3
                    ? 'bg-[#F0A31A] text-[#0D0E10]'
                    : d.level === 2
                    ? 'bg-[#F0A31A]/65 text-[#0D0E10]'
                    : 'bg-[#F0A31A]/20 text-[#ECE7DF]';

                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      if (d.isToday && !hasWorkoutToday) {
                        setTodayCommitted((v) => !v);
                      }
                    }}
                    className={`h-8 rounded-lg flex flex-col items-center justify-center text-[10px] font-bold transition-all ${bg} ${
                      d.isToday && !hasWorkoutToday ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <span>{d.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Micro-Commitment / Tiny Habits Cue */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <p className="text-[11px] text-[#A39D93] truncate">
                {hasWorkoutToday
                  ? 'Today locked in — your 4-week rhythm stays unbroken.'
                  : todayCommitted
                  ? 'Committed for today — hit Start below whenever ready.'
                  : 'Just 10 min today keeps your chain unbroken.'}
              </p>
              {!hasWorkoutToday && (
                <button
                  type="button"
                  onClick={() => setTodayCommitted((v) => !v)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 transition-colors cursor-pointer flex items-center gap-1 ${
                    todayCommitted
                      ? 'bg-[#8DAA91]/12 text-[#8DAA91] border border-[#8DAA91]/30'
                      : 'bg-[#2A2B31] text-[#ECE7DF] hover:bg-[#2A2B31]'
                  }`}
                >
                  {todayCommitted ? (
                    <>
                      <Check className="w-3 h-3" />
                      Committed
                    </>
                  ) : (
                    "I'm in"
                  )}
                </button>
              )}
            </div>
          </section>
        )}

        {/* S1 Quick Record Card — Big Start button + compact circular scroll sport picker below */}
        {!fullHub && (
          <section className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 shadow-[0_1px_2px_rgba(15,20,25,0.04)] space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#A39D93]">
                Quick Record
              </span>
              <div className="flex items-center gap-2.5">
                <span className="text-[11px] font-medium text-[#8DAA91] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8DAA91]" />
                  {selectedSport.isGps ? 'GPS Ready' : 'Indoor Timer'}
                </span>
                <button
                  onClick={onOpenSportSelector}
                  className="text-[11px] font-bold text-[#A39D93] hover:text-[#ECE7DF] underline"
                >
                  All
                </button>
              </div>
            </div>

            {/* Big Start Button */}
            <button
              onClick={onTapStart}
              className="w-full py-4 rounded-2xl bg-[#F0A31A] hover:bg-[#D99114] active:scale-[0.99] text-[#0D0E10] font-extrabold text-[16px] flex items-center justify-center gap-2 shadow-md shadow-[#F0A31A]/20 transition-all cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              Start {selectedSport.name}
            </button>

            {/* Circular Scroll Activity Selector (below Start button, compact selected size) */}
            <CircularSportCarousel
              selectedSport={selectedSport}
              onSelectSport={onSelectSport}
            />
          </section>
        )}

        {/* Under-18 Restriction Notice */}
        {under18 ? (
          <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#A39D93] shrink-0 mt-0.5" />
            <div>
              <div className="text-[13px] font-bold text-[#ECE7DF]">
                Guided Workouts unavailable
              </div>
              <p className="text-[12px] text-[#A39D93] mt-0.5 leading-relaxed">
                Athletes under 18 have Quick Record and Strength Log enabled. Focus details and Guided Workouts are disabled.
              </p>
            </div>
          </div>
        ) : (
          <>

            {/* Gym & Strength Swipe Cards on S1; Full Guided Hub on S8 */}
            {!fullHub ? (
              <StrengthSwipeDeck onSelectGoal={onSelectGoal} />
            ) : (
              <section className="space-y-3">
                {/* Difficulty Filter Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {DIFFICULTIES.map((d) => {
                  const active = difficultyFilter === d;
                  return (
                    <button
                      key={d}
                      onClick={() => onChangeDifficulty(d)}
                      className={`px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-colors shrink-0 ${
                        active
                          ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                          : 'bg-[#16171B] text-[#A39D93] border-[#2A2B31] hover:border-[#3A3B42]'
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>

              {/* Required States: Loading / Error / Empty / Normal */}
              {stateMode === 'loading' && (
                <div className="space-y-2.5">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 animate-pulse space-y-2.5"
                    >
                      <div className="flex justify-between">
                        <div className="h-3.5 w-24 bg-[#E6E8EC] rounded" />
                        <div className="h-3.5 w-14 bg-[#E6E8EC] rounded" />
                      </div>
                      <div className="h-4 w-48 bg-[#E6E8EC] rounded" />
                      <div className="h-3 w-full bg-[#1F2025] rounded" />
                    </div>
                  ))}
                </div>
              )}

              {stateMode === 'error' && (
                <div className="bg-[#16171B] rounded-2xl border border-red-200 p-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[13px] font-bold text-[#ECE7DF]">
                        Couldn&apos;t load weekly batch
                      </div>
                      <p className="text-[12px] text-[#A39D93] mt-0.5">
                        Quick Record above still works offline.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={onRetryState}
                    className="px-3 py-1.5 rounded-lg bg-[#ECE7DF] text-[#0D0E10] text-[12px] font-semibold flex items-center gap-1 shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Retry
                  </button>
                </div>
              )}

              {stateMode === 'empty' && (
                <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <Sparkles className="w-5 h-5 text-[#F0A31A] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[14px] font-bold text-[#ECE7DF]">
                        Set a focus to get workouts
                      </div>
                      <p className="text-[12px] text-[#A39D93] mt-0.5">
                        Log 3+ activities in 30 days and pick a focus for personalised sessions. Showing a generic starter batch below.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={onOpenFocusSheet}
                    className="w-full py-2.5 rounded-xl bg-[#2A2B31] text-[#ECE7DF] text-[13px] font-bold"
                  >
                    Set Focus
                  </button>
                </div>
              )}

              {(stateMode === 'normal' || stateMode === 'empty') && (
                <div className="space-y-2.5">
                  {visibleWorkouts.map((w) => {
                    const sport = SPORTS.find((s) => s.id === w.sportId) ?? SPORTS[0];
                    const isWhyOpen = whyOpenId === w.id;
                    return (
                      <div
                        key={w.id}
                        className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3.5 hover:border-[#3A3B42] transition-colors"
                      >
                        <div
                          onClick={() => onOpenWorkoutDetail(w)}
                          className="cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#A39D93]">
                                <SportIcon sportId={w.sportId} className="w-3.5 h-3.5 text-[#ECE7DF]" />
                                {sport.name}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${DIFFICULTY_BADGE[w.difficulty]}`}
                              >
                                {w.difficulty}
                              </span>
                            </div>
                            <span className="text-[12px] font-semibold text-[#ECE7DF] tabular-nums flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-[#A39D93]" />
                              {w.estDurationMin} min
                            </span>
                          </div>

                          <h3 className="text-[15px] font-bold text-[#ECE7DF] leading-snug">
                            {w.title}
                          </h3>
                          <p className="text-[12px] text-[#A39D93] mt-0.5">{w.purpose}</p>
                        </div>

                        <div className="mt-2.5 pt-2 border-t border-[#2A2B31] flex items-center justify-between">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setWhyOpenId(isWhyOpen ? null : w.id);
                            }}
                            className="text-[11px] font-semibold text-[#A39D93] hover:text-[#ECE7DF] flex items-center gap-1"
                          >
                            <Sparkles className="w-3 h-3 text-[#F0A31A]" />
                            Why this?
                          </button>
                          <button
                            onClick={() => onOpenWorkoutDetail(w)}
                            className="text-[12px] font-bold text-[#F0A31A] flex items-center gap-0.5"
                          >
                            View steps
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {isWhyOpen && (
                          <div className="mt-2 p-2.5 rounded-xl bg-[#1F2025] text-[11px] text-[#ECE7DF] leading-relaxed border border-[#2A2B31]">
                            {w.whyText}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* S2: SPORT SELECTOR BOTTOM SHEET                                            */
/* -------------------------------------------------------------------------- */

interface SportSelectorSheetProps {
  selectedSportId: string;
  onSelect: (sport: SportType) => void;
  onClose: () => void;
  stateMode: ScreenStateMode;
}

export const SportSelectorSheet: React.FC<SportSelectorSheetProps> = ({
  selectedSportId,
  onSelect,
  onClose,
  stateMode,
}) => {
  const [query, setQuery] = useState('');
  const [requestedSport, setRequestedSport] = useState(false);

  const filtered = SPORTS.filter((s) =>
    s.name.toLowerCase().includes(query.trim().toLowerCase())
  );
  const recent = filtered.filter((s) => s.recent);
  const categories: SportCategory[] = ['Outdoor', 'Indoor', 'Strength', 'Other'];

  return (
    <div className="absolute inset-0 z-40 bg-black/45 flex items-end">
      <div className="w-full h-[84%] bg-[#16171B] rounded-t-3xl flex flex-col overflow-hidden shadow-2xl">
        <div className="px-4 pt-3 pb-3 border-b border-[#2A2B31] shrink-0">
          <div className="w-10 h-1 bg-[#D5DBE3] rounded-full mx-auto mb-3" />
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[16px] font-bold text-[#ECE7DF]">Select Sport</h2>
            <button onClick={onClose} className="p-1 rounded-full hover:bg-[#1F2025]">
              <X className="w-5 h-5 text-[#A39D93]" />
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#A39D93] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setRequestedSport(false);
              }}
              placeholder="Search 40+ sports..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[13px] focus:outline-none focus:border-[#0D0E10]"
            />
          </div>

          {stateMode === 'error' && (
            <div className="mt-2 px-3 py-1.5 rounded-lg bg-[#F0A31A]/12 border border-[#F0A31A]/30 text-[11px] text-amber-800">
              Sport catalogue offline — using bundled local list.
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-5">
          {stateMode === 'empty' || filtered.length === 0 ? (
            <div className="text-center py-10 space-y-3">
              <p className="text-[14px] font-semibold text-[#ECE7DF]">No sport found</p>
              <p className="text-[12px] text-[#A39D93]">
                Couldn&apos;t find &ldquo;{query || 'that sport'}&rdquo; in the catalogue.
              </p>
              {requestedSport ? (
                <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#8DAA91]">
                  <Check className="w-4 h-4" /> Request submitted
                </span>
              ) : (
                <button
                  onClick={() => setRequestedSport(true)}
                  className="px-4 py-2 rounded-xl bg-[#2A2B31] text-[#ECE7DF] text-[12px] font-bold"
                >
                  Request a sport
                </button>
              )}
            </div>
          ) : (
            <>
              {recent.length > 0 && !query && (
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#A39D93] mb-2">
                    Recent
                  </div>
                  <div className="space-y-1">
                    {recent.map((s) => (
                      <SportRow
                        key={`rec-${s.id}`}
                        sport={s}
                        selected={s.id === selectedSportId}
                        onSelect={onSelect}
                      />
                    ))}
                  </div>
                </div>
              )}

              {categories.map((cat) => {
                const items = filtered.filter((s) => s.category === cat);
                if (items.length === 0) return null;
                return (
                  <div key={cat}>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#A39D93] mb-2">
                      {cat}
                    </div>
                    <div className="space-y-1">
                      {items.map((s) => (
                        <SportRow
                          key={s.id}
                          sport={s}
                          selected={s.id === selectedSportId}
                          onSelect={onSelect}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const SportRow: React.FC<{
  sport: SportType;
  selected: boolean;
  onSelect: (s: SportType) => void;
}> = ({ sport, selected, onSelect }) => (
  <button
    onClick={() => onSelect(sport)}
    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors ${
      selected ? 'bg-[#F0A31A]/10 text-[#F0A31A]' : 'hover:bg-[#1F2025] text-[#ECE7DF]'
    }`}
  >
    <div className="flex items-center gap-3">
      <SportIcon sportId={sport.id} className="w-4.5 h-4.5" />
      <span className="text-[14px] font-semibold">{sport.name}</span>
      {!sport.isGps && (
        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#1F2025] text-[#A39D93]">
          Timer
        </span>
      )}
    </div>
    {selected && <Check className="w-4 h-4" />}
  </button>
);

/* -------------------------------------------------------------------------- */
/* S9: WORKOUT DETAIL SCREEN                                                  */
/* -------------------------------------------------------------------------- */

interface WorkoutDetailProps {
  workout: GuidedWorkout;
  onBack: () => void;
  onRecordNow: (workout: GuidedWorkout) => void;
  onRate: (id: string, rating: 'up' | 'down') => void;
  stateMode: ScreenStateMode;
}

export const WorkoutDetailScreen: React.FC<WorkoutDetailProps> = ({
  workout,
  onBack,
  onRecordNow,
  onRate,
  stateMode,
}) => {
  const sport = SPORTS.find((s) => s.id === workout.sportId) ?? SPORTS[0];
  const [routeRetried, setRouteRetried] = useState(false);
  const [sentToast, setSentToast] = useState(false);

  return (
    <div className="flex flex-col h-full bg-[#0D0E10]">
      <div className="px-4 py-3 bg-[#16171B] border-b border-[#2A2B31] flex items-center justify-between shrink-0">
        <button onClick={onBack} className="p-1.5 -ml-1.5 rounded-full hover:bg-[#1F2025]">
          <ArrowLeft className="w-5 h-5 text-[#ECE7DF]" />
        </button>
        <span className="text-[13px] font-bold text-[#ECE7DF]">{sport.name}</span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onRate(workout.id, 'up')}
            className={`p-1.5 rounded-full border ${
              workout.rating === 'up'
                ? 'bg-[#8DAA91]/12 border-[#8DAA91]/40 text-[#8DAA91]'
                : 'border-transparent text-[#A39D93] hover:bg-[#1F2025]'
            }`}
            aria-label="Thumbs up"
          >
            <ThumbsUp className="w-4 h-4" />
          </button>
          <button
            onClick={() => onRate(workout.id, 'down')}
            className={`p-1.5 rounded-full border ${
              workout.rating === 'down'
                ? 'bg-red-50 border-red-300 text-red-600'
                : 'border-transparent text-[#A39D93] hover:bg-[#1F2025]'
            }`}
            aria-label="Thumbs down"
          >
            <ThumbsDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {/* Title & Meta */}
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${DIFFICULTY_BADGE[workout.difficulty]}`}
            >
              {workout.difficulty}
            </span>
            <span className="text-[12px] font-semibold text-[#A39D93] tabular-nums">
              {workout.estDurationMin} min
            </span>
          </div>
          <h1 className="text-[20px] font-extrabold text-[#ECE7DF] leading-tight">
            {workout.title}
          </h1>
          <p className="text-[13px] text-[#A39D93] mt-1">{workout.purpose}</p>
        </div>

        {/* Why recommended */}
        <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3.5 flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-[#F0A31A] shrink-0 mt-0.5" />
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#A39D93]">
              Why recommended
            </div>
            <p className="text-[12.5px] text-[#ECE7DF] mt-0.5 leading-relaxed">{workout.whyText}</p>
          </div>
        </div>

        {/* Suggested Route Preview (GPS sports) */}
        {sport.isGps && (
          <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] overflow-hidden">
            {stateMode === 'error' && !routeRetried ? (
              <div className="p-4 flex items-center justify-between">
                <div>
                  <div className="text-[13px] font-bold text-[#ECE7DF]">Route generation failed</div>
                  <p className="text-[11px] text-[#A39D93]">You can still record without a route.</p>
                </div>
                <button
                  onClick={() => setRouteRetried(true)}
                  className="px-3 py-1.5 rounded-lg bg-[#ECE7DF] text-[#0D0E10] text-[12px] font-semibold"
                >
                  Retry route
                </button>
              </div>
            ) : workout.route ? (
              <>
                <RouteMapSvg route={workout.route} heightClass="h-40" />
                <div className="px-3.5 py-2.5 flex items-center justify-between text-[12px]">
                  <div className="flex items-center gap-1.5 font-bold text-[#ECE7DF]">
                    <MapPin className="w-3.5 h-3.5 text-[#F0A31A]" />
                    {workout.route.name}
                  </div>
                  <span className="text-[#A39D93] tabular-nums">
                    {workout.route.distanceKm} km · +{workout.route.elevGainM}m
                  </span>
                </div>
              </>
            ) : null}
          </div>
        )}

        {/* Ordered Steps */}
        <div className="space-y-2">
          <div className="text-[12px] font-bold uppercase tracking-wider text-[#A39D93]">
            Workout Steps
          </div>
          {workout.steps.length === 0 || stateMode === 'empty' ? (
            <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 text-[12.5px] text-[#A39D93]">
              Route-only session — no structured intervals. Follow the suggested path at an easy pace.
            </div>
          ) : (
            workout.steps.map((st, idx) => (
              <div
                key={st.id}
                className="bg-[#16171B] rounded-xl border border-[#2A2B31] p-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-[#1F2025] text-[#ECE7DF] text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#F0A31A]">
                      {st.type}
                    </div>
                    <div className="text-[13px] font-bold text-[#ECE7DF] truncate">{st.title}</div>
                    <div className="text-[11px] text-[#A39D93]">{st.target}</div>
                  </div>
                </div>
                <span className="font-mono-num text-[12px] font-bold text-[#ECE7DF] shrink-0">
                  {st.duration}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Bottom Sticky Actions */}
      <div className="p-4 bg-[#16171B] border-t border-[#2A2B31] space-y-2 shrink-0">
        <button
          onClick={() => onRecordNow(workout)}
          className="w-full py-3.5 rounded-xl bg-[#F0A31A] hover:bg-[#D99114] text-[#0D0E10] font-bold text-[14px] flex items-center justify-center gap-2 shadow-sm cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          Record Now
        </button>
        <button
          onClick={() => setSentToast(true)}
          className="w-full py-2.5 rounded-xl bg-[#1F2025] hover:bg-[#2A2B31] border border-[#2A2B31] text-[#ECE7DF] font-semibold text-[12.5px] flex items-center justify-center gap-1.5"
        >
          <Watch className="w-3.5 h-3.5 text-[#A39D93]" />
          {sentToast ? 'Sent to Watch (V1.5 Preview)' : 'Send to Device'}
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#E6E8EC] text-[#A39D93] ml-1">
            V1.5
          </span>
        </button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* S10: FOCUS SHEET                                                           */
/* -------------------------------------------------------------------------- */

interface FocusSheetProps {
  focus: FocusState;
  onSave: (next: FocusState) => void;
  onClose: () => void;
  under18: boolean;
}

export const FocusSheet: React.FC<FocusSheetProps> = ({
  focus,
  onSave,
  onClose,
  under18,
}) => {
  const [category, setCategory] = useState<FocusCategory>(focus.category);
  const [details, setDetails] = useState(focus.details);
  const [targetDate, setTargetDate] = useState(focus.targetDate);

  const moderationMsg = checkFocusModeration(details);

  const handleCategoryChange = (nextCat: FocusCategory) => {
    if (nextCat !== category) {
      setCategory(nextCat);
      // PRD S10 rule: Changing category clears details and date
      setDetails('');
      setTargetDate('');
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const maxDate = new Date();
  maxDate.setFullYear(maxDate.getFullYear() + 2);
  const maxDateStr = maxDate.toISOString().split('T')[0];

  const categories: { id: FocusCategory; label: string; desc: string }[] = [
    { id: 'build_fitness', label: 'Build fitness', desc: 'Progressive aerobic & strength stimulus' },
    { id: 'train_event', label: 'Train for an event', desc: 'Target date readiness & pacing' },
    { id: 'stay_active', label: 'Stay active', desc: 'Consistent weekly movement habit' },
    { id: 'recover', label: 'Recover', desc: 'Lower intensity, mobility & easy volume' },
    { id: 'none', label: 'None (Reset focus)', desc: 'Clear active focus' },
  ];

  return (
    <div className="absolute inset-0 z-40 bg-black/45 flex items-end">
      <div className="w-full max-h-[88%] bg-[#16171B] rounded-t-3xl flex flex-col overflow-hidden shadow-2xl">
        <div className="px-4 pt-3 pb-3 border-b border-[#2A2B31] flex items-center justify-between shrink-0">
          <h2 className="text-[16px] font-bold text-[#ECE7DF]">Set Your Focus</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-[#1F2025]">
            <X className="w-5 h-5 text-[#A39D93]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#A39D93]">
              Category
            </div>
            {categories.map((c) => {
              const active = category === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => handleCategoryChange(c.id)}
                  className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-colors ${
                    active
                      ? 'border-[#F0A31A] bg-[#F0A31A]/6'
                      : 'border-[#2A2B31] hover:bg-[#1F2025]'
                  }`}
                >
                  <div>
                    <div className="text-[13.5px] font-bold text-[#ECE7DF]">{c.label}</div>
                    <div className="text-[11.5px] text-[#A39D93]">{c.desc}</div>
                  </div>
                  <div
                    className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center ${
                      active ? 'border-[#F0A31A] bg-[#F0A31A]' : 'border-[#3A3B42]'
                    }`}
                  >
                    {active && <Check className="w-3 h-3 text-[#ECE7DF]" />}
                  </div>
                </button>
              );
            })}
          </div>

          {category !== 'none' && !under18 && (
            <>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#A39D93]">
                    Optional Details
                  </label>
                  <span className="text-[11px] text-[#A39D93] tabular-nums">
                    {details.length}/300
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={300}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="e.g., Half marathon in March, aiming for sub-1:50..."
                  className="w-full p-3 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[13px] focus:outline-none focus:border-[#0D0E10] resize-none"
                />
                {moderationMsg && (
                  <div className="mt-1.5 flex items-start gap-1.5 text-[11px] text-[#F0A31A] bg-[#F0A31A]/12 p-2 rounded-lg border border-[#F0A31A]/30">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{moderationMsg}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#A39D93] mb-1">
                  Target Date (up to 2 years)
                </label>
                <input
                  type="date"
                  min={todayStr}
                  max={maxDateStr}
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[13px]"
                />
              </div>
            </>
          )}

          {under18 && (
            <div className="p-3 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[11.5px] text-[#A39D93]">
              Free-text details are disabled for athletes under 18.
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[#2A2B31] bg-[#16171B] shrink-0">
          <button
            onClick={() => onSave({ category, details, targetDate })}
            className="w-full py-3.5 rounded-xl bg-[#2A2B31] hover:bg-[#1F2025] text-[#ECE7DF] font-bold text-[14px]"
          >
            Save Focus &amp; Refresh Batch
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* CIRCULAR SCROLL SPORT CAROUSEL                                             */
/* -------------------------------------------------------------------------- */

const CircularSportCarousel: React.FC<{
  selectedSport: SportType;
  onSelectSport: (s: SportType) => void;
}> = ({ selectedSport, onSelectSport }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const scrollTimer = useRef<number | null>(null);
  const isProgrammatic = useRef(false);

  // Center selected sport when changed externally (e.g. from Sport Selector sheet)
  useEffect(() => {
    const idx = SPORTS.findIndex((s) => s.id === selectedSport.id);
    const el = itemRefs.current[idx];
    if (el && containerRef.current) {
      isProgrammatic.current = true;
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      window.setTimeout(() => {
        isProgrammatic.current = false;
      }, 320);
    }
  }, [selectedSport.id]);

  const handleScroll = () => {
    if (isProgrammatic.current || !containerRef.current) return;
    if (scrollTimer.current) window.clearTimeout(scrollTimer.current);

    scrollTimer.current = window.setTimeout(() => {
      const container = containerRef.current;
      if (!container) return;
      const centerX = container.scrollLeft + container.clientWidth / 2;

      let closestIdx = 0;
      let minDist = Infinity;
      itemRefs.current.forEach((btn, idx) => {
        if (!btn) return;
        const btnCenter = btn.offsetLeft + btn.offsetWidth / 2;
        const dist = Math.abs(btnCenter - centerX);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });

      const targetSport = SPORTS[closestIdx];
      if (targetSport && targetSport.id !== selectedSport.id) {
        onSelectSport(targetSport);
      }
    }, 90);
  };

  return (
    <div className="relative pt-0.5">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        onWheel={(e) => {
          if (containerRef.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            containerRef.current.scrollLeft += e.deltaY;
          }
        }}
        className="flex items-center gap-2.5 overflow-x-auto no-scrollbar snap-x snap-mandatory px-[38%] py-1"
      >
        {SPORTS.map((s, idx) => {
          const active = s.id === selectedSport.id;
          return (
            <button
              key={s.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              onClick={() => onSelectSport(s)}
              className="snap-center flex flex-col items-center gap-1 shrink-0 w-14 group cursor-pointer focus:outline-none"
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  active
                    ? 'bg-[#2A2B31] text-[#ECE7DF] ring-2 ring-[#F0A31A] ring-offset-2'
                    : 'bg-[#1F2025] text-[#A39D93] group-hover:bg-[#E6E8EC] group-hover:text-[#ECE7DF]'
                }`}
              >
                <SportIcon sportId={s.id} className="w-4.5 h-4.5" />
              </div>
              <span
                className={`text-[10px] leading-tight truncate w-full text-center transition-colors ${
                  active ? 'font-bold text-[#ECE7DF]' : 'font-medium text-[#A39D93]'
                }`}
              >
                {s.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
