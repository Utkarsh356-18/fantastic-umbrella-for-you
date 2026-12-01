import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Shield,
  Sliders,
  WifiOff,
} from 'lucide-react';
import { ScreenId, ScreenStateMode } from '../types';
import { useRecordingTimer } from '../store';
import { clearAllPersistedState } from '../utils/storage';

export const SCREEN_LABELS: Record<ScreenId, string> = {
  S1: 'S1 · Workout Home',
  S2: 'S2 · Sport Selector',
  S3: 'S3 · Pre-Start Record',
  S4: 'S4 · Live Record',
  S5: 'S5 · Controls Sheet',
  S6: 'S6 · Paused / Finish',
  S7: 'S7 · Review & Save',
  SAVED_SCREEN: 'Saved & Share',
  S8: 'S8 · Guided Hub',
  S9: 'S9 · Workout Detail',
  S10: 'S10 · Focus Sheet',
  S11: 'S11 · Strength Log',
  WORKOUT_PLAYER: 'Active Workout Player',
  GOAL_DETAIL: 'Goal Workout Detail',
  S12: 'S12 · Activity Detail',
  S13: 'S13 · Shareables',
  HOME_TAB: 'Home',
  EXPLORE_TAB: 'Discover',
  COMMUNITY_TAB: 'Nutrition · Fuel',
  YOU_TAB: 'Profile · You',
  DM_SCREEN: 'Direct Messages',
  ANALYTICS_SCREEN: 'Activity Analytics',
};

interface PrototypeInspectorProps {
  screen: ScreenId;
  sportSheetOpen: boolean;
  focusSheetOpen: boolean;
  controlsSheetOpen: boolean;
  stateMode: ScreenStateMode;
  offline: boolean;
  under18: boolean;
  onChangeStateMode: (m: ScreenStateMode) => void;
  onToggleOffline: () => void;
  onToggleUnder18: () => void;
  onSimulateCrash: () => void;
  onJumpToScreen: (sid: ScreenId) => void;
}

export const PrototypeInspector: React.FC<PrototypeInspectorProps> = ({
  screen,
  sportSheetOpen,
  focusSheetOpen,
  controlsSheetOpen,
  stateMode,
  offline,
  under18,
  onChangeStateMode,
  onToggleOffline,
  onToggleUnder18,
  onSimulateCrash,
  onJumpToScreen,
}) => {
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const { isPaused } = useRecordingTimer();

  const currentInspectorKey: ScreenId = sportSheetOpen
    ? 'S2'
    : focusSheetOpen
    ? 'S10'
    : controlsSheetOpen
    ? 'S5'
    : screen === 'S4' && isPaused
    ? 'S6'
    : screen;

  return (
    <div className="flex flex-col items-start">
      <button
        type="button"
        onClick={() => setInspectorOpen(!inspectorOpen)}
        className="px-3.5 py-2 rounded-full bg-surface border border-border shadow-sm text-[12px] font-bold text-ink flex items-center gap-2 hover:bg-elevated cursor-pointer min-h-[44px]"
      >
        <Sliders className="w-3.5 h-3.5 text-accent" />
        <span>{SCREEN_LABELS[currentInspectorKey]}</span>
        {inspectorOpen ? (
          <ChevronLeft className="w-3.5 h-3.5 text-muted" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-muted" />
        )}
      </button>

      {inspectorOpen && (
        <aside className="mt-2.5 w-full max-w-[390px] lg:w-[320px] bg-surface rounded-3xl border border-border p-4 shadow-sm space-y-3.5">
          <div className="space-y-1.5">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
              Screen State Override
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(['normal', 'empty', 'loading', 'error'] as ScreenStateMode[]).map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => onChangeStateMode(m)}
                  className={`py-1.5 rounded-lg text-[11px] font-bold capitalize border ${
                    stateMode === m
                      ? 'bg-active text-ink border-canvas'
                      : 'bg-elevated text-muted border-border'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
              System Scenarios
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={onToggleOffline}
                className={`py-2 px-2 rounded-xl text-[11px] font-bold border flex items-center justify-center gap-1 ${
                  offline
                    ? 'bg-accent/12 border-accent/35 text-accent'
                    : 'bg-elevated border-border text-muted'
                }`}
              >
                <WifiOff className="w-3.5 h-3.5" />
                {offline ? 'Offline: ON' : 'Offline: OFF'}
              </button>
              <button
                type="button"
                onClick={onToggleUnder18}
                className={`py-2 px-2 rounded-xl text-[11px] font-bold border flex items-center justify-center gap-1 ${
                  under18
                    ? 'bg-info/12 border-info/40 text-info'
                    : 'bg-elevated border-border text-muted'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                {under18 ? 'Under-18: ON' : 'Under-18: OFF'}
              </button>
            </div>
            <button
              type="button"
              onClick={onSimulateCrash}
              className="w-full py-2 rounded-xl bg-elevated hover:bg-active border border-border text-[11.5px] font-bold text-ink"
            >
              Simulate Crash Recovery (Flow D)
            </button>
            <button
              type="button"
              onClick={() => {
                clearAllPersistedState();
                window.location.reload();
              }}
              className="w-full py-2 rounded-xl bg-surface hover:bg-elevated border border-border text-[11.5px] font-bold text-muted flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
              Jump to Screen (S1–S13)
            </div>
            <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-0.5">
              {(
                [
                  'S1',
                  'S2',
                  'S3',
                  'S4',
                  'S5',
                  'S6',
                  'S7',
                  'S8',
                  'S9',
                  'S10',
                  'S11',
                  'S12',
                  'S13',
                ] as ScreenId[]
              ).map((sid) => {
                const active = currentInspectorKey === sid;
                return (
                  <button
                    type="button"
                    key={sid}
                    onClick={() => onJumpToScreen(sid)}
                    className={`px-2.5 py-1.5 rounded-xl text-left text-[11px] font-semibold border transition-colors truncate ${
                      active
                        ? 'bg-accent/10 border-accent text-accent font-bold'
                        : 'bg-elevated border-border text-ink hover:bg-active'
                    }`}
                  >
                    {SCREEN_LABELS[sid]}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      )}
    </div>
  );
};
