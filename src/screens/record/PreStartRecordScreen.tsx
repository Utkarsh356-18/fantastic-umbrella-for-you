import React, { useEffect, useState } from 'react';
import { AlertTriangle, ChevronDown, MapPin, Play } from 'lucide-react';
import { RoutePreview, ScreenStateMode, SportType } from '../../types';
import { ROUTES } from '../../data/mockData';
import { RouteMapSvg } from '../../components/RouteMapSvg';
import { SportIcon } from '../../components/SportIcon';
import { BottomSheet, Button, ErrorBanner, Pill } from '../../components/ui';

export interface PreStartProps {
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
  const poorSignal = sport.isGps && stateMode === 'empty';
  const startDisabled = sport.isGps && (gpsAcquiring || gpsError);

  const gpsTone = gpsError
    ? 'danger'
    : gpsAcquiring || poorSignal
    ? 'accent'
    : 'success';

  return (
    <div className="relative flex flex-col h-full bg-canvas text-ink">
      {/* Top Bar */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between">
        <button
          type="button"
          onClick={onClose}
          className="w-11 h-11 rounded-full bg-canvas/85 backdrop-blur border border-border flex items-center justify-center cursor-pointer"
          aria-label="Close recorder"
        >
          <ChevronDown className="w-5 h-5 text-ink" />
        </button>

        {sport.isGps ? (
          <Pill tone={gpsTone}>
            <span className="w-2 h-2 rounded-full bg-current" />
            {gpsError
              ? 'Location Denied'
              : gpsAcquiring
              ? 'Finding GPS…'
              : poorSignal
              ? 'Poor GPS (30s) · Ready'
              : 'GPS Locked'}
          </Pill>
        ) : (
          <Pill tone="neutral">Indoor / Timer Mode</Pill>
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
          <div className="absolute inset-x-4 top-16">
            <ErrorBanner
              title="Location permission required"
              message="Enable precise location in system settings to record GPS routes."
              onRetry={() => setLocationOverrideGranted(true)}
              retryLabel="Grant Location Access"
            />
          </div>
        )}

        {poorSignal && (
          <div className="absolute inset-x-4 top-16 bg-surface/95 border border-accent/40 text-accent rounded-xl px-3.5 py-2.5 text-body-sm font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Weak GPS signal after 30s — you can start anyway.
          </div>
        )}

        {sport.isGps && (
          <button
            type="button"
            onClick={() => setRoutePickerOpen(true)}
            className="absolute bottom-4 right-4 min-h-[44px] px-4 py-2 rounded-full bg-canvas/90 backdrop-blur border border-border text-body-sm font-bold text-ink flex items-center gap-1.5 hover:bg-elevated cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 text-accent" />
            {selectedRoute ? selectedRoute.name : 'Add Route'}
          </button>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="p-4 bg-surface border-t border-border shrink-0">
        <div className="flex items-center justify-between gap-3">
          <Button
            variant="secondary"
            onClick={onOpenSportSelector}
            leftIcon={<SportIcon sportId={sport.id} className="w-4 h-4 text-accent" />}
            rightIcon={<ChevronDown className="w-4 h-4 text-muted" />}
          >
            {sport.name}
          </Button>

          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={startDisabled}
            onClick={onStartRecording}
            leftIcon={<Play className="w-4 h-4 fill-current" />}
            className="flex-1"
          >
            {gpsAcquiring ? 'Acquiring GPS…' : 'Start'}
          </Button>
        </div>
      </div>

      {/* Route Picker Bottom Sheet */}
      <BottomSheet
        open={routePickerOpen}
        onClose={() => setRoutePickerOpen(false)}
        title="Choose Saved Route"
      >
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              onSelectRoute(undefined);
              setRoutePickerOpen(false);
            }}
            className="w-full min-h-[44px] p-3 rounded-xl bg-elevated/70 hover:bg-elevated text-left text-body font-semibold text-ink cursor-pointer"
          >
            No route (Free record)
          </button>
          {ROUTES.map((r) => (
            <button
              type="button"
              key={r.id}
              onClick={() => {
                onSelectRoute(r);
                setRoutePickerOpen(false);
              }}
              className="w-full min-h-[44px] p-3 rounded-xl bg-elevated/70 hover:bg-elevated text-left flex items-center justify-between cursor-pointer"
            >
              <div>
                <div className="text-body font-bold text-ink">{r.name}</div>
                <div className="text-micro text-muted">{r.surface}</div>
              </div>
              <span className="text-body-sm font-mono-num text-accent font-bold">
                {r.distanceKm} km
              </span>
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
};
