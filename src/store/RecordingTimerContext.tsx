import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export interface RecordingTimerState {
  isRecording: boolean;
  isPaused: boolean;
  elapsedS: number;
  distanceKm: number;
  elevGainM: number;
}

export interface RecordingTimerActions {
  startTimer: (opts: {
    isGps: boolean;
    initialElapsedS?: number;
    initialDistanceKm?: number;
    paused?: boolean;
  }) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimer: () => void;
  restoreTimer: (opts: {
    isGps: boolean;
    elapsedS: number;
    distanceKm: number;
    paused?: boolean;
  }) => void;
  seedElapsed: (elapsedS: number, distanceKm?: number, isGps?: boolean) => void;
  getSnapshot: () => RecordingTimerState;
}

const DEFAULT_STATE: RecordingTimerState = {
  isRecording: false,
  isPaused: false,
  elapsedS: 0,
  distanceKm: 0,
  elevGainM: 0,
};

const RecordingTimerStateContext = createContext<RecordingTimerState>(DEFAULT_STATE);
const RecordingTimerActionsContext = createContext<RecordingTimerActions | null>(null);

export const RecordingTimerProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [timerState, setTimerState] = useState<RecordingTimerState>(DEFAULT_STATE);
  const isGpsRef = useRef(false);
  const snapshotRef = useRef<RecordingTimerState>(DEFAULT_STATE);

  useEffect(() => {
    snapshotRef.current = timerState;
  }, [timerState]);

  useEffect(() => {
    if (!timerState.isRecording || timerState.isPaused) return;
    const id = window.setInterval(() => {
      setTimerState((prev) => {
        if (!prev.isRecording || prev.isPaused) return prev;
        const next: RecordingTimerState = {
          ...prev,
          elapsedS: prev.elapsedS + 1,
          distanceKm: isGpsRef.current
            ? +(prev.distanceKm + 0.0033).toFixed(4)
            : prev.distanceKm,
          elevGainM:
            isGpsRef.current && Math.random() > 0.72
              ? prev.elevGainM + 1
              : prev.elevGainM,
        };
        snapshotRef.current = next;
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerState.isRecording, timerState.isPaused]);

  const startTimer = useCallback(
    (opts: {
      isGps: boolean;
      initialElapsedS?: number;
      initialDistanceKm?: number;
      paused?: boolean;
    }) => {
      isGpsRef.current = opts.isGps;
      const next: RecordingTimerState = {
        isRecording: true,
        isPaused: Boolean(opts.paused),
        elapsedS: opts.initialElapsedS ?? 0,
        distanceKm: opts.initialDistanceKm ?? 0,
        elevGainM: 0,
      };
      snapshotRef.current = next;
      setTimerState(next);
    },
    []
  );

  const pauseTimer = useCallback(() => {
    setTimerState((prev) => {
      const next = { ...prev, isPaused: true };
      snapshotRef.current = next;
      return next;
    });
  }, []);

  const resumeTimer = useCallback(() => {
    setTimerState((prev) => {
      const next = { ...prev, isPaused: false };
      snapshotRef.current = next;
      return next;
    });
  }, []);

  const stopTimer = useCallback(() => {
    snapshotRef.current = DEFAULT_STATE;
    setTimerState(DEFAULT_STATE);
  }, []);

  const restoreTimer = useCallback(
    (opts: {
      isGps: boolean;
      elapsedS: number;
      distanceKm: number;
      paused?: boolean;
    }) => {
      isGpsRef.current = opts.isGps;
      const next: RecordingTimerState = {
        isRecording: true,
        isPaused: opts.paused ?? true,
        elapsedS: opts.elapsedS,
        distanceKm: opts.distanceKm,
        elevGainM: 0,
      };
      snapshotRef.current = next;
      setTimerState(next);
    },
    []
  );

  const seedElapsed = useCallback(
    (elapsedS: number, distanceKm = 0, isGps = false) => {
      isGpsRef.current = isGps;
      setTimerState((prev) => {
        const next: RecordingTimerState = {
          ...prev,
          elapsedS,
          distanceKm,
          elevGainM: 0,
        };
        snapshotRef.current = next;
        return next;
      });
    },
    []
  );

  const getSnapshot = useCallback(() => snapshotRef.current, []);

  const actions = useMemo<RecordingTimerActions>(
    () => ({
      startTimer,
      pauseTimer,
      resumeTimer,
      stopTimer,
      restoreTimer,
      seedElapsed,
      getSnapshot,
    }),
    [startTimer, pauseTimer, resumeTimer, stopTimer, restoreTimer, seedElapsed, getSnapshot]
  );

  return (
    <RecordingTimerActionsContext.Provider value={actions}>
      <RecordingTimerStateContext.Provider value={timerState}>
        {children}
      </RecordingTimerStateContext.Provider>
    </RecordingTimerActionsContext.Provider>
  );
};

export function useRecordingTimer(): RecordingTimerState {
  return useContext(RecordingTimerStateContext);
}

export function useRecordingTimerActions(): RecordingTimerActions {
  const ctx = useContext(RecordingTimerActionsContext);
  if (!ctx) {
    throw new Error('useRecordingTimerActions must be used inside <RecordingTimerProvider>');
  }
  return ctx;
}
