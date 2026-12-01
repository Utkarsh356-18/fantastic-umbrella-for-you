import React, { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Search,
  Trash2,
  ChevronDown,
  ChevronUp,
  FileText,
  History,
  Camera,
  Mic,
  Share2,
  Edit3,
  Check,
  AlertTriangle,
  X,
  Download,
  Dumbbell,
  Play,
  Pause,
  Flag,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { ExerciseAnimation } from '../components/ExerciseAnimation';
import {
  ActivityExercise,
  ExerciseDefinition,
  LoggedActivity,
  ScreenStateMode,
} from '../types';
import { EXERCISE_LIBRARY, SPORTS } from '../data/mockData';
import { MuscleMapSvg } from '../components/MuscleMapSvg';
import { RouteMapSvg } from '../components/RouteMapSvg';
import { SportIcon } from '../components/SportIcon';
import {
  computeStrengthTotals,
  formatDuration,
  formatWeight,
  parseStrengthImportText,
} from '../utils/formatters';

/* -------------------------------------------------------------------------- */
/* S11: STRENGTH LOG (ADD / EDIT + LIBRARY + IMPORT)                          */
/* -------------------------------------------------------------------------- */

interface StrengthLogProps {
  activity: LoggedActivity;
  unit: 'kg' | 'lb';
  onToggleUnit: () => void;
  onSaveExercises: (exercises: ActivityExercise[]) => void;
  onBack: () => void;
  stateMode: ScreenStateMode;
}

export const StrengthLogScreen: React.FC<StrengthLogProps> = ({
  activity,
  unit,
  onToggleUnit,
  onSaveExercises,
  onBack,
  stateMode,
}) => {
  const [exercises, setExercises] = useState<ActivityExercise[]>(activity.exercises ?? []);
  const [expandedId, setExpandedId] = useState<string | null>(
    activity.exercises?.[0]?.id ?? null
  );
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [exQuery, setExQuery] = useState('');
  const [requestSubmitted, setRequestSubmitted] = useState(false);
  const [importText, setImportText] = useState(
    '3x10 bench 70\n4x8 squat 100\n3x12 cable crossover'
  );
  const [parsedDraft, setParsedDraft] = useState<ActivityExercise[] | null>(null);

  const totals = computeStrengthTotals(exercises, unit);

  const addExerciseFromLib = (def: ExerciseDefinition) => {
    const newEx: ActivityExercise = {
      id: `ae_${Date.now()}`,
      exerciseId: def.id,
      name: def.name,
      muscles: def.muscles,
      sets: [
        { id: `set_${Date.now()}_1`, reps: 10, weightKg: def.isTimed ? null : 40, rpe: 7 },
      ],
    };
    setExercises((prev) => [...prev, newEx]);
    setExpandedId(newEx.id);
    setLibraryOpen(false);
  };

  const addSet = (exId: string) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exId) return ex;
        const last = ex.sets[ex.sets.length - 1];
        return {
          ...ex,
          sets: [
            ...ex.sets,
            {
              id: `set_${Date.now()}`,
              reps: last?.reps ?? 10,
              weightKg: last?.weightKg ?? 40,
              rpe: last?.rpe ?? 7,
            },
          ],
        };
      })
    );
  };

  const updateSet = (
    exId: string,
    setId: string,
    field: 'reps' | 'weightKg',
    val: string
  ) => {
    const num = val === '' ? null : Number(val);
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) => {
            if (s.id !== setId) return s;
            if (field === 'reps') return { ...s, reps: Math.max(0, num ?? 0) };
            const kg = num === null ? null : unit === 'lb' ? num / 2.20462 : num;
            return { ...s, weightKg: kg };
          }),
        };
      })
    );
  };

  const removeExercise = (exId: string) => {
    setExercises((prev) => prev.filter((e) => e.id !== exId));
  };

  const filteredLib = EXERCISE_LIBRARY.filter((e) =>
    e.name.toLowerCase().includes(exQuery.toLowerCase())
  );

  return (
    <div className="relative flex flex-col h-full bg-[#0D0E10]">
      {/* Header */}
      <div className="px-4 py-3 bg-[#16171B] border-b border-[#2A2B31] flex items-center justify-between shrink-0">
        <button onClick={onBack} className="p-1.5 -ml-1.5 rounded-full hover:bg-[#1F2025]">
          <ArrowLeft className="w-5 h-5 text-[#ECE7DF]" />
        </button>
        <div className="text-center">
          <h1 className="text-[15px] font-bold text-[#ECE7DF]">Strength Log</h1>
          <p className="text-[11px] text-[#A39D93] tabular-nums">
            {totals.displayVolume.toLocaleString()} {unit} · {totals.totalSets} sets
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleUnit}
            className="px-2 py-1 rounded-lg bg-[#1F2025] text-[11px] font-bold text-[#ECE7DF]"
          >
            {unit.toUpperCase()}
          </button>
          <button
            onClick={() => onSaveExercises(exercises)}
            className="px-3 py-1.5 rounded-lg bg-[#F0A31A] text-[#0D0E10] text-[12px] font-bold cursor-pointer"
          >
            Save Log
          </button>
        </div>
      </div>

      {/* Action Bar: Add Exercise & Import */}
      <div className="px-4 py-2.5 bg-[#16171B] border-b border-[#2A2B31] flex gap-2 shrink-0">
        <button
          onClick={() => setLibraryOpen(true)}
          className="flex-1 py-2 rounded-xl bg-[#2A2B31] text-[#ECE7DF] text-[12.5px] font-bold flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Add Exercise
        </button>
        <button
          onClick={() => {
            setParsedDraft(null);
            setImportOpen(true);
          }}
          className="px-4 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[#ECE7DF] text-[12.5px] font-bold flex items-center gap-1.5"
        >
          <FileText className="w-4 h-4 text-[#F0A31A]" />
          Import
        </button>
      </div>

      {/* Exercise List */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3">
        {stateMode === 'empty' || exercises.length === 0 ? (
          <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-6 text-center space-y-2.5">
            <Dumbbell className="w-8 h-8 text-[#3A3B42] mx-auto" />
            <div className="text-[14px] font-bold text-[#ECE7DF]">No exercises logged yet</div>
            <p className="text-[12px] text-[#A39D93]">
              Add from the library or paste your workout notes using Import.
            </p>
          </div>
        ) : (
          exercises.map((ex) => {
            const isOpen = expandedId === ex.id;
            const isUnknown = ex.exerciseId === null;
            return (
              <div
                key={ex.id}
                className={`bg-[#16171B] rounded-2xl border overflow-hidden ${
                  isUnknown ? 'border-[#F0A31A]/35' : 'border-[#2A2B31]'
                }`}
              >
                <div
                  onClick={() => setExpandedId(isOpen ? null : ex.id)}
                  className="p-3.5 flex items-center justify-between cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[14px] font-bold text-[#ECE7DF] truncate">
                        {ex.name}
                      </span>
                      {isUnknown && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                          Needs fix
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#A39D93] tabular-nums">
                      {ex.sets.length} sets ·{' '}
                      {ex.muscles.length > 0
                        ? ex.muscles.map((m) => m.group).join(', ')
                        : 'No muscle mapping'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeExercise(ex.id);
                      }}
                      className="p-1 text-[#A39D93] hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#A39D93]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#A39D93]" />
                    )}
                  </div>
                </div>

                {isOpen && (
                  <div className="px-3.5 pb-3.5 pt-1 border-t border-[#2A2B31] space-y-2">
                    <div className="grid grid-cols-12 text-[10px] font-bold uppercase text-[#A39D93] px-1">
                      <span className="col-span-2">Set</span>
                      <span className="col-span-5">Weight ({unit})</span>
                      <span className="col-span-5">Reps</span>
                    </div>
                    {ex.sets.map((s, idx) => (
                      <div key={s.id} className="grid grid-cols-12 items-center gap-2">
                        <span className="col-span-2 text-[12px] font-bold text-[#A39D93] pl-1 tabular-nums">
                          {idx + 1}
                        </span>
                        <input
                          type="number"
                          placeholder="N/A"
                          value={
                            s.weightKg === null
                              ? ''
                              : formatWeight(s.weightKg, unit)
                          }
                          onChange={(e) => updateSet(ex.id, s.id, 'weightKg', e.target.value)}
                          className="col-span-5 px-2.5 py-1.5 rounded-lg bg-[#1F2025] border border-[#2A2B31] text-[13px] font-mono-num"
                        />
                        <input
                          type="number"
                          value={s.reps}
                          onChange={(e) => updateSet(ex.id, s.id, 'reps', e.target.value)}
                          className="col-span-5 px-2.5 py-1.5 rounded-lg bg-[#1F2025] border border-[#2A2B31] text-[13px] font-mono-num"
                        />
                      </div>
                    ))}
                    <button
                      onClick={() => addSet(ex.id)}
                      className="w-full py-1.5 rounded-lg bg-[#1F2025] hover:bg-[#2A2B31] text-[12px] font-bold text-[#ECE7DF]"
                    >
                      + Add Set
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Exercise Library Modal */}
      {libraryOpen && (
        <div className="absolute inset-0 z-30 bg-black/45 flex items-end">
          <div className="w-full h-[82%] bg-[#16171B] rounded-t-3xl flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[#2A2B31] space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-bold">Exercise Library</h2>
                <button onClick={() => setLibraryOpen(false)}>
                  <X className="w-5 h-5 text-[#A39D93]" />
                </button>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-[#A39D93] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={exQuery}
                  onChange={(e) => {
                    setExQuery(e.target.value);
                    setRequestSubmitted(false);
                  }}
                  placeholder="Search exercises..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[13px]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1.5">
              {filteredLib.length === 0 ? (
                <div className="text-center py-8 space-y-2.5">
                  <p className="text-[13px] font-semibold">No matching exercise</p>
                  {requestSubmitted ? (
                    <span className="text-[12px] font-bold text-[#8DAA91]">
                      ✓ Exercise request sent
                    </span>
                  ) : (
                    <button
                      onClick={() => setRequestSubmitted(true)}
                      className="px-4 py-2 rounded-xl bg-[#2A2B31] text-[#ECE7DF] text-[12px] font-bold"
                    >
                      Request missing exercise
                    </button>
                  )}
                </div>
              ) : (
                filteredLib.map((ex) => (
                  <button
                    key={ex.id}
                    onClick={() => addExerciseFromLib(ex)}
                    className="w-full p-3 rounded-xl hover:bg-[#1F2025] border border-transparent hover:border-[#2A2B31] text-left flex items-center justify-between"
                  >
                    <div>
                      <div className="text-[13.5px] font-bold text-[#ECE7DF]">{ex.name}</div>
                      <div className="text-[11px] text-[#A39D93]">
                        {ex.equipment} · {ex.muscles.map((m) => m.group).join(', ')}
                      </div>
                    </div>
                    <Plus className="w-4 h-4 text-[#F0A31A]" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Import Sheet (Text, Recent, Photo V1.5, Voice V1.5) */}
      {importOpen && (
        <div className="absolute inset-0 z-30 bg-black/45 flex items-end">
          <div className="w-full max-h-[85%] bg-[#16171B] rounded-t-3xl flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[#2A2B31] flex items-center justify-between">
              <h2 className="text-[15px] font-bold">Import Workout</h2>
              <button onClick={() => setImportOpen(false)}>
                <X className="w-5 h-5 text-[#A39D93]" />
              </button>
            </div>

            <div className="p-4 space-y-3 overflow-y-auto">
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setParsedDraft(null)}
                  className="p-2.5 rounded-xl bg-[#F0A31A]/10 border border-[#F0A31A]/30 text-[11.5px] font-bold text-[#F0A31A] flex flex-col items-center gap-1"
                >
                  <FileText className="w-4 h-4" />
                  Paste Text
                </button>
                <button
                  onClick={() =>
                    setParsedDraft(parseStrengthImportText('3x10 bench 65\n3x10 row 60'))
                  }
                  className="p-2.5 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[11.5px] font-bold text-[#ECE7DF] flex flex-col items-center gap-1 hover:bg-[#2A2B31]"
                >
                  <History className="w-4 h-4" />
                  Copy Recent
                </button>
                <div className="p-2.5 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[11px] font-semibold text-[#A39D93] flex flex-col items-center gap-1 opacity-70">
                  <div className="flex gap-1">
                    <Camera className="w-3.5 h-3.5" />
                    <Mic className="w-3.5 h-3.5" />
                  </div>
                  Photo/Voice (V1.5)
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#A39D93]">
                  Paste workout text (e.g. &ldquo;3x10 bench 70&rdquo;)
                </label>
                <textarea
                  rows={4}
                  value={importText}
                  onChange={(e) => {
                    setImportText(e.target.value);
                    setParsedDraft(null);
                  }}
                  className="w-full mt-1 p-3 rounded-xl bg-[#1F2025] border border-[#2A2B31] font-mono text-[12px]"
                />
              </div>

              {!parsedDraft ? (
                <button
                  onClick={() => setParsedDraft(parseStrengthImportText(importText))}
                  className="w-full py-3 rounded-xl bg-[#2A2B31] text-[#ECE7DF] text-[13px] font-bold cursor-pointer"
                >
                  Parse &amp; Preview
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase text-[#A39D93]">
                    Review Draft ({parsedDraft.length} items)
                  </div>
                  {parsedDraft.map((d) => (
                    <div
                      key={d.id}
                      className="p-2.5 rounded-xl bg-[#1F2025] border border-[#2A2B31] flex items-center justify-between text-[12px]"
                    >
                      <div>
                        <span className="font-bold text-[#ECE7DF]">{d.name}</span>
                        {d.exerciseId === null && (
                          <span className="ml-1.5 text-[10px] text-[#F0A31A] font-semibold">
                            (Unmatched → Unknown)
                          </span>
                        )}
                      </div>
                      <span className="font-mono-num text-[#A39D93]">
                        {d.sets.length}×{d.sets[0]?.reps} @{' '}
                        {d.sets[0]?.weightKg ?? 'N/A'}
                      </span>
                    </div>
                  ))}
                  <button
                    onClick={() => {
                      setExercises((prev) => [...prev, ...parsedDraft]);
                      setImportOpen(false);
                    }}
                    className="w-full py-3 rounded-xl bg-[#F0A31A] text-[#0D0E10] text-[13px] font-bold"
                  >
                    Add to Log
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* S12: ACTIVITY DETAIL (STRENGTH MUSCLE MAP + CARDIO ROUTE/SPLITS)           */
/* -------------------------------------------------------------------------- */

interface ActivityDetailProps {
  activity: LoggedActivity;
  unit: 'kg' | 'lb';
  onBack: () => void;
  onEditStrength: () => void;
  onShare: () => void;
}

export const ActivityDetailScreen: React.FC<ActivityDetailProps> = ({
  activity,
  unit,
  onBack,
  onEditStrength,
  onShare,
}) => {
  const sport = SPORTS.find((s) => s.id === activity.sportId) ?? SPORTS[0];
  const isStrength = sport.isStrength || (activity.exercises && activity.exercises.length > 0);
  const totals = computeStrengthTotals(activity.exercises ?? [], unit);

  return (
    <div className="flex flex-col h-full bg-[#0D0E10]">
      <div className="px-4 py-3 bg-[#16171B] border-b border-[#2A2B31] flex items-center justify-between shrink-0">
        <button onClick={onBack} className="p-1.5 -ml-1.5 rounded-full hover:bg-[#1F2025]">
          <ArrowLeft className="w-5 h-5 text-[#ECE7DF]" />
        </button>
        <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#ECE7DF]">
          <SportIcon sportId={sport.id} className="w-4 h-4 text-[#F0A31A]" />
          {sport.name}
        </div>
        <div className="flex items-center gap-1">
          {isStrength && (
            <button
              onClick={onEditStrength}
              className="p-2 rounded-full hover:bg-[#1F2025] text-[#ECE7DF]"
              aria-label="Edit strength log"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onShare}
            className="p-2 rounded-full hover:bg-[#1F2025] text-[#F0A31A]"
            aria-label="Share activity"
          >
            <Share2 className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {/* Header Title */}
        <div>
          <div className="flex items-center gap-2 text-[11px] text-[#A39D93]">
            <span>{activity.startedAt}</span>
            <span>·</span>
            <span>{activity.privacy}</span>
            {activity.pendingUpload && (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                Pending upload
              </span>
            )}
          </div>
          <h1 className="text-[20px] font-extrabold text-[#ECE7DF] mt-0.5">{activity.title}</h1>
          {activity.description && (
            <p className="text-[12.5px] text-[#A39D93] mt-1">{activity.description}</p>
          )}
        </div>

        {/* Summary Stats Grid */}
        <div className="grid grid-cols-3 gap-2">
          <MiniStat label="Duration" value={formatDuration(activity.elapsedS)} />
          {isStrength ? (
            <>
              <MiniStat
                label={`Volume (${unit})`}
                value={activity.hideStats ? 'Hidden' : totals.displayVolume.toLocaleString()}
              />
              <MiniStat label="Total Sets" value={`${totals.totalSets}`} />
            </>
          ) : (
            <>
              <MiniStat label="Distance" value={`${activity.distanceKm.toFixed(2)} km`} />
              <MiniStat label="Elev Gain" value={`+${activity.elevGainM} m`} />
            </>
          )}
          <MiniStat label="Avg HR" value={activity.avgHr ? `${activity.avgHr} bpm` : '--'} />
          <MiniStat label="Calories" value={`${activity.calories} kcal`} />
          <MiniStat label="Effort" value={activity.effort ? `${activity.effort}/10` : '--'} />
        </div>

        {/* Strength Muscle Map OR GPS Route */}
        {isStrength ? (
          <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-bold text-[#ECE7DF]">Muscle Map</h2>
              <span className="text-[11px] text-[#A39D93]">Weighted by sets</span>
            </div>
            <MuscleMapSvg muscleScores={totals.muscleScores} view="both" />
          </div>
        ) : activity.route ? (
          <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] overflow-hidden">
            <RouteMapSvg
              route={activity.route}
              hideStartEnd={activity.hideStartEnd}
              heightClass="h-44"
            />
          </div>
        ) : null}

        {/* Workout Log (Strength) OR Splits (Cardio) */}
        {isStrength ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-bold text-[#ECE7DF]">Workout Log</h2>
              <button
                onClick={onEditStrength}
                className="text-[12px] font-bold text-[#F0A31A]"
              >
                + Add / Edit
              </button>
            </div>
            {(activity.exercises ?? []).map((ex) => {
              const isTimed =
                ex.name.toLowerCase().includes('plank') ||
                ex.name.toLowerCase().includes('jack') ||
                ex.name.toLowerCase().includes('climber') ||
                ex.name.toLowerCase().includes('hold') ||
                ex.name.toLowerCase().includes('knees') ||
                ex.name.toLowerCase().includes('pose') ||
                ex.name.toLowerCase().includes('stretch') ||
                ex.name.toLowerCase().includes('flow');

              return (
                <div
                  key={ex.id}
                  className="bg-[#16171B] rounded-xl border border-[#2A2B31] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[13.5px] font-bold text-[#ECE7DF] truncate">
                      {ex.name}
                    </div>
                    <span className="text-[11px] font-semibold text-[#A39D93] shrink-0">
                      {ex.sets.length} sets
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ex.sets.map((s, idx) => (
                      <span
                        key={s.id}
                        className="px-2.5 py-1 rounded-lg bg-[#1F2025] border border-[#EEF1F5] text-[11.5px] font-mono-num text-[#ECE7DF]"
                      >
                        {s.weightKg !== null
                          ? `#${idx + 1}: ${s.reps} × ${formatWeight(s.weightKg, unit)} ${unit}`
                          : isTimed
                          ? `#${idx + 1}: ${s.reps}s`
                          : `#${idx + 1}: ${s.reps} reps`}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : activity.splits && activity.splits.length > 0 ? (
          <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3.5 space-y-2">
            <h2 className="text-[13px] font-bold text-[#ECE7DF]">Splits</h2>
            <div className="space-y-1.5">
              {activity.splits.map((sp) => (
                <div
                  key={sp.km}
                  className="flex items-center justify-between text-[12px] py-1 border-b border-[#2A2B31] last:border-0"
                >
                  <span className="font-semibold text-[#A39D93]">Km {sp.km}</span>
                  <span className="font-mono-num font-bold text-[#ECE7DF]">{sp.pace} /km</span>
                  <span className="font-mono-num text-[#A39D93]">{sp.elev}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <button
          onClick={onShare}
          className="w-full py-3.5 rounded-xl bg-[#2A2B31] text-[#ECE7DF] font-bold text-[14px] flex items-center justify-center gap-2"
        >
          <Share2 className="w-4 h-4" />
          Create Shareable Card
        </button>
      </div>
    </div>
  );
};

const MiniStat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="bg-[#16171B] rounded-xl border border-[#2A2B31] p-2.5">
    <div className="text-[10px] font-bold uppercase tracking-wider text-[#A39D93]">{label}</div>
    <div className="font-mono-num text-[14px] font-bold text-[#ECE7DF] mt-0.5 truncate">
      {value}
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* S13: SHAREABLES COMPOSER (5 TEMPLATES + PRIVACY RESPECT)                   */
/* -------------------------------------------------------------------------- */

interface ShareablesProps {
  activity: LoggedActivity;
  unit: 'kg' | 'lb';
  onBack: () => void;
}

type ShareTemplateKey =
  | 'stats_map'
  | 'front_back'
  | 'transparent_front'
  | 'transparent_back'
  | 'compact_volume';

const TEMPLATES: { key: ShareTemplateKey; label: string; tier: 'MVP' | 'V1' }[] = [
  { key: 'stats_map', label: 'Stats + Map', tier: 'MVP' },
  { key: 'front_back', label: 'Front + Back', tier: 'V1' },
  { key: 'transparent_front', label: 'Transp. Front', tier: 'V1' },
  { key: 'transparent_back', label: 'Transp. Back', tier: 'V1' },
  { key: 'compact_volume', label: 'Compact', tier: 'V1' },
];

export const ShareablesScreen: React.FC<ShareablesProps> = ({ activity, unit, onBack }) => {
  const [template, setTemplate] = useState<ShareTemplateKey>('stats_map');
  const [sharedToast, setSharedToast] = useState(false);

  const isStrength = (activity.exercises?.length ?? 0) > 0;
  const totals = computeStrengthTotals(activity.exercises ?? [], unit);
  const isTransparent = template === 'transparent_front' || template === 'transparent_back';

  return (
    <div className="flex flex-col h-full bg-[#0D0E10] text-[#ECE7DF]">
      <div className="px-4 py-3 border-b border-[#2A2B31] flex items-center justify-between shrink-0">
        <button onClick={onBack} className="p-1.5 -ml-1.5 rounded-full hover:bg-[#1F2025]">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[15px] font-bold">Shareable Card</h1>
        <span className="text-[11px] font-semibold text-[#A39D93]">5 templates</span>
      </div>

      {/* Card Preview */}
      <div className="flex-1 p-5 flex items-center justify-center overflow-y-auto">
        <div
          className={`w-full rounded-3xl p-5 border transition-all ${
            isTransparent
              ? 'bg-[radial-gradient(#2A2B31_1px,transparent_1px)] [background-size:12px_12px] bg-[#16171B] border-[#2A2B31]'
              : 'bg-gradient-to-br from-[#1F2025] to-[#0D0E10] border-[#2A2B31] shadow-2xl'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-extrabold tracking-widest uppercase text-[#F0A31A]">
              KINETA
            </span>
            <span className="text-[10.5px] text-[#A39D93]">{activity.startedAt}</span>
          </div>

          <div className="text-[17px] font-extrabold leading-tight mb-3">{activity.title}</div>

          {/* Visual Centerpiece */}
          {template !== 'compact_volume' && (
            <div className="my-3">
              {isStrength ? (
                <MuscleMapSvg
                  muscleScores={totals.muscleScores}
                  view={
                    template === 'transparent_front'
                      ? 'front'
                      : template === 'transparent_back'
                      ? 'back'
                      : 'both'
                  }
                  transparent
                />
              ) : (
                <div className="rounded-2xl overflow-hidden border border-[#2A2B31]">
                  <RouteMapSvg
                    route={activity.route}
                    hideStartEnd={activity.hideStartEnd}
                    heightClass="h-36"
                    dark
                  />
                </div>
              )}
            </div>
          )}

          {/* Stats Footer (respects hideStats!) */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#2A2B31] text-center">
            <div>
              <div className="text-[9.5px] uppercase text-[#A39D93] font-bold">Time</div>
              <div className="font-mono-num text-[14px] font-bold">
                {formatDuration(activity.elapsedS)}
              </div>
            </div>
            <div>
              <div className="text-[9.5px] uppercase text-[#A39D93] font-bold">
                {isStrength ? `Volume (${unit})` : 'Distance'}
              </div>
              <div className="font-mono-num text-[14px] font-bold">
                {activity.hideStats
                  ? 'Hidden'
                  : isStrength
                  ? totals.displayVolume.toLocaleString()
                  : `${activity.distanceKm.toFixed(1)} km`}
              </div>
            </div>
            <div>
              <div className="text-[9.5px] uppercase text-[#A39D93] font-bold">
                {isStrength ? 'Sets' : 'Elev'}
              </div>
              <div className="font-mono-num text-[14px] font-bold">
                {activity.hideStats
                  ? 'Hidden'
                  : isStrength
                  ? totals.totalSets
                  : `+${activity.elevGainM}m`}
              </div>
            </div>
          </div>

          {(activity.hideStartEnd || activity.hideStats) && (
            <div className="mt-2.5 text-[10px] text-amber-300/90 text-center">
              Privacy hides applied from activity settings
            </div>
          )}
        </div>
      </div>

      {/* Template Picker + Export */}
      <div className="p-4 bg-[#16171B] border-t border-[#2A2B31] space-y-3 shrink-0">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {TEMPLATES.map((t) => {
            const active = template === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTemplate(t.key)}
                className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold shrink-0 border ${
                  active
                    ? 'bg-[#F0A31A] border-[#F0A31A] text-[#0D0E10]'
                    : 'bg-[#1F2025]/60 border-[#2A2B31] text-[#A39D93]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setSharedToast(true)}
          className="w-full py-3.5 rounded-xl bg-[#ECE7DF] text-[#0D0E10] font-extrabold text-[14px] flex items-center justify-center gap-2"
        >
          {sharedToast ? (
            <>
              <Check className="w-4 h-4 text-[#8DAA91]" />
              Exported &amp; Shared to Feed
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              Export Image / Share to Feed
            </>
          )}
        </button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* WORKOUT PLAYER SCREEN (ACTIVE EXERCISE FLOW + TOP-RIGHT EDIT BUTTON)       */
/* -------------------------------------------------------------------------- */

interface WorkoutPlayerProps {
  activity: LoggedActivity;
  initialProgress?: { exIdx: number; setIdx: number; totalElapsedS: number };
  onBack: (progress: { exIdx: number; setIdx: number; totalElapsedS: number; pct: number }) => void;
  onEdit: () => void;
  onFinish: (elapsedS: number) => void;
  onDiscard: () => void;
}

export const WorkoutPlayerScreen: React.FC<WorkoutPlayerProps> = ({
  activity,
  initialProgress,
  onBack,
  onEdit,
  onFinish,
  onDiscard,
}) => {
  const exercises = activity.exercises ?? [];
  const [exIdx, setExIdx] = useState(initialProgress?.exIdx ?? 0);
  const [setIdx, setSetIdx] = useState(initialProgress?.setIdx ?? 0);
  const [totalElapsedS, setTotalElapsedS] = useState(initialProgress?.totalElapsedS ?? 0);
  const [phase, setPhase] = useState<'ready' | 'work' | 'rest'>('ready');
  const [countdownS, setCountdownS] = useState(20); // 20s Get Ready reverse countdown
  const [readyStarted, setReadyStarted] = useState(false); // Triggered on first Play tap, never pauses
  const [running, setRunning] = useState(false); // Controls Total time start/pause only
  const [finishPromptOpen, setFinishPromptOpen] = useState(false);
  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimerRef = React.useRef<number | null>(null);
  const [stageSplash, setStageSplash] = useState<'GET READY' | 'REST' | null>(null);
  const splashTimerRef = React.useRef<number | null>(null);

  const showSplashFor2s = React.useCallback((label: 'GET READY' | 'REST') => {
    if (splashTimerRef.current) window.clearTimeout(splashTimerRef.current);
    setStageSplash(label);
    splashTimerRef.current = window.setTimeout(() => {
      setStageSplash(null);
    }, 2000);
  }, []);

  React.useEffect(() => {
    return () => {
      if (splashTimerRef.current) window.clearTimeout(splashTimerRef.current);
    };
  }, []);

  const currentEx = exercises[exIdx];
  const nextEx = exercises[exIdx + 1];
  const totalSets = currentEx?.sets.length ?? 0;
  const currentSet = currentEx?.sets[setIdx];

  const startWorkPhase = React.useCallback(() => {
    setPhase('work');
    setRunning(true);
  }, []);

  const advanceAfterRest = React.useCallback(() => {
    if (setIdx + 1 < totalSets) {
      setSetIdx((s) => s + 1);
    } else if (exIdx + 1 < exercises.length) {
      setExIdx((e) => e + 1);
      setSetIdx(0);
    }
    setPhase('work');
    setCountdownS(30);
  }, [exIdx, exercises.length, setIdx, totalSets]);

  const triggerRestOrFinish = React.useCallback(() => {
    const isLastSet = setIdx + 1 >= totalSets;
    const isLastEx = exIdx + 1 >= exercises.length;
    if (isLastSet && isLastEx) {
      onFinish(totalElapsedS);
      return;
    }
    setPhase('rest');
    setCountdownS(20);
    showSplashFor2s('REST');
  }, [exIdx, exercises.length, onFinish, setIdx, showSplashFor2s, totalElapsedS, totalSets]);

  // Total workout timer — controlled ONLY by Play/Pause (`running`)
  React.useEffect(() => {
    if (!running || !currentEx) return;
    const id = window.setInterval(() => {
      setTotalElapsedS((t) => t + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, currentEx]);

  // Get Ready (20s) — starts on first Play tap, then runs without pausing
  React.useEffect(() => {
    if (phase !== 'ready' || !readyStarted || !currentEx) return;
    const id = window.setInterval(() => {
      setCountdownS((c) => {
        if (c <= 1) {
          startWorkPhase();
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, readyStarted, currentEx, startWorkPhase]);

  // Rest countdown — runs independently when in 'rest' phase (unaffected by Play/Pause)
  React.useEffect(() => {
    if (phase !== 'rest' || !currentEx) return;
    const id = window.setInterval(() => {
      setCountdownS((c) => {
        if (c <= 1) {
          advanceAfterRest();
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, currentEx, advanceAfterRest]);

  const handleCompleteOrSkip = () => {
    if (!currentEx) return;
    if (phase === 'ready') {
      startWorkPhase();
    } else if (phase === 'work') {
      triggerRestOrFinish();
    } else {
      advanceAfterRest();
    }
  };

  const handlePrev = () => {
    setPhase('work');
    setCountdownS(30);
    if (setIdx > 0) {
      setSetIdx(setIdx - 1);
    } else if (exIdx > 0) {
      setExIdx(exIdx - 1);
      setSetIdx(0);
    }
  };

  const handleBackWithProgress = () => {
    const totalAllSets = exercises.reduce((sum, e) => sum + e.sets.length, 0);
    const doneBefore = exercises
      .slice(0, exIdx)
      .reduce((sum, e) => sum + e.sets.length, 0);
    const completedSets = doneBefore + setIdx;
    const hasStarted = totalElapsedS > 0 || completedSets > 0;
    const pct =
      !hasStarted || totalAllSets === 0
        ? 0
        : Math.min(99, Math.max(5, Math.round((completedSets / totalAllSets) * 100)));
    onBack({ exIdx, setIdx, totalElapsedS, pct });
  };

  return (
    <div className="flex flex-col h-full bg-[#0D0E10] text-[#ECE7DF]">
      {/* Balanced Symmetric Top Header */}
      <div className="px-4 pt-3.5 pb-2.5 space-y-2 shrink-0">
        {/* Row 1: Back | Centered Title | Edit */}
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
          <button
            onClick={handleBackWithProgress}
            className="w-8 h-8 rounded-full hover:bg-[#1F2025] flex items-center justify-center cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="text-[13px] font-bold text-[#ECE7DF] text-center truncate px-1">
            {activity.title}
          </div>

          <button
            onClick={onEdit}
            className="px-2.5 py-1 rounded-lg bg-[#1F2025] hover:bg-[#16171B]/20 border border-[#2A2B31] text-[11.5px] font-bold flex items-center gap-1 cursor-pointer"
            aria-label="Edit exercises"
          >
            <Edit3 className="w-3 h-3" />
            Edit
          </button>
        </div>

        {/* Row 2: Total Workout Time */}
        <div className="flex items-center justify-center text-[11.5px] font-mono-num text-[#ECE7DF]/65">
          <span>Total {formatDuration(totalElapsedS)}</span>
        </div>
      </div>

      {/* Focused Center Stage */}
      <div className="flex-1 flex flex-col justify-between px-4 py-3 overflow-y-auto no-scrollbar gap-3">
        {currentEx ? (
          <>
            {/* Hero Stage: 2-sec "GET READY" / "REST" Splash, then Exercise Animation */}
            {stageSplash ? (
              <div className="w-full h-48 shrink-0 rounded-2xl bg-[#16171B] border border-[#2A2B31] flex flex-col items-center justify-center gap-1.5 select-none">
                <span
                  className={`text-[30px] font-extrabold tracking-widest uppercase ${
                    stageSplash === 'REST' ? 'text-[#8DAA91]' : 'text-amber-400'
                  }`}
                >
                  {stageSplash}
                </span>
                <span className="text-[12px] font-semibold text-[#A39D93]">
                  {stageSplash === 'REST'
                    ? `Next: ${
                        setIdx + 1 < totalSets
                          ? `${currentEx.name} (Set ${setIdx + 2})`
                          : nextEx?.name ?? 'Finish'
                      }`
                    : currentEx.name}
                </span>
              </div>
            ) : (
              <ExerciseAnimation
                exerciseName={
                  phase === 'rest' && setIdx + 1 >= totalSets && nextEx
                    ? nextEx.name
                    : currentEx.name
                }
                size="lg"
                paused={phase === 'work' && !running}
                dark
              />
            )}

            {/* Centered Exercise Info + Get Ready / Rest Countdown Timer */}
            <div className="text-center space-y-1 my-auto">
              <div
                className={`text-[11px] font-bold uppercase tracking-widest ${
                  phase === 'rest'
                    ? 'text-[#8DAA91]'
                    : phase === 'ready'
                    ? 'text-amber-400'
                    : 'text-[#F0A31A]'
                }`}
              >
                {phase === 'ready'
                  ? `Get Ready · Exercise ${exIdx + 1} of ${exercises.length}`
                  : phase === 'rest'
                  ? 'Rest Break · Breathe'
                  : `Exercise ${exIdx + 1} of ${exercises.length} · Set ${setIdx + 1} of ${totalSets}`}
              </div>

              <h2 className="text-[22px] font-extrabold leading-tight text-[#ECE7DF]">
                {phase === 'rest' ? 'Recover for Next Set' : currentEx.name}
              </h2>

              <p className="text-[13px] font-mono-num text-[#ECE7DF]/65">
                {phase === 'rest'
                  ? `Up next: ${
                      setIdx + 1 < totalSets
                        ? `${currentEx.name} (Set ${setIdx + 2})`
                        : nextEx?.name ?? 'Finish'
                    }`
                  : `Set ${setIdx + 1} of ${totalSets} · ${currentSet?.reps ?? 10} reps${
                      currentSet?.weightKg ? ` · ${currentSet.weightKg} kg` : ' · Bodyweight'
                    }`}
              </p>

              {(phase === 'rest' || phase === 'ready') && (
                <div className="pt-3 flex items-center justify-center gap-4">
                  <button
                    onClick={() => setCountdownS((c) => c + 25)}
                    className="px-3.5 py-2 rounded-full bg-[#1F2025] hover:bg-[#1F2025] border border-[#2A2B31] text-[12px] font-bold text-[#ECE7DF] cursor-pointer"
                  >
                    +25s
                  </button>

                  <div
                    className={`font-mono-num text-[36px] font-bold tracking-tight leading-none min-w-24 ${
                      phase === 'ready' ? 'text-amber-400' : 'text-[#8DAA91]'
                    }`}
                  >
                    {formatDuration(countdownS)}
                  </div>

                  <button
                    onClick={phase === 'ready' ? startWorkPhase : advanceAfterRest}
                    className={`px-4 py-2 rounded-full text-[12px] font-bold text-[#ECE7DF] cursor-pointer ${
                      phase === 'ready'
                        ? 'bg-[#F0A31A] hover:bg-[#D99114]'
                        : 'bg-[#8DAA91] hover:bg-[#8DAA91]'
                    }`}
                  >
                    Skip
                  </button>
                </div>
              )}
            </div>

            {/* Clean 3-Button Transport Controls */}
            <div className="flex items-center justify-center gap-5 pb-1 shrink-0">
              <button
                onClick={handlePrev}
                disabled={exIdx === 0 && setIdx === 0 && phase === 'work'}
                className="w-12 h-12 rounded-full bg-[#1F2025] hover:bg-[#1F2025] disabled:opacity-30 flex items-center justify-center cursor-pointer"
                aria-label="Previous"
              >
                <SkipBack className="w-5 h-5" />
              </button>

              <button
                onClick={() => {
                  if (!readyStarted) {
                    setReadyStarted(true);
                    if (phase === 'ready') showSplashFor2s('GET READY');
                  }
                  setRunning(!running);
                }}
                className="w-16 h-16 rounded-full bg-[#F0A31A] hover:bg-[#D99114] text-[#0D0E10] flex items-center justify-center shadow-lg shadow-[#F0A31A]/25 cursor-pointer"
                aria-label={running ? 'Pause' : 'Start'}
              >
                {running ? (
                  <Pause className="w-6 h-6 fill-current" />
                ) : (
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                )}
              </button>

              <button
                onClick={handleCompleteOrSkip}
                className="w-12 h-12 rounded-full bg-[#8DAA91] hover:bg-[#8DAA91] text-[#0D0E10] flex items-center justify-center cursor-pointer"
                aria-label={phase === 'rest' ? 'Skip rest' : 'Complete set'}
                title={phase === 'rest' ? 'Skip Rest' : 'Complete Set → Rest'}
              >
                {phase === 'rest' ? (
                  <SkipForward className="w-5 h-5" />
                ) : (
                  <Check className="w-5 h-5" />
                )}
              </button>
            </div>
          </>
        ) : (
          <div className="my-auto text-center space-y-3">
            <p className="text-[14px] font-bold">No exercises in this session</p>
            <button
              onClick={onEdit}
              className="px-4 py-2 rounded-xl bg-[#F0A31A] text-[#0D0E10] text-[13px] font-bold cursor-pointer"
            >
              Add Exercises
            </button>
          </div>
        )}
      </div>

      {/* Compact Single-Row Footer */}
      <div className="px-4 py-2.5 border-t border-[#2A2B31] bg-[#16171B] flex items-center justify-between gap-3 shrink-0">
        {nextEx ? (
          <button
            onClick={() => {
              setExIdx(exIdx + 1);
              setSetIdx(0);
              setPhase('ready');
              setCountdownS(20);
              setReadyStarted(true);
            }}
            className="text-[11.5px] text-[#ECE7DF]/65 hover:text-[#ECE7DF] truncate min-w-0 text-left cursor-pointer"
            title="Jump to next exercise"
          >
            Next: <strong className="text-[#ECE7DF]">{nextEx.name}</strong> →
          </button>
        ) : (
          <span className="text-[11.5px] text-[#8DAA91] font-semibold">Final exercise</span>
        )}
        <button
          onPointerDown={() => {
            setHoldProgress(10);
            const start = Date.now();
            holdTimerRef.current = window.setInterval(() => {
              const pct = Math.min(100, ((Date.now() - start) / 700) * 100);
              setHoldProgress(pct);
              if (pct >= 100) {
                if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
                setHoldProgress(0);
                setFinishPromptOpen(true);
              }
            }, 30);
          }}
          onPointerUp={() => {
            if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
            if (holdProgress > 0 && holdProgress < 100) {
              setFinishPromptOpen(true); // Short tap also opens Finish sheet cleanly
            }
            setHoldProgress(0);
          }}
          onPointerLeave={() => {
            if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
            setHoldProgress(0);
          }}
          className="relative px-3.5 py-1.5 rounded-full bg-[#ECE7DF] hover:bg-[#16171B]/90 text-[#0D0E10] font-extrabold text-[12px] flex items-center gap-1.5 shrink-0 cursor-pointer overflow-hidden"
          title="Tap or press & hold to finish"
        >
          {holdProgress > 0 && (
            <span
              className="absolute inset-y-0 left-0 bg-[#F0A31A]/25 transition-none"
              style={{ width: `${holdProgress}%` }}
            />
          )}
          <Flag className="w-3.5 h-3.5 relative z-10" />
          <span className="relative z-10">Finish</span>
        </button>
      </div>

      {/* Finish Sheet (§6.1 Spec: Review & save / Resume / Discard + <60s check) */}
      {finishPromptOpen && (
        <div className="absolute inset-0 z-40 bg-black/70 flex items-end">
          <div className="w-full bg-[#16171B] border-t border-[#2A2B31] rounded-t-3xl p-5 space-y-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8DAA91]">
                Stored Locally · Ready
              </div>
              <h3 className="text-[18px] font-extrabold text-[#ECE7DF] mt-0.5">
                Nice work. {exIdx + (setIdx > 0 ? 1 : 0)} of {exercises.length} exercises in{' '}
                {formatDuration(totalElapsedS)}
              </h3>
              {totalElapsedS < 60 && (
                <p className="text-[12px] text-amber-300 mt-1.5">
                  This one is very short ({totalElapsedS}s). Save it or discard?
                </p>
              )}
            </div>

            {!discardConfirmOpen ? (
              <div className="space-y-2.5">
                <button
                  onClick={() => {
                    setFinishPromptOpen(false);
                    onFinish(totalElapsedS);
                  }}
                  className="w-full py-3.5 rounded-full bg-[#F0A31A] hover:bg-[#D99114] text-[#0D0E10] text-[14px] font-extrabold cursor-pointer"
                >
                  Review and save
                </button>
                <button
                  onClick={() => setFinishPromptOpen(false)}
                  className="w-full py-3 rounded-full bg-[#1F2025] hover:bg-[#1F2025] text-[#ECE7DF] text-[13.5px] font-bold cursor-pointer"
                >
                  Resume
                </button>
                <button
                  onClick={() => setDiscardConfirmOpen(true)}
                  className="w-full py-2 text-center text-[12.5px] font-semibold text-[#ECE7DF]/55 hover:text-red-400 cursor-pointer"
                >
                  Discard
                </button>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                <p className="text-[12.5px] text-[#A39D93]">
                  Delete this activity? It will be kept for 7 days in Recently discarded.
                </p>
                <div className="flex gap-2.5">
                  <button
                    onClick={() => setDiscardConfirmOpen(false)}
                    className="flex-1 py-3 rounded-full bg-[#1F2025] text-[#ECE7DF] text-[13px] font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      setDiscardConfirmOpen(false);
                      setFinishPromptOpen(false);
                      onDiscard();
                    }}
                    className="flex-1 py-3 rounded-full bg-red-500 text-[#ECE7DF] text-[13px] font-bold cursor-pointer"
                  >
                    Confirm Discard
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
