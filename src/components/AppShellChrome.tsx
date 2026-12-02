import React from 'react';
import {
  AlertOctagon,
  Compass,
  Home,
  PlayCircle,
  User,
  Utensils,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  BleSensor,
  BottomTab,
  GuidedWorkout,
  PrivacyLevel,
  RoutePreview,
  ScreenId,
  ScreenStateMode,
  SportType,
} from '../types';
import { useRecordingTimer } from '../store';
import { LiveRecordScreen, SaveActivityScreen } from '../screens/RecordFlowScreens';

export const LiveRecordSlot: React.FC<{
  sport: SportType;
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
}> = (props) => {
  const { elapsedS, distanceKm, elevGainM, isPaused } = useRecordingTimer();
  return (
    <LiveRecordScreen
      {...props}
      elapsedS={elapsedS}
      distanceKm={distanceKm}
      elevGainM={elevGainM}
      isPaused={isPaused}
    />
  );
};

export const SaveActivitySlot: React.FC<{
  sport: SportType;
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
}> = (props) => {
  const { elapsedS, distanceKm, elevGainM } = useRecordingTimer();
  return (
    <SaveActivityScreen
      {...props}
      elapsedS={elapsedS}
      distanceKm={distanceKm}
      elevGainM={elevGainM}
    />
  );
};

export const StatusBar: React.FC<{ clockStr: string; offline: boolean }> = ({
  clockStr,
  offline,
}) => (
  <div className="h-9 min-[430px]:h-11 bg-surface px-4 min-[430px]:px-6 flex items-center justify-between shrink-0 select-none z-20 border-b border-border">
    <span className="text-[12px] font-bold tabular-nums text-ink">{clockStr}</span>
    <div className="hidden min-[430px]:block w-24 h-6 bg-canvas border border-border rounded-full" />
    <div className="flex items-center gap-1.5 text-[11px] font-bold text-ink">
      {offline ? (
        <WifiOff className="w-3.5 h-3.5 text-accent" />
      ) : (
        <Wifi className="w-3.5 h-3.5" />
      )}
      <span>92%</span>
    </div>
  </div>
);

export const OfflineBanner: React.FC<{ onReconnect: () => void }> = ({ onReconnect }) => (
  <div className="bg-accent/12 border-b border-accent/30 px-3.5 py-1.5 text-[11px] font-semibold text-accent flex items-center justify-between z-30 shrink-0">
    <span>Offline mode · Activities queued locally</span>
    <button type="button" onClick={onReconnect} className="font-bold underline cursor-pointer">
      Reconnect
    </button>
  </div>
);

export const DiscardUndoToast: React.FC<{
  sportName: string;
  onUndo: () => void;
  onDismiss: () => void;
}> = ({ sportName, onUndo, onDismiss }) => (
  <div className="absolute bottom-20 inset-x-4 z-40 bg-active text-ink rounded-2xl px-3.5 py-2.5 shadow-xl flex items-center justify-between gap-2 text-[12px]">
    <span className="truncate">Discarded {sportName} session</span>
    <div className="flex items-center gap-2 shrink-0">
      <button type="button" onClick={onUndo} className="font-bold text-accent cursor-pointer">
        Undo
      </button>
      <button type="button" onClick={onDismiss} className="text-muted cursor-pointer">
        Dismiss
      </button>
    </div>
  </div>
);

export const CrashRecoveryModal: React.FC<{
  onSaveNow: () => void;
  onResume: () => void;
}> = ({ onSaveNow, onResume }) => (
  <div className="absolute inset-0 z-50 bg-black/60 flex items-center justify-center p-5">
    <div className="bg-surface rounded-3xl p-5 w-full space-y-3 shadow-2xl border border-border">
      <div className="flex items-center gap-2 text-accent font-bold text-[13px]">
        <AlertOctagon className="w-5 h-5" />
        Unfinished Session Detected
      </div>
      <h3 className="text-[17px] font-extrabold text-ink">
        Resume or save what was recorded?
      </h3>
      <p className="text-[12.5px] text-muted leading-relaxed">
        Recovered 24:18 · 4.32 km Run from local store before the app closed.
      </p>
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={onSaveNow}
          className="flex-1 py-2.5 rounded-xl bg-elevated border border-border text-[13px] font-bold text-ink min-h-[44px]"
        >
          Save Now
        </button>
        <button
          type="button"
          onClick={onResume}
          className="flex-1 py-2.5 rounded-xl bg-accent text-on-accent text-[13px] font-bold min-h-[44px]"
        >
          Resume
        </button>
      </div>
    </div>
  </div>
);

const NAV_TABS: ReadonlyArray<{
  id: BottomTab;
  icon: typeof Home;
  target: ScreenId;
}> = [
  { id: 'Home', icon: Home, target: 'HOME_TAB' },
  { id: 'Discover', icon: Compass, target: 'EXPLORE_TAB' },
  { id: 'Workout', icon: PlayCircle, target: 'S1' },
  { id: 'Nutrition', icon: Utensils, target: 'COMMUNITY_TAB' },
  { id: 'Profile', icon: User, target: 'YOU_TAB' },
];

export const BottomNavBar: React.FC<{
  activeTab: BottomTab;
  onSelectTab: (tab: BottomTab, target: ScreenId) => void;
}> = ({ activeTab, onSelectTab }) => (
  <nav className="h-16 bg-surface border-t border-border px-2 flex items-center justify-around shrink-0">
    {NAV_TABS.map((tab) => {
      const Icon = tab.icon;
      const active = activeTab === tab.id;
      return (
        <button
          type="button"
          key={tab.id}
          onClick={() => onSelectTab(tab.id, tab.target)}
          className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-xl transition-colors cursor-pointer min-h-[44px] ${
            active ? 'text-accent' : 'text-muted hover:text-ink'
          }`}
        >
          <Icon className="w-5 h-5" />
          <span className="text-[10px] font-bold">{tab.id}</span>
        </button>
      );
    })}
  </nav>
);
