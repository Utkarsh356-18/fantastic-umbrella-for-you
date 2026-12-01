import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  MapPin,
  Pause,
  Play,
  SlidersHorizontal,
  Square,
  AlertTriangle,
  WifiOff,
  Bluetooth,
  Volume2,
  EyeOff,
  Navigation,
  Shield,
  Check,
  X,
  RefreshCw,
  Minimize2,
  Maximize2,
  Camera,
  Flag,
  Share2,
  Utensils,
  Award,
  Copy,
  MessageCircle,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';
import {
  BleSensor,
  GuidedWorkout,
  LoggedActivity,
  PrivacyLevel,
  RoutePreview,
  ScreenStateMode,
  SportType,
} from '../types';
import { ROUTES } from '../data/mockData';
import { RouteMapSvg } from '../components/RouteMapSvg';
import { SportIcon } from '../components/SportIcon';
import { formatDuration, getSuggestedTitleByTime } from '../utils/formatters';

/* -------------------------------------------------------------------------- */
/* S3: PRE-START RECORD SCREEN                                                */
/* -------------------------------------------------------------------------- */

interface PreStartProps {
  sport: SportType;
  selectedRoute: RoutePreview | undefined;
  onSelectRoute: (r: RoutePreview | undefined) => void;
  onOpenSportSelector: () => void;
  onClose: () => void;
  onStartRecording: () => void;
  stateMode: ScreenStateMode;
}

export const PreStartRecordScreen: React.FC<PreStartProps> = ({
  sport,
  selectedRoute,
  onSelectRoute,
  onOpenSportSelector,
  onClose,
  onStartRecording,
  stateMode,
}) => {
  const [routePickerOpen, setRoutePickerOpen] = useState(false);
  const [gpsAcquiring, setGpsAcquiring] = useState(sport.isGps && stateMode === 'loading');
  const [locationOverrideGranted, setLocationOverrideGranted] = useState(false);

  useEffect(() => {
    setGpsAcquiring(sport.isGps && stateMode === 'loading');
    if (stateMode !== 'error') setLocationOverrideGranted(false);
  }, [sport.isGps, stateMode]);

  const gpsError = sport.isGps && stateMode === 'error' && !locationOverrideGranted;
  const poorSignal = sport.isGps && stateMode === 'empty'; // Using 'empty' override to demonstrate 30s poor signal warning
  const startDisabled = sport.isGps && (gpsAcquiring || gpsError);

  return (
    <div className="relative flex flex-col h-full bg-[#0D0E10] text-[#ECE7DF]">
      {/* Top Bar */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between">
        <button
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-[#0D0E10]/80 backdrop-blur border border-[#2A2B31] flex items-center justify-center"
          aria-label="Close recorder"
        >
          <ChevronDown className="w-5 h-5 text-[#ECE7DF]" />
        </button>

        {/* GPS Status Pill */}
        {sport.isGps ? (
          <div
            className={`px-3 py-1 rounded-full text-[11px] font-bold backdrop-blur border flex items-center gap-1.5 ${
              gpsError
                ? 'bg-red-500/90 border-red-400 text-[#ECE7DF]'
                : gpsAcquiring
                ? 'bg-[#F0A31A]/120/90 border-[#F0A31A]/35 text-black'
                : poorSignal
                ? 'bg-[#F0A31A]/120/90 border-[#F0A31A]/35 text-black'
                : 'bg-[#8DAA91]/90 border-[#8DAA91]/40 text-[#ECE7DF]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-current" />
            {gpsError
              ? 'Location Denied'
              : gpsAcquiring
              ? 'Finding GPS…'
              : poorSignal
              ? 'Poor GPS (30s) · Ready'
              : 'GPS Locked'}
          </div>
        ) : (
          <div className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#1F2025] backdrop-blur border border-[#2A2B31]">
            Indoor / Timer Mode
          </div>
        )}
      </div>

      {/* Map Area */}
      <div className="flex-1 relative">
        <RouteMapSvg
          route={selectedRoute}
          showGpsDot={sport.isGps}
          gpsLocked={!gpsAcquiring && !gpsError && !poorSignal}
          gpsLost={gpsError}
          heightClass="h-full"
          dark
        />

        {gpsError && (
          <div className="absolute inset-x-4 top-16 bg-[#16171B]/95 border border-red-400/40 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
              <div>
                <div className="text-[14px] font-bold">Location permission required</div>
                <p className="text-[12px] text-[#A39D93] mt-0.5">
                  Enable precise location in system settings to record GPS routes.
                </p>
              </div>
            </div>
            <button
              onClick={() => setLocationOverrideGranted(true)}
              className="w-full py-2 rounded-xl bg-[#ECE7DF] text-[#0D0E10] text-[12px] font-bold cursor-pointer"
            >
              Grant Location Access
            </button>
          </div>
        )}

        {poorSignal && (
          <div className="absolute inset-x-4 top-16 bg-[#F0A31A]/120/95 text-[#ECE7DF] rounded-xl px-3.5 py-2.5 text-[12px] font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Weak GPS signal after 30s — you can start anyway.
          </div>
        )}

        {/* Add Route Button (bottom right of map) */}
        {sport.isGps && (
          <button
            onClick={() => setRoutePickerOpen(true)}
            className="absolute bottom-4 right-4 px-3.5 py-2 rounded-full bg-[#0D0E10]/85 backdrop-blur border border-[#2A2B31] text-[12px] font-bold flex items-center gap-1.5 hover:bg-[#1F2025]"
          >
            <MapPin className="w-3.5 h-3.5 text-[#F0A31A]" />
            {selectedRoute ? selectedRoute.name : 'Add Route'}
          </button>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="p-5 bg-[#2A2B31] border-t border-[#2A2B31] space-y-4 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={onOpenSportSelector}
            className="px-4 py-2.5 rounded-xl bg-[#1F2025] hover:bg-[#1F2025] border border-[#2A2B31] flex items-center gap-2 text-[13px] font-bold"
          >
            <SportIcon sportId={sport.id} className="w-4 h-4 text-[#F0A31A]" />
            {sport.name}
            <ChevronDown className="w-4 h-4 text-[#A39D93]" />
          </button>

          <button
            disabled={startDisabled}
            onClick={onStartRecording}
            className={`flex-1 py-3.5 rounded-2xl font-extrabold text-[15px] flex items-center justify-center gap-2 transition-all ${
              startDisabled
                ? 'bg-[#1F2025] text-[#ECE7DF]/40 cursor-not-allowed'
                : 'bg-[#F0A31A] hover:bg-[#D99114] text-[#0D0E10] shadow-lg shadow-[#F0A31A]/25 cursor-pointer'
            }`}
          >
            <Play className="w-4.5 h-4.5 fill-current" />
            {gpsAcquiring ? 'Acquiring GPS…' : 'Start'}
          </button>
        </div>
      </div>

      {/* Inline Route Picker Modal */}
      {routePickerOpen && (
        <div className="absolute inset-0 z-30 bg-black/60 flex items-end">
          <div className="w-full bg-[#16171B] rounded-t-3xl p-4 space-y-3 border-t border-[#2A2B31]">
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-bold">Choose Saved Route</span>
              <button onClick={() => setRoutePickerOpen(false)}>
                <X className="w-5 h-5 text-[#A39D93]" />
              </button>
            </div>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              <button
                onClick={() => {
                  onSelectRoute(undefined);
                  setRoutePickerOpen(false);
                }}
                className="w-full p-3 rounded-xl bg-[#1F2025]/60 hover:bg-[#1F2025] text-left text-[13px] font-semibold"
              >
                No route (Free record)
              </button>
              {ROUTES.map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    onSelectRoute(r);
                    setRoutePickerOpen(false);
                  }}
                  className="w-full p-3 rounded-xl bg-[#1F2025]/60 hover:bg-[#1F2025] text-left flex items-center justify-between"
                >
                  <div>
                    <div className="text-[13px] font-bold">{r.name}</div>
                    <div className="text-[11px] text-[#A39D93]">{r.surface}</div>
                  </div>
                  <span className="text-[12px] font-mono-num text-[#F0A31A]">
                    {r.distanceKm} km
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* S4: LIVE RECORD SCREEN + S5: CONTROLS SHEET + S6: PAUSED / FINISH          */
/* -------------------------------------------------------------------------- */

interface LiveRecordProps {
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

  // Controls state (S5)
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
    <div className="relative flex flex-col h-full bg-[#0D0E10] text-[#ECE7DF]">
      {/* Top GPS Lost Banner (S4 Error State) */}
      {stateMode === 'error' && sport.isGps && (
        <div className="bg-[#F0A31A]/120 text-[#ECE7DF] px-3.5 py-2 text-[11.5px] font-bold flex items-center gap-2 shrink-0">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          GPS signal lost, still recording time
        </div>
      )}

      {/* Guided Workout Step Card (Flow B / REC-G7) */}
      {guidedWorkout && currentStep && (
        <div className="bg-[#16171B] border-b border-[#2A2B31] px-4 py-2.5 shrink-0">
          <div
            onClick={() => setStepsExpanded(!stepsExpanded)}
            className="flex items-center justify-between cursor-pointer"
          >
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#F0A31A]">
                Step {stepIdx + 1}/{guidedWorkout.steps.length} · {currentStep.type}
              </div>
              <div className="text-[13px] font-bold">{currentStep.title}</div>
              <div className="text-[11px] text-[#ECE7DF]/65">
                {currentStep.duration} · {currentStep.target}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {stepIdx < guidedWorkout.steps.length - 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setStepIdx((i) => i + 1);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#1F2025] text-[11px] font-bold"
                >
                  Next
                </button>
              )}
              {stepsExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </div>

          {stepsExpanded && (
            <div className="mt-2.5 pt-2 border-t border-[#2A2B31] space-y-1.5 max-h-32 overflow-y-auto">
              {guidedWorkout.steps.map((s, i) => (
                <div
                  key={s.id}
                  onClick={() => setStepIdx(i)}
                  className={`flex justify-between text-[11.5px] px-2 py-1 rounded cursor-pointer ${
                    i === stepIdx ? 'bg-[#F0A31A]/20 text-[#0D0E10] font-bold' : 'text-[#A39D93]'
                  }`}
                >
                  <span>{s.title}</span>
                  <span className="font-mono-num">{s.duration}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Map Half (hidden when Full Stats toggled) */}
      {!fullStats && sport.isGps && (
        <div className="relative h-48 shrink-0 border-b border-[#2A2B31]">
          <RouteMapSvg
            route={route}
            showGpsDot
            gpsLocked={stateMode !== 'error'}
            gpsLost={stateMode === 'error'}
            heightClass="h-full"
            dark
          />
          <button
            onClick={() => setFullStats(true)}
            className="absolute bottom-2.5 right-2.5 p-2 rounded-full bg-[#0D0E10]/80 border border-[#2A2B31]"
            aria-label="Maximize stats"
          >
            <Maximize2 className="w-4 h-4 text-[#ECE7DF]" />
          </button>
        </div>
      )}

      {/* Live Stats Grid */}
      <div className="flex-1 p-5 flex flex-col justify-between overflow-y-auto no-scrollbar">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[12px] font-bold text-[#A39D93]">
            <SportIcon sportId={sport.id} className="w-4 h-4 text-[#F0A31A]" />
            {sport.name}
            {isPaused && (
              <span className="px-2 py-0.5 rounded-full bg-[#F0A31A]/120/20 text-amber-300 text-[10px]">
                PAUSED
              </span>
            )}
          </div>
          {fullStats && sport.isGps && (
            <button
              onClick={() => setFullStats(false)}
              className="p-1.5 rounded-full bg-[#1F2025]"
              aria-label="Show map"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Primary Timer */}
        <div className="text-center my-3">
          <div className="text-[11px] font-bold uppercase tracking-widest text-[#A39D93]">
            Elapsed Time
          </div>
          <div className="font-mono-num text-[48px] font-bold tracking-tight leading-none mt-1">
            {formatDuration(elapsedS)}
          </div>
        </div>

        {/* Sport-Specific Metrics */}
        <div className="grid grid-cols-2 gap-3">
          {sport.isGps ? (
            <>
              <StatTile label="Distance" value={`${distanceKm.toFixed(2)} km`} />
              {sport.id === 'ride' || sport.id === 'mtb' ? (
                <StatTile label="Speed" value={`${speedKmh} km/h`} />
              ) : (
                <StatTile label="Avg Pace" value={`${paceStr} /km`} />
              )}
              {sport.hasLiveElevation ? (
                <StatTile label="Elev Gain" value={`+${elevGainM} m`} />
              ) : (
                <StatTile label="Split 1 km" value="5:08 /km" />
              )}
              <StatTile
                label="Heart Rate"
                value={liveHr ? `${liveHr} bpm` : '-- bpm'}
                accent={!!liveHr}
              />
            </>
          ) : (
            <>
              <StatTile label="Heart Rate" value={liveHr ? `${liveHr} bpm` : '-- bpm'} accent={!!liveHr} />
              <StatTile label={sport.isStrength ? 'Sets Logged' : 'Calories'} value={sport.isStrength ? '6 sets' : `${Math.round(elapsedS * 0.14)} kcal`} />
            </>
          )}
        </div>

        {/* Bottom Controls Bar */}
        <div className="pt-4 flex items-center justify-between gap-3">
          <button
            onClick={() => onSetControlsOpen(true)}
            className="w-12 h-12 rounded-2xl bg-[#1F2025] hover:bg-[#1F2025] flex items-center justify-center shrink-0"
            aria-label="Controls sheet"
          >
            <SlidersHorizontal className="w-5 h-5" />
          </button>

          {!isPaused ? (
            <button
              onClick={onPause}
              className="flex-1 py-3.5 rounded-2xl bg-[#F0A31A] hover:bg-[#D99114] font-extrabold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Pause className="w-4.5 h-4.5 fill-current" />
              Pause
            </button>
          ) : (
            <div className="flex-1 flex items-center gap-2.5">
              <button
                onClick={onResume}
                className="flex-1 py-3.5 rounded-2xl bg-[#8DAA91] hover:bg-[#8DAA91] font-extrabold text-[14px] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Resume
              </button>
              <button
                onClick={onFinish}
                className="flex-1 py-3.5 rounded-2xl bg-[#ECE7DF] text-[#0D0E10] font-extrabold text-[14px] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Flag className="w-4 h-4" />
                Finish
              </button>
            </div>
          )}
        </div>

        {isPaused && (
          <button
            onClick={() => setConfirmDiscard(true)}
            className="text-center text-[12px] font-semibold text-red-400 hover:text-red-300 pt-1"
          >
            Discard session
          </button>
        )}
      </div>

      {/* S6 Discard Confirmation */}
      {confirmDiscard && (
        <div className="absolute inset-0 z-40 bg-black/70 flex items-center justify-center p-5">
          <div className="bg-[#16171B] border border-[#2A2B31] rounded-2xl p-5 w-full space-y-3">
            <h3 className="text-[16px] font-bold">Discard this session?</h3>
            <p className="text-[12.5px] text-[#A39D93] leading-relaxed">
              Discarded sessions are kept recoverable for 24 hours in local storage.
            </p>
            <div className="flex gap-2.5 pt-1">
              <button
                onClick={() => setConfirmDiscard(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#1F2025] text-[13px] font-bold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setConfirmDiscard(false);
                  onDiscard();
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-500 text-[#ECE7DF] text-[13px] font-bold"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* S5 Controls Sheet */}
      {controlsOpen && (
        <div className="absolute inset-0 z-30 bg-black/60 flex items-end">
          <div className="w-full bg-[#16171B] rounded-t-3xl p-4 space-y-4 border-t border-[#2A2B31] max-h-[82%] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold">Recording Controls</h3>
              <button onClick={() => onSetControlsOpen(false)}>
                <X className="w-5 h-5 text-[#A39D93]" />
              </button>
            </div>

            {/* BLE Sensors */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#A39D93] flex items-center gap-1.5">
                <Bluetooth className="w-3.5 h-3.5 text-[#8AA0BD]" />
                Heart Rate Sensors (BLE)
              </div>
              {stateMode === 'empty' ? (
                <div className="p-3 rounded-xl bg-[#1F2025]/60 flex items-center justify-between text-[12px] text-[#A39D93]">
                  <span>No devices nearby</span>
                  <button className="text-[#8AA0BD] font-bold flex items-center gap-1">
                    <RefreshCw className="w-3 h-3" /> Retry
                  </button>
                </div>
              ) : (
                sensors.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => onToggleSensor(s.id)}
                    className="w-full p-3 rounded-xl bg-[#1F2025]/60 hover:bg-[#1F2025] flex items-center justify-between"
                  >
                    <div className="text-left">
                      <div className="text-[13px] font-bold">{s.name}</div>
                      <div className="text-[11px] text-[#ECE7DF]/55">Battery {s.battery}%</div>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                        s.connected ? 'bg-[#8DAA91] text-[#0D0E10]' : 'bg-[#1F2025] text-[#A39D93]'
                      }`}
                    >
                      {s.connected ? 'Connected' : 'Pair'}
                    </span>
                  </button>
                ))
              )}
            </div>

            {/* Toggles */}
            <div className="space-y-2">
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
              <div className="p-3 rounded-xl bg-[#1F2025]/60 flex items-center justify-between opacity-65">
                <span className="text-[13px] font-semibold">Live Beacon</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#1F2025]">V1.5</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatTile: React.FC<{ label: string; value: string; accent?: boolean }> = ({
  label,
  value,
  accent,
}) => (
  <div className="bg-[#16171B] border border-[#2A2B31] rounded-2xl p-3.5 text-center">
    <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#A39D93]">{label}</div>
    <div
      className={`font-mono-num text-[20px] font-bold mt-1 ${
        accent ? 'text-[#F0A31A]' : 'text-[#ECE7DF]'
      }`}
    >
      {value}
    </div>
  </div>
);

const ToggleRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}> = ({ icon, label, checked, onChange }) => (
  <button
    onClick={() => onChange(!checked)}
    className="w-full p-3 rounded-xl bg-[#1F2025]/60 flex items-center justify-between"
  >
    <div className="flex items-center gap-2.5 text-[13px] font-semibold">
      <span className="text-[#ECE7DF]/65">{icon}</span>
      {label}
    </div>
    <div
      className={`w-10 h-5.5 rounded-full p-0.5 transition-colors ${
        checked ? 'bg-[#F0A31A]' : 'bg-[#16171B]/20'
      }`}
    >
      <div
        className={`w-4.5 h-4.5 rounded-full bg-[#16171B] transition-transform ${
          checked ? 'translate-x-4.5' : 'translate-x-0'
        }`}
      />
    </div>
  </button>
);

/* -------------------------------------------------------------------------- */
/* S7: SAVE ACTIVITY SCREEN                                                   */
/* -------------------------------------------------------------------------- */

interface SaveActivityProps {
  sport: SportType;
  elapsedS: number;
  distanceKm: number;
  elevGainM: number;
  offline: boolean;
  onSave: (payload: {
    title: string;
    description: string;
    privacy: PrivacyLevel;
    hideStartEnd: boolean;
    hideStats: boolean;
    effort: number;
    tags: string[];
  }) => void;
  onDiscard: () => void;
}

const TAG_OPTIONS = ['Workout', 'Long session', 'Race', 'Commute', 'Recovery'];

const PRIVACY_HELP: Record<PrivacyLevel, string> = {
  Everyone: 'Anyone on KINETA can see this activity.',
  Followers: 'Anyone who follows you can see this.',
  'Only me': 'Saved privately. No feed post or public share.',
};

export const SaveActivityScreen: React.FC<SaveActivityProps> = ({
  sport,
  elapsedS,
  distanceKm,
  elevGainM,
  offline,
  onSave,
  onDiscard,
}) => {
  const [title, setTitle] = useState(() => `${getSuggestedTitleByTime(sport.name)}, Pune`);
  const [description, setDescription] = useState('');
  const [privacy, setPrivacy] = useState<PrivacyLevel>('Followers');
  const [hideStartEnd, setHideStartEnd] = useState(false);
  const [hideStats, setHideStats] = useState(false);
  const [effort, setEffort] = useState(6);
  const [tags, setTags] = useState<string[]>(['Workout']);
  const [photoCount, setPhotoCount] = useState(0);
  const [showMorePrivacy, setShowMorePrivacy] = useState(false);
  const [showDesc, setShowDesc] = useState(false);
  const [showExtras, setShowExtras] = useState(false);

  const toggleTag = (t: string) => {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  return (
    <div className="flex flex-col h-full bg-[#0D0E10]">
      <div className="px-4 py-3 bg-[#16171B] border-b border-[#2A2B31] flex items-center justify-between shrink-0">
        <button onClick={onDiscard} className="text-[13px] font-semibold text-red-600 cursor-pointer">
          Discard
        </button>
        <h1 className="text-[15px] font-bold text-[#ECE7DF]">Review activity</h1>
        <button
          onClick={() =>
            onSave({ title, description, privacy, hideStartEnd, hideStats, effort, tags })
          }
          className="text-[13px] font-bold text-[#F0A31A] cursor-pointer"
        >
          Save
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {offline && (
          <div className="bg-[#F0A31A]/12 border border-[#F0A31A]/30 rounded-xl p-3 flex items-center gap-2.5 text-[12px] text-[#FFD98A]">
            <WifiOff className="w-4 h-4 shrink-0" />
            Offline — will upload when you&apos;re online.
          </div>
        )}

        {/* Live Feed Card Preview (§6.2 FR-R2) */}
        <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-[#A39D93]">
            <span>Feed Preview</span>
            <span>{privacy}</span>
          </div>
          <div className="flex items-center gap-2.5 pt-0.5">
            <div className="w-9 h-9 rounded-xl bg-[#2A2B31] text-[#ECE7DF] flex items-center justify-center shrink-0">
              <SportIcon sportId={sport.id} className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-[#ECE7DF] truncate">
                {title || sport.name}
              </div>
              <div className="text-[11.5px] text-[#A39D93] font-mono-num">
                {formatDuration(elapsedS)}
                {sport.isGps ? ` · ${distanceKm.toFixed(2)} km · +${elevGainM}m` : ''}
                {hideStats ? ' · Stats hidden' : ''}
              </div>
            </div>
          </div>
        </div>

        {/* Title (Smart Default) */}
        <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3.5 space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#A39D93]">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[14px] font-semibold"
          />
          <div className="text-[11px] text-[#A39D93]">
            Suggested from time, place and type
          </div>
        </div>

        {/* How did it feel? (1-10) */}
        <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3.5 space-y-2">
          <div className="flex justify-between text-[12px] font-bold">
            <span className="text-[#A39D93] uppercase tracking-wider text-[11px]">
              How did it feel?
            </span>
            <span className="text-[#F0A31A] tabular-nums">{effort} / 10</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={effort}
            onChange={(e) => setEffort(Number(e.target.value))}
            className="w-full accent-[#F0A31A]"
          />
          <div className="flex justify-between text-[10.5px] text-[#A39D93]">
            <span>Easy</span>
            <span>All out</span>
          </div>
        </div>

        {/* Photos */}
        <button
          onClick={() => setPhotoCount((c) => Math.min(10, c + 1))}
          className="w-full py-2.5 rounded-xl bg-[#16171B] border border-dashed border-[#3A3B42] text-[12.5px] font-semibold text-[#A39D93] flex items-center justify-center gap-1.5 hover:bg-[#1F2025] cursor-pointer"
        >
          <Camera className="w-4 h-4" />
          Add Photos ({photoCount}/10)
        </button>

        {/* Who can see it */}
        <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3.5 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#A39D93]">
            Who can see it
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(['Everyone', 'Followers', 'Only me'] as PrivacyLevel[]).map((p) => (
              <button
                key={p}
                onClick={() => setPrivacy(p)}
                className={`py-2 rounded-xl text-[12px] font-bold border cursor-pointer ${
                  privacy === p
                    ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                    : 'bg-[#1F2025] text-[#A39D93] border-[#2A2B31]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <p className="text-[11.5px] text-[#A39D93]">{PRIVACY_HELP[privacy]}</p>
        </div>

        {/* Collapsed Optional Sections (§6.2) */}
        <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] divide-y divide-[#F1F3F6]">
          <button
            onClick={() => setShowDesc(!showDesc)}
            className="w-full px-3.5 py-3 flex items-center justify-between text-[13px] font-bold text-[#ECE7DF] cursor-pointer"
          >
            <span>Description</span>
            <ChevronRight className={`w-4 h-4 text-[#A39D93] transition-transform ${showDesc ? 'rotate-90' : ''}`} />
          </button>
          {showDesc && (
            <div className="p-3.5">
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="How did it feel?"
                className="w-full px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[13px] resize-none"
              />
            </div>
          )}

          <button
            onClick={() => setShowMorePrivacy(!showMorePrivacy)}
            className="w-full px-3.5 py-3 flex items-center justify-between text-[13px] font-bold text-[#ECE7DF] cursor-pointer"
          >
            <span>More privacy (hide details, map)</span>
            <ChevronRight className={`w-4 h-4 text-[#A39D93] transition-transform ${showMorePrivacy ? 'rotate-90' : ''}`} />
          </button>
          {showMorePrivacy && (
            <div className="p-3.5 space-y-2.5">
              <button
                onClick={() => setHideStartEnd(!hideStartEnd)}
                className="w-full flex items-center justify-between text-[12.5px] font-semibold cursor-pointer"
              >
                <span className="flex items-center gap-2 text-[#ECE7DF]">
                  <EyeOff className="w-4 h-4 text-[#A39D93]" />
                  Hide map start &amp; end
                </span>
                <Check className={`w-4 h-4 ${hideStartEnd ? 'text-[#F0A31A]' : 'text-[#3A3B42]'}`} />
              </button>
              <button
                onClick={() => setHideStats(!hideStats)}
                className="w-full flex items-center justify-between text-[12.5px] font-semibold cursor-pointer"
              >
                <span className="flex items-center gap-2 text-[#ECE7DF]">
                  <EyeOff className="w-4 h-4 text-[#A39D93]" />
                  Hide pace / volume in shareables
                </span>
                <Check className={`w-4 h-4 ${hideStats ? 'text-[#F0A31A]' : 'text-[#3A3B42]'}`} />
              </button>
            </div>
          )}

          <button
            onClick={() => setShowExtras(!showExtras)}
            className="w-full px-3.5 py-3 flex items-center justify-between text-[13px] font-bold text-[#ECE7DF] cursor-pointer"
          >
            <span>Tags &amp; extras</span>
            <ChevronRight className={`w-4 h-4 text-[#A39D93] transition-transform ${showExtras ? 'rotate-90' : ''}`} />
          </button>
          {showExtras && (
            <div className="p-3.5 flex flex-wrap gap-1.5">
              {TAG_OPTIONS.map((t) => {
                const active = tags.includes(t);
                return (
                  <button
                    key={t}
                    onClick={() => toggleTag(t)}
                    className={`px-3 py-1 rounded-full text-[12px] font-semibold border cursor-pointer ${
                      active
                        ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                        : 'bg-[#1F2025] text-[#A39D93] border-[#2A2B31]'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sticky Save Activity Button (§6.2 FR-R1) */}
      <div className="p-4 bg-[#16171B] border-t border-[#2A2B31] shrink-0">
        <button
          onClick={() =>
            onSave({ title, description, privacy, hideStartEnd, hideStats, effort, tags })
          }
          className="w-full py-3.5 rounded-full bg-[#F0A31A] hover:bg-[#D99114] text-[#0D0E10] font-extrabold text-[14.5px] shadow-sm cursor-pointer"
        >
          {offline ? 'Save Locally (Pending Upload)' : 'Save activity'}
        </button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SAVED CELEBRATION SCREEN (§6.4: Summary, Share, One Next Step -> Fuel)     */
/* -------------------------------------------------------------------------- */

export const SavedSuccessScreen: React.FC<{
  activity: LoggedActivity;
  onShareCard: () => void;
  onOpenDetail: () => void;
  onOpenNutritionMeal: () => void;
  onDone: () => void;
}> = ({ activity, onShareCard, onOpenDetail, onOpenNutritionMeal, onDone }) => {
  const [copied, setCopied] = useState(false);

  return (
    <div className="flex flex-col h-full bg-[#0D0E10]">
      <div className="px-4 py-3 bg-[#16171B] border-b border-[#2A2B31] flex items-center justify-between shrink-0">
        <button onClick={onDone} className="p-1.5 -ml-1.5 rounded-full hover:bg-[#1F2025] cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-[#ECE7DF]" />
        </button>
        <span className="text-[14px] font-bold text-[#ECE7DF]">Activity Saved</span>
        <button onClick={onOpenDetail} className="text-[12.5px] font-bold text-[#F0A31A] cursor-pointer">
          Details
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {/* Saved Header & Real Highlights */}
        <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8DAA91]">
              {activity.privacy === 'Only me'
                ? 'Saved privately (Only me)'
                : `Posted to ${activity.privacy.toLowerCase()}`}
            </span>
            <Award className="w-4.5 h-4.5 text-[#F0A31A]" />
          </div>
          <h2 className="text-[20px] font-extrabold text-[#ECE7DF] leading-tight">
            {activity.title}
          </h2>
          <div className="font-mono-num text-[14px] font-bold text-[#A39D93]">
            {formatDuration(activity.elapsedS)}
            {activity.distanceKm > 0 ? ` · ${activity.distanceKm.toFixed(2)} km` : ''}
            {activity.exercises ? ` · ${activity.exercises.length} exercises` : ''}
          </div>
        </div>

        {/* Share Options (§6.4 & §8) */}
        {activity.privacy !== 'Only me' && (
          <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-3">
            <div className="text-[12px] font-bold uppercase tracking-wider text-[#A39D93]">
              Share
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={onShareCard}
                className="p-3 rounded-xl bg-[#1F2025] hover:bg-[#2A2B31] border border-[#2A2B31] flex flex-col items-center gap-1.5 text-[11.5px] font-bold text-[#ECE7DF] cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-[#F0A31A]" />
                Story card
              </button>
              <button
                onClick={onShareCard}
                className="p-3 rounded-xl bg-[#1F2025] hover:bg-[#2A2B31] border border-[#2A2B31] flex flex-col items-center gap-1.5 text-[11.5px] font-bold text-[#ECE7DF] cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-[#8DAA91]" />
                WhatsApp
              </button>
              <button
                onClick={() => setCopied(true)}
                className="p-3 rounded-xl bg-[#1F2025] hover:bg-[#2A2B31] border border-[#2A2B31] flex flex-col items-center gap-1.5 text-[11.5px] font-bold text-[#ECE7DF] cursor-pointer"
              >
                <Copy className="w-4 h-4 text-[#A39D93]" />
                {copied ? 'Copied!' : 'Copy link'}
              </button>
            </div>
          </div>
        )}

        {/* Context-Aware Next Step -> Nutrition Tab (FR-V3) */}
        <div className="bg-[#2A2B31] text-[#ECE7DF] rounded-2xl p-4 space-y-2.5">
          <div className="text-[10.5px] font-bold uppercase tracking-widest text-[#F0A31A]">
            Next Step · Recovery Fuel
          </div>
          <div className="text-[15px] font-bold">
            Recovery meal: Dal, rice and curd (20 min)
          </div>
          <p className="text-[12px] text-[#A39D93]">
            Replenishes glycogen and supports muscle repair after today&apos;s session.
          </p>
          <button
            onClick={onOpenNutritionMeal}
            className="w-full py-2.5 rounded-xl bg-[#ECE7DF] text-[#0D0E10] text-[12.5px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Utensils className="w-3.5 h-3.5 text-[#F0A31A]" />
            View meal in Fuel
          </button>
        </div>
      </div>

      <div className="p-4 bg-[#16171B] border-t border-[#2A2B31] flex gap-2 shrink-0">
        <button
          onClick={onOpenDetail}
          className="flex-1 py-3 rounded-full bg-[#1F2025] border border-[#2A2B31] text-[#ECE7DF] font-bold text-[13.5px] cursor-pointer"
        >
          Workout Log
        </button>
        <button
          onClick={onDone}
          className="flex-1 py-3 rounded-full bg-[#ECE7DF] text-[#0D0E10] font-extrabold text-[13.5px] cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
};
