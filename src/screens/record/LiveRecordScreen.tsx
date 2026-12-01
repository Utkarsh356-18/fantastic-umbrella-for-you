import React, { useState } from 'react';
import {
  AlertTriangle,
  Bluetooth,
  ChevronDown,
  ChevronUp,
  Flag,
  Maximize2,
  Minimize2,
  Navigation,
  Pause,
  Play,
  RefreshCw,
  Shield,
  SlidersHorizontal,
  Volume2,
} from 'lucide-react';
import {
  BleSensor,
  GuidedWorkout,
  RoutePreview,
  ScreenStateMode,
  SportType,
} from '../../types';
import { RouteMapSvg } from '../../components/RouteMapSvg';
import { SportIcon } from '../../components/SportIcon';
import { formatDuration } from '../../utils/formatters';
import { BottomSheet, Button, ModalDialog, Pill, StatTile } from '../../components/ui';

export interface LiveRecordProps {
  sport: SportType;
  elapsedS: number;
  distanceKm: number;
  elevGainM: number;
  isPaused: boolean;
  guidedWorkout?: GuidedWorkout;
  route?: RoutePreview;
  sensors: BleSensor[];
  onToggleSensor: (id: string) => void;
  onPause: () => void;
  onResume: () => void;
  onFinish: () => void;
  onDiscard: () => void;
  controlsOpen: boolean;
  onSetControlsOpen: (open: boolean) => void;
  stateMode: ScreenStateMode;
}

export const LiveRecordScreen: React.FC<LiveRecordProps> = ({
  sport,
  elapsedS,
  distanceKm,
  elevGainM,
  isPaused,
  guidedWorkout,
  route,
  sensors,
  onToggleSensor,
  onPause,
  onResume,
  onFinish,
  onDiscard,
  controlsOpen,
  onSetControlsOpen,
  stateMode,
}) => {
  const [fullStats, setFullStats] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [stepsExpanded, setStepsExpanded] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  // Controls state (S5 - preview hardware toggles)
  const [audioCues, setAudioCues] = useState(true);
  const [autoPause, setAutoPause] = useState(true);
  const [keepScreenOn, setKeepScreenOn] = useState(true);
  const [offRouteAlert, setOffRouteAlert] = useState(true);

  const connectedHr = sensors.some((s) => s.connected);
  const liveHr = connectedHr ? 148 + (elapsedS % 7) : null;
  const paceMinPerKm = distanceKm > 0.05 ? elapsedS / 60 / distanceKm : 5.2;
  const paceStr = `${Math.floor(paceMinPerKm)}:${Math.round((paceMinPerKm % 1) * 60)
    .toString()
    .padStart(2, '0')}`;
  const speedKmh = elapsedS > 0 ? ((distanceKm / elapsedS) * 3600).toFixed(1) : '0.0';

  const currentStep = guidedWorkout?.steps[stepIdx];

  return (
    <div className="relative flex flex-col h-full bg-canvas text-ink">
      {/* Top GPS Lost Banner (S4 Error State) */}
      {stateMode === 'error' && sport.isGps && (
        <div
          role="alert"
          className="bg-accent/15 border-b border-accent/35 text-accent px-3.5 py-2 text-body-sm font-bold flex items-center gap-2 shrink-0"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          GPS signal lost, still recording time
        </div>
      )}

      {/* Guided Workout Step Card */}
      {guidedWorkout && currentStep && (
        <div className="bg-surface border-b border-border px-4 py-2 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setStepsExpanded((v) => !v)}
              aria-expanded={stepsExpanded}
              className="flex-1 min-h-[44px] flex items-center justify-between text-left cursor-pointer"
            >
              <div>
                <div className="text-micro font-bold uppercase tracking-wider text-accent">
                  Step {stepIdx + 1}/{guidedWorkout.steps.length} · {currentStep.type}
                </div>
                <div className="text-body font-bold text-ink">{currentStep.title}</div>
                <div className="text-micro text-muted">
                  {currentStep.duration} · {currentStep.target}
                </div>
              </div>
              <span className="w-11 h-11 flex items-center justify-center text-muted">
                {stepsExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </span>
            </button>

            {stepIdx < guidedWorkout.steps.length - 1 && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => i + 1)}
                className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-elevated hover:bg-active text-body-sm font-bold text-ink cursor-pointer"
              >
                Next
              </button>
            )}
          </div>

          {stepsExpanded && (
            <div className="mt-2 pt-2 border-t border-border space-y-1.5 max-h-36 overflow-y-auto">
              {guidedWorkout.steps.map((s, i) => (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => setStepIdx(i)}
                  className={`w-full min-h-[44px] flex items-center justify-between text-body-sm px-3 py-2 rounded-xl cursor-pointer ${
                    i === stepIdx
                      ? 'bg-accent/20 text-accent font-bold border border-accent/40'
                      : 'text-muted hover:bg-elevated'
                  }`}
                >
                  <span>{s.title}</span>
                  <span className="font-mono-num">{s.duration}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Map Half (hidden when Full Stats toggled) */}
      {!fullStats && sport.isGps && (
        <div className="relative h-48 shrink-0 border-b border-border">
          <RouteMapSvg
            route={route}
            showGpsDot
            gpsLocked={stateMode !== 'error'}
            gpsLost={stateMode === 'error'}
            heightClass="h-full"
            dark
          />
          <button
            type="button"
            onClick={() => setFullStats(true)}
            className="absolute bottom-2.5 right-2.5 w-11 h-11 rounded-full bg-canvas/85 border border-border flex items-center justify-center cursor-pointer"
            aria-label="Maximize stats"
          >
            <Maximize2 className="w-4 h-4 text-ink" />
          </button>
        </div>
      )}

      {/* Live Stats Grid */}
      <div className="flex-1 p-5 flex flex-col justify-between overflow-y-auto no-scrollbar">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-body-sm font-bold text-muted">
            <SportIcon sportId={sport.id} className="w-4 h-4 text-accent" />
            <span>{sport.name}</span>
            {isPaused && <Pill tone="accent">PAUSED</Pill>}
          </div>
          {fullStats && sport.isGps && (
            <button
              type="button"
              onClick={() => setFullStats(false)}
              className="w-11 h-11 rounded-full bg-elevated border border-border flex items-center justify-center cursor-pointer"
              aria-label="Show map"
            >
              <Minimize2 className="w-4 h-4 text-ink" />
            </button>
          )}
        </div>

        {/* Primary Timer */}
        <div className="text-center my-3">
          <div className="text-micro font-bold uppercase tracking-widest text-muted">
            Elapsed Time
          </div>
          <div className="font-mono-num text-timer font-bold tracking-tight leading-none mt-1 text-ink">
            {formatDuration(elapsedS)}
          </div>
        </div>

        {/* Sport-Specific Metrics */}
        <div className="grid grid-cols-2 gap-3">
          {sport.isGps ? (
            <>
              <StatTile label="Distance" value={distanceKm.toFixed(2)} unit="km" />
              {sport.id === 'ride' || sport.id === 'mtb' ? (
                <StatTile label="Speed" value={speedKmh} unit="km/h" />
              ) : (
                <StatTile label="Avg Pace" value={paceStr} unit="/km" />
              )}
              {sport.hasLiveElevation ? (
                <StatTile label="Elev Gain" value={`+${elevGainM}`} unit="m" />
              ) : (
                <StatTile label="Split 1 km" value="5:08" unit="/km" />
              )}
              <StatTile
                label="Heart Rate"
                value={liveHr ? `${liveHr}` : '--'}
                unit="bpm"
                tone={liveHr ? 'accent' : 'default'}
              />
            </>
          ) : (
            <>
              <StatTile
                label="Heart Rate"
                value={liveHr ? `${liveHr}` : '--'}
                unit="bpm"
                tone={liveHr ? 'accent' : 'default'}
              />
              <StatTile
                label={sport.isStrength ? 'Sets Logged' : 'Calories'}
                value={sport.isStrength ? '6' : `${Math.round(elapsedS * 0.14)}`}
                unit={sport.isStrength ? 'sets' : 'kcal'}
              />
            </>
          )}
        </div>

        {/* Bottom Controls Bar */}
        <div className="pt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSetControlsOpen(true)}
            className="w-12 h-12 rounded-2xl bg-elevated hover:bg-active border border-border flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Controls sheet"
          >
            <SlidersHorizontal className="w-5 h-5 text-ink" />
          </button>

          {!isPaused ? (
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={onPause}
              leftIcon={<Pause className="w-4 h-4 fill-current" />}
              className="flex-1"
            >
              Pause
            </Button>
          ) : (
            <div className="flex-1 flex items-center gap-2.5">
              <Button
                variant="secondary"
                size="lg"
                onClick={onResume}
                leftIcon={<Play className="w-4 h-4 fill-current" />}
                className="flex-1 bg-success text-on-accent border-transparent hover:opacity-90"
              >
                Resume
              </Button>
              <Button
                variant="primary"
                size="lg"
                onClick={onFinish}
                leftIcon={<Flag className="w-4 h-4" />}
                className="flex-1"
              >
                Finish
              </Button>
            </div>
          )}
        </div>

        {isPaused && (
          <button
            type="button"
            onClick={() => setConfirmDiscard(true)}
            className="min-h-[44px] text-center text-body-sm font-semibold text-danger-text hover:opacity-80 pt-1 cursor-pointer"
          >
            Discard session
          </button>
        )}
      </div>

      {/* S6 Discard Confirmation */}
      <ModalDialog
        open={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        title="Discard this session?"
        footer={
          <div className="flex gap-2.5">
            <Button
              variant="secondary"
              fullWidth
              onClick={() => setConfirmDiscard(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              fullWidth
              onClick={() => {
                setConfirmDiscard(false);
                onDiscard();
              }}
            >
              Discard
            </Button>
          </div>
        }
      >
        <p className="text-body text-muted leading-relaxed">
          Discarded sessions are kept recoverable for 24 hours in local storage.
        </p>
      </ModalDialog>

      {/* S5 Controls Sheet */}
      <BottomSheet
        open={controlsOpen}
        onClose={() => onSetControlsOpen(false)}
        title="Recording Controls"
        subtitle="Preview · Device hardware toggles"
      >
        <div className="space-y-4">
          {/* BLE Sensors */}
          <div className="space-y-2">
            <div className="text-micro font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
              <Bluetooth className="w-3.5 h-3.5 text-info" />
              Heart Rate Sensors (BLE)
            </div>
            {stateMode === 'empty' ? (
              <div className="p-3 rounded-xl bg-elevated/70 flex items-center justify-between text-body-sm text-muted">
                <span>No devices nearby</span>
                <button
                  type="button"
                  onClick={() => onSetControlsOpen(false)}
                  className="min-h-[44px] px-2 text-info font-bold flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" /> Retry
                </button>
              </div>
            ) : (
              sensors.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => onToggleSensor(s.id)}
                  className="w-full min-h-[44px] p-3 rounded-xl bg-elevated/70 hover:bg-elevated flex items-center justify-between cursor-pointer"
                >
                  <div className="text-left">
                    <div className="text-body font-bold text-ink">{s.name}</div>
                    <div className="text-micro text-muted">Battery {s.battery}%</div>
                  </div>
                  <Pill tone={s.connected ? 'success' : 'neutral'}>
                    {s.connected ? 'Connected' : 'Pair'}
                  </Pill>
                </button>
              ))
            )}
          </div>

          {/* Toggles */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-micro font-bold uppercase tracking-wider text-muted">
                Session Preferences
              </span>
              <Pill tone="neutral">Preview</Pill>
            </div>
            <ToggleRow
              icon={<Volume2 className="w-4 h-4" />}
              label="Audio Cues (splits & steps)"
              checked={audioCues}
              onChange={setAudioCues}
            />
            <ToggleRow
              icon={<Pause className="w-4 h-4" />}
              label="Auto-Pause"
              checked={autoPause}
              onChange={setAutoPause}
            />
            <ToggleRow
              icon={<Shield className="w-4 h-4" />}
              label="Keep Screen On"
              checked={keepScreenOn}
              onChange={setKeepScreenOn}
            />
            <ToggleRow
              icon={<Navigation className="w-4 h-4" />}
              label="Off-Route Alert"
              checked={offRouteAlert}
              onChange={setOffRouteAlert}
            />
            <div className="min-h-[44px] p-3 rounded-xl bg-elevated/50 flex items-center justify-between opacity-70">
              <span className="text-body font-semibold text-ink">Live Beacon</span>
              <Pill tone="neutral">Coming soon</Pill>
            </div>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};

const ToggleRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}> = ({ icon, label, checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="w-full min-h-[44px] p-3 rounded-xl bg-elevated/70 hover:bg-elevated flex items-center justify-between cursor-pointer"
  >
    <div className="flex items-center gap-2.5 text-body font-semibold text-ink">
      <span className="text-muted">{icon}</span>
      {label}
    </div>
    <div
      className={`w-10 h-5.5 rounded-full p-0.5 transition-colors ${
        checked ? 'bg-accent' : 'bg-active'
      }`}
    >
      <div
        className={`w-4.5 h-4.5 rounded-full bg-canvas transition-transform ${
          checked ? 'translate-x-4.5' : 'translate-x-0'
        }`}
      />
    </div>
  </button>
);
