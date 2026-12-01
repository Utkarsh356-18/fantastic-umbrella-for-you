import React, { useState } from 'react';
import { ArrowLeft, Download } from 'lucide-react';
import { LoggedActivity } from '../../types';
import { MuscleMapSvg } from '../../components/MuscleMapSvg';
import { RouteMapSvg } from '../../components/RouteMapSvg';
import {
  computeStrengthTotals,
  formatActivityDate,
  formatDuration,
} from '../../utils/formatters';
import { Button, Pill, ToastBanner, useToast } from '../../components/ui';

export interface ShareablesProps {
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

const TEMPLATES: { key: ShareTemplateKey; label: string }[] = [
  { key: 'stats_map', label: 'Stats + Map' },
  { key: 'front_back', label: 'Front + Back' },
  { key: 'transparent_front', label: 'Transp. Front' },
  { key: 'transparent_back', label: 'Transp. Back' },
  { key: 'compact_volume', label: 'Compact' },
];

export const ShareablesScreen: React.FC<ShareablesProps> = ({ activity, unit, onBack }) => {
  const [template, setTemplate] = useState<ShareTemplateKey>('stats_map');
  const { toast, showToast, dismissToast } = useToast();

  const isStrength = (activity.exercises?.length ?? 0) > 0;
  const totals = computeStrengthTotals(activity.exercises ?? [], unit);
  const isTransparent = template === 'transparent_front' || template === 'transparent_back';

  return (
    <div className="relative flex flex-col h-full bg-canvas text-ink">
      <div className="px-4 py-2 bg-surface border-b border-border flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="w-11 h-11 -ml-2 rounded-full hover:bg-elevated flex items-center justify-center cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 text-ink" />
        </button>
        <h1 className="text-section font-bold text-ink">Shareable Card</h1>
        <span className="text-micro font-semibold text-muted">5 templates</span>
      </div>

      {/* Card Preview */}
      <div className="flex-1 p-5 flex items-center justify-center overflow-y-auto">
        <div
          className={`w-full rounded-3xl p-5 border transition-all ${
            isTransparent
              ? 'bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:12px_12px] bg-surface border-border'
              : 'bg-gradient-to-br from-elevated to-canvas border-border shadow-2xl'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-micro font-extrabold tracking-widest uppercase text-accent">
              KINETA
            </span>
            <span className="text-micro text-muted">
              {formatActivityDate(activity.startedAt)}
            </span>
          </div>

          <div className="text-title font-extrabold leading-tight mb-3 text-ink">
            {activity.title}
          </div>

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
                <div className="rounded-2xl overflow-hidden border border-border">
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
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border text-center">
            <div>
              <div className="text-micro uppercase text-muted font-bold">Time</div>
              <div className="font-mono-num text-card font-bold text-ink">
                {formatDuration(activity.elapsedS)}
              </div>
            </div>
            <div>
              <div className="text-micro uppercase text-muted font-bold">
                {isStrength ? `Volume (${unit})` : 'Distance'}
              </div>
              <div className="font-mono-num text-card font-bold text-ink">
                {activity.hideStats
                  ? 'Hidden'
                  : isStrength
                  ? totals.displayVolume.toLocaleString()
                  : `${activity.distanceKm.toFixed(1)} km`}
              </div>
            </div>
            <div>
              <div className="text-micro uppercase text-muted font-bold">
                {isStrength ? 'Sets' : 'Elev'}
              </div>
              <div className="font-mono-num text-card font-bold text-ink">
                {activity.hideStats
                  ? 'Hidden'
                  : isStrength
                  ? totals.totalSets
                  : `+${activity.elevGainM}m`}
              </div>
            </div>
          </div>

          {(activity.hideStartEnd || activity.hideStats) && (
            <div className="mt-2.5 text-micro text-accent/90 text-center">
              Privacy hides applied from activity settings
            </div>
          )}
        </div>
      </div>

      <ToastBanner toast={toast} onDismiss={dismissToast} />

      {/* Template Picker + Export */}
      <div className="p-4 bg-surface border-t border-border space-y-3 shrink-0">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {TEMPLATES.map((t) => (
            <Pill
              key={t.key}
              active={template === t.key}
              onClick={() => setTemplate(t.key)}
              className="shrink-0"
            >
              {t.label}
            </Pill>
          ))}
        </div>

        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={() =>
            showToast('Image export & feed sharing are preview-only — coming soon', {
              tone: 'info',
            })
          }
          leftIcon={<Download className="w-4 h-4" />}
        >
          Export Image (Coming soon)
        </Button>
      </div>
    </div>
  );
};
