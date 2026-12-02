import React, { useState } from 'react';

let nextLibId = 1;
import {
  ArrowLeft,
  Camera,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  FileText,
  History,
  Mic,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  ActivityExercise,
  ExerciseDefinition,
  LoggedActivity,
  ScreenStateMode,
} from '../../types';
import { EXERCISE_LIBRARY } from '../../data/mockData';
import {
  computeStrengthTotals,
  formatWeight,
  parseStrengthImportText,
} from '../../utils/formatters';
import {
  BottomSheet,
  Button,
  Card,
  EmptyState,
  ModalDialog,
  Pill,
} from '../../components/ui';

export interface StrengthLogProps {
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
  const [dirty, setDirty] = useState(false);
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);

  const [libraryOpen, setLibraryOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [exQuery, setExQuery] = useState('');
  const [requestSubmitted, setRequestSubmitted] = useState(false);
  const [importText, setImportText] = useState(
    '3x10 bench 70\n4x8 squat 100\n3x12 cable crossover'
  );
  const [parsedDraft, setParsedDraft] = useState<ActivityExercise[] | null>(null);

  const [prevActivityId, setPrevActivityId] = useState(activity.id);

  // Key local state by activity.id so switching activities resets draft cleanly
  if (prevActivityId !== activity.id) {
    setPrevActivityId(activity.id);
    setExercises(activity.exercises ?? []);
    setExpandedId(activity.exercises?.[0]?.id ?? null);
    setDirty(false);
    setDiscardDialogOpen(false);
  }

  const totals = computeStrengthTotals(exercises, unit);

  const handleBackPress = () => {
    if (dirty) {
      setDiscardDialogOpen(true);
    } else {
      onBack();
    }
  };

  const addExerciseFromLib = (def: ExerciseDefinition) => {
    const uid = nextLibId++;
    const newEx: ActivityExercise = {
      id: `ae_${uid}`,
      exerciseId: def.id,
      name: def.name,
      muscles: def.muscles,
      sets: [
        { id: `set_${uid}_1`, reps: 10, weightKg: def.isTimed ? null : 40, rpe: 7 },
      ],
    };
    setExercises((prev) => [...prev, newEx]);
    setExpandedId(newEx.id);
    setDirty(true);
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
    setDirty(true);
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
    setDirty(true);
  };

  const removeExercise = (exId: string) => {
    setExercises((prev) => prev.filter((e) => e.id !== exId));
    setDirty(true);
  };

  const filteredLib = EXERCISE_LIBRARY.filter((e) =>
    e.name.toLowerCase().includes(exQuery.toLowerCase())
  );

  return (
    <div className="relative flex flex-col h-full bg-canvas text-ink">
      {/* Header */}
      <div className="px-4 py-2 bg-surface border-b border-border flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={handleBackPress}
          aria-label="Back"
          className="w-11 h-11 -ml-2 rounded-full hover:bg-elevated flex items-center justify-center cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 text-ink" />
        </button>
        <div className="text-center">
          <h1 className="text-section font-bold text-ink">Strength Log</h1>
          <p className="text-micro text-muted tabular-nums">
            {totals.displayVolume.toLocaleString()} {unit} · {totals.totalSets} sets
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleUnit}
            aria-label={`Switch weight unit, currently ${unit}`}
            className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-elevated hover:bg-active border border-border text-micro font-bold text-ink cursor-pointer"
          >
            {unit.toUpperCase()}
          </button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setDirty(false);
              onSaveExercises(exercises);
            }}
          >
            Save Log
          </Button>
        </div>
      </div>

      {/* Action Bar: Add Exercise & Import */}
      <div className="px-4 py-2.5 bg-surface border-b border-border flex gap-2 shrink-0">
        <Button
          variant="secondary"
          fullWidth
          onClick={() => setLibraryOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
          className="flex-1 bg-active border-border"
        >
          Add Exercise
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setParsedDraft(null);
            setImportOpen(true);
          }}
          leftIcon={<FileText className="w-4 h-4 text-accent" />}
        >
          Import
        </Button>
      </div>

      {/* Exercise List */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3">
        {stateMode === 'empty' || exercises.length === 0 ? (
          <EmptyState
            icon={<Dumbbell className="w-6 h-6 text-muted" />}
            title="No exercises logged yet"
            description="Add from the library or paste your workout notes using Import."
          />
        ) : (
          exercises.map((ex) => {
            const isOpen = expandedId === ex.id;
            const isUnknown = ex.exerciseId === null;
            return (
              <Card
                key={ex.id}
                variant="surface"
                padding="none"
                className={`overflow-hidden ${isUnknown ? 'border-accent/40' : ''}`}
              >
                <div className="flex items-center justify-between pr-1">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : ex.id)}
                    aria-expanded={isOpen}
                    className="flex-1 min-h-[44px] p-3.5 flex items-center justify-between text-left cursor-pointer"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-card font-bold text-ink truncate">
                          {ex.name}
                        </span>
                        {isUnknown && <Pill tone="accent">Needs fix</Pill>}
                      </div>
                      <div className="text-micro text-muted tabular-nums mt-0.5">
                        {ex.sets.length} sets ·{' '}
                        {ex.muscles.length > 0
                          ? ex.muscles.map((m) => m.group).join(', ')
                          : 'No muscle mapping'}
                      </div>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-muted shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-muted shrink-0" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => removeExercise(ex.id)}
                    aria-label={`Remove ${ex.name}`}
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-muted hover:text-danger-text hover:bg-elevated shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {isOpen && (
                  <div className="px-3.5 pb-3.5 pt-2 border-t border-border space-y-2">
                    <div className="grid grid-cols-12 text-micro font-bold uppercase text-muted px-1">
                      <span className="col-span-2">Set</span>
                      <span className="col-span-5">Weight ({unit})</span>
                      <span className="col-span-5">Reps</span>
                    </div>
                    {ex.sets.map((s, idx) => (
                      <div key={s.id} className="grid grid-cols-12 items-center gap-2">
                        <span className="col-span-2 text-body-sm font-bold text-muted pl-1 tabular-nums">
                          {idx + 1}
                        </span>
                        <input
                          type="number"
                          placeholder="N/A"
                          aria-label={`${ex.name} set ${idx + 1} weight in ${unit}`}
                          value={
                            s.weightKg === null ? '' : formatWeight(s.weightKg, unit)
                          }
                          onChange={(e) => updateSet(ex.id, s.id, 'weightKg', e.target.value)}
                          className="col-span-5 min-h-[44px] px-2.5 py-1.5 rounded-xl bg-elevated border border-border text-body font-mono-num text-ink"
                        />
                        <input
                          type="number"
                          aria-label={`${ex.name} set ${idx + 1} reps`}
                          value={s.reps}
                          onChange={(e) => updateSet(ex.id, s.id, 'reps', e.target.value)}
                          className="col-span-5 min-h-[44px] px-2.5 py-1.5 rounded-xl bg-elevated border border-border text-body font-mono-num text-ink"
                        />
                      </div>
                    ))}
                    <Button
                      variant="secondary"
                      size="sm"
                      fullWidth
                      onClick={() => addSet(ex.id)}
                    >
                      + Add Set
                    </Button>
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>

      {/* Unsaved Edits Confirmation */}
      <ModalDialog
        open={discardDialogOpen}
        onClose={() => setDiscardDialogOpen(false)}
        title="Discard unsaved changes?"
        footer={
          <div className="flex gap-2.5">
            <Button
              variant="secondary"
              fullWidth
              onClick={() => setDiscardDialogOpen(false)}
            >
              Keep editing
            </Button>
            <Button
              variant="danger"
              fullWidth
              onClick={() => {
                setDiscardDialogOpen(false);
                onBack();
              }}
            >
              Discard
            </Button>
          </div>
        }
      >
        <p className="text-body text-muted">
          You have unsaved edits in your strength log. Leaving now will discard them.
        </p>
      </ModalDialog>

      {/* Exercise Library BottomSheet */}
      <BottomSheet
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        title="Exercise Library"
      >
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={exQuery}
              onChange={(e) => {
                setExQuery(e.target.value);
                setRequestSubmitted(false);
              }}
              placeholder="Search exercises..."
              aria-label="Search exercises"
              className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
            />
          </div>

          <div className="space-y-1.5">
            {filteredLib.length === 0 ? (
              <div className="text-center py-8 space-y-2.5">
                <p className="text-body font-semibold text-ink">No matching exercise</p>
                {requestSubmitted ? (
                  <span className="text-body-sm font-bold text-success">
                    ✓ Exercise request noted (Preview)
                  </span>
                ) : (
                  <Button variant="secondary" onClick={() => setRequestSubmitted(true)}>
                    Request missing exercise
                  </Button>
                )}
              </div>
            ) : (
              filteredLib.map((ex) => (
                <button
                  type="button"
                  key={ex.id}
                  onClick={() => addExerciseFromLib(ex)}
                  className="w-full min-h-[44px] p-3 rounded-xl hover:bg-elevated border border-transparent hover:border-border text-left flex items-center justify-between cursor-pointer"
                >
                  <div>
                    <div className="text-card font-bold text-ink">{ex.name}</div>
                    <div className="text-micro text-muted">
                      {ex.equipment} · {ex.muscles.map((m) => m.group).join(', ')}
                    </div>
                  </div>
                  <Plus className="w-4 h-4 text-accent" />
                </button>
              ))
            )}
          </div>
        </div>
      </BottomSheet>

      {/* Import Sheet */}
      <BottomSheet
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Workout"
      >
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setParsedDraft(null)}
              className="min-h-[56px] p-2.5 rounded-xl bg-accent/15 border border-accent/35 text-micro font-bold text-accent flex flex-col items-center justify-center gap-1 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              Paste Text
            </button>
            <button
              type="button"
              onClick={() =>
                setParsedDraft(parseStrengthImportText('3x10 bench 65\n3x10 row 60'))
              }
              className="min-h-[56px] p-2.5 rounded-xl bg-elevated border border-border text-micro font-bold text-ink flex flex-col items-center justify-center gap-1 hover:bg-active cursor-pointer"
            >
              <History className="w-4 h-4" />
              Copy Recent
            </button>
            <div className="min-h-[56px] p-2.5 rounded-xl bg-elevated border border-border text-micro font-semibold text-muted flex flex-col items-center justify-center gap-1 opacity-70">
              <div className="flex gap-1">
                <Camera className="w-3.5 h-3.5" />
                <Mic className="w-3.5 h-3.5" />
              </div>
              Coming soon
            </div>
          </div>

          <div>
            <label
              htmlFor="import-workout-text"
              className="block text-micro font-bold uppercase tracking-wider text-muted"
            >
              Paste workout text (e.g. &ldquo;3x10 bench 70&rdquo;)
            </label>
            <textarea
              id="import-workout-text"
              rows={4}
              value={importText}
              onChange={(e) => {
                setImportText(e.target.value);
                setParsedDraft(null);
              }}
              className="w-full mt-1 p-3 rounded-xl bg-elevated border border-border font-mono text-body-sm text-ink"
            />
          </div>

          {!parsedDraft ? (
            <Button
              variant="secondary"
              fullWidth
              onClick={() => setParsedDraft(parseStrengthImportText(importText))}
            >
              Parse &amp; Preview
            </Button>
          ) : (
            <div className="space-y-2">
              <div className="text-micro font-bold uppercase text-muted">
                Review Draft ({parsedDraft.length} items)
              </div>
              {parsedDraft.map((d) => (
                <div
                  key={d.id}
                  className="p-2.5 rounded-xl bg-elevated border border-border flex items-center justify-between text-body-sm"
                >
                  <div>
                    <span className="font-bold text-ink">{d.name}</span>
                    {d.exerciseId === null && (
                      <span className="ml-1.5 text-micro text-accent font-semibold">
                        (Unmatched → Unknown)
                      </span>
                    )}
                  </div>
                  <span className="font-mono-num text-muted">
                    {d.sets.length}×{d.sets[0]?.reps} @ {d.sets[0]?.weightKg ?? 'N/A'}
                  </span>
                </div>
              ))}
              <Button
                variant="primary"
                fullWidth
                onClick={() => {
                  setExercises((prev) => [...prev, ...parsedDraft]);
                  setDirty(true);
                  setImportOpen(false);
                }}
              >
                Add to Log
              </Button>
            </div>
          )}
        </div>
      </BottomSheet>
    </div>
  );
};
