import React, { useState } from 'react';
import { Camera, Check, ChevronRight, EyeOff, WifiOff } from 'lucide-react';
import { PrivacyLevel, SportType } from '../../types';
import { SportIcon } from '../../components/SportIcon';
import { formatDuration, getSuggestedTitleByTime } from '../../utils/formatters';
import { Button, Card, Pill, ToastBanner, useToast } from '../../components/ui';

export interface SaveActivityProps {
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
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const { toast, showToast, dismissToast } = useToast();

  const toggleTag = (t: string) => {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const handleSave = () => {
    onSave({ title, description, privacy, hideStartEnd, hideStats, effort, tags });
  };

  return (
    <div className="relative flex flex-col h-full bg-canvas text-ink">
      <div className="px-4 py-2 bg-surface border-b border-border flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onDiscard}
          className="min-h-[44px] px-2 -ml-2 text-body font-semibold text-danger-text cursor-pointer"
        >
          Discard
        </button>
        <h1 className="text-section font-bold text-ink">Review activity</h1>
        <button
          type="button"
          onClick={handleSave}
          className="min-h-[44px] px-2 -mr-2 text-body font-bold text-accent cursor-pointer"
        >
          Save
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {offline && (
          <div className="bg-accent/15 border border-accent/35 rounded-xl p-3 flex items-center gap-2.5 text-body-sm text-accent">
            <WifiOff className="w-4 h-4 shrink-0" />
            Offline — will upload when you&apos;re online.
          </div>
        )}

        {/* Live Feed Card Preview */}
        <Card variant="surface" padding="md" className="space-y-1.5">
          <div className="flex items-center justify-between text-micro font-bold uppercase tracking-wider text-muted">
            <span>Feed Preview</span>
            <Pill tone="neutral">{privacy}</Pill>
          </div>
          <div className="flex items-center gap-2.5 pt-0.5">
            <div className="w-9 h-9 rounded-xl bg-active text-ink flex items-center justify-center shrink-0">
              <SportIcon sportId={sport.id} className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <div className="text-card font-bold text-ink truncate">
                {title || sport.name}
              </div>
              <div className="text-body-sm text-muted font-mono-num">
                {formatDuration(elapsedS)}
                {sport.isGps ? ` · ${distanceKm.toFixed(2)} km · +${elevGainM}m` : ''}
                {hideStats ? ' · Stats hidden' : ''}
              </div>
            </div>
          </div>
        </Card>

        {/* Title (Smart Default) */}
        <Card variant="surface" padding="md" className="space-y-1.5">
          <label
            htmlFor="activity-title-input"
            className="block text-micro font-bold uppercase tracking-wider text-muted"
          >
            Title
          </label>
          <input
            id="activity-title-input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-card font-semibold text-ink"
          />
          <div className="text-micro text-muted">Suggested from time, place and type</div>
        </Card>

        {/* How did it feel? (1-10) */}
        <Card variant="surface" padding="md" className="space-y-2">
          <div className="flex justify-between text-body-sm font-bold">
            <span className="text-muted uppercase tracking-wider text-micro">
              How did it feel?
            </span>
            <span className="text-accent tabular-nums">{effort} / 10</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={effort}
            onChange={(e) => setEffort(Number(e.target.value))}
            aria-label="Perceived effort from 1 to 10"
            className="w-full accent-accent"
          />
          <div className="flex justify-between text-micro text-muted">
            <span>Easy</span>
            <span>All out</span>
          </div>
        </Card>

        {/* Who can see it */}
        <Card variant="surface" padding="md" className="space-y-2">
          <div className="text-micro font-bold uppercase tracking-wider text-muted">
            Who can see it
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(['Everyone', 'Followers', 'Only me'] as PrivacyLevel[]).map((p) => {
              const active = privacy === p;
              return (
                <button
                  type="button"
                  key={p}
                  onClick={() => setPrivacy(p)}
                  aria-pressed={active}
                  className={`min-h-[44px] py-2 rounded-full text-body-sm font-bold border cursor-pointer ${
                    active
                      ? 'bg-accent text-on-accent border-accent'
                      : 'bg-elevated text-muted border-border hover:text-ink'
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
          <p className="text-body-sm text-muted">{PRIVACY_HELP[privacy]}</p>
        </Card>

        {/* Photos (honest preview stub) */}
        <button
          type="button"
          onClick={() =>
            showToast('Photo attachments are a preview — coming soon', { tone: 'info' })
          }
          className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-surface border border-dashed border-border text-body-sm font-semibold text-muted flex items-center justify-between hover:bg-elevated cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Camera className="w-4 h-4" />
            Add Photos
          </span>
          <Pill tone="neutral">Coming soon</Pill>
        </button>

        {/* Single Collapsed "More options" Accordion */}
        <Card variant="surface" padding="none" className="overflow-hidden">
          <button
            type="button"
            onClick={() => setShowMoreOptions((v) => !v)}
            aria-expanded={showMoreOptions}
            className="w-full min-h-[44px] px-4 py-3 flex items-center justify-between text-body font-bold text-ink cursor-pointer hover:bg-elevated/50"
          >
            <span>More options</span>
            <span className="flex items-center gap-2 text-micro text-muted font-semibold">
              Description · Privacy · Tags
              <ChevronRight
                className={`w-4 h-4 text-muted transition-transform ${
                  showMoreOptions ? 'rotate-90' : ''
                }`}
              />
            </span>
          </button>

          {showMoreOptions && (
            <div className="border-t border-border divide-y divide-border">
              {/* Description */}
              <div className="p-3.5 space-y-1.5">
                <label
                  htmlFor="activity-desc-input"
                  className="block text-micro font-bold uppercase tracking-wider text-muted"
                >
                  Description
                </label>
                <textarea
                  id="activity-desc-input"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="How did it feel?"
                  className="w-full px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink resize-none"
                />
              </div>

              {/* More Privacy */}
              <div className="p-3.5 space-y-2">
                <div className="text-micro font-bold uppercase tracking-wider text-muted">
                  More privacy
                </div>
                <button
                  type="button"
                  onClick={() => setHideStartEnd((v) => !v)}
                  aria-pressed={hideStartEnd}
                  className="w-full min-h-[44px] flex items-center justify-between text-body-sm font-semibold text-ink cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <EyeOff className="w-4 h-4 text-muted" />
                    Hide map start &amp; end
                  </span>
                  <Check className={`w-4 h-4 ${hideStartEnd ? 'text-accent' : 'text-border'}`} />
                </button>
                <button
                  type="button"
                  onClick={() => setHideStats((v) => !v)}
                  aria-pressed={hideStats}
                  className="w-full min-h-[44px] flex items-center justify-between text-body-sm font-semibold text-ink cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <EyeOff className="w-4 h-4 text-muted" />
                    Hide pace / volume in shareables
                  </span>
                  <Check className={`w-4 h-4 ${hideStats ? 'text-accent' : 'text-border'}`} />
                </button>
              </div>

              {/* Tags */}
              <div className="p-3.5 space-y-2">
                <div className="text-micro font-bold uppercase tracking-wider text-muted">
                  Tags
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TAG_OPTIONS.map((t) => {
                    const active = tags.includes(t);
                    return (
                      <Pill
                        key={t}
                        active={active}
                        onClick={() => toggleTag(t)}
                      >
                        {t}
                      </Pill>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      <ToastBanner toast={toast} onDismiss={dismissToast} />

      {/* Sticky Save Activity Button */}
      <div className="p-4 bg-surface border-t border-border shrink-0">
        <Button variant="primary" size="lg" fullWidth onClick={handleSave}>
          {offline ? 'Save Locally (Pending Upload)' : 'Save activity'}
        </Button>
      </div>
    </div>
  );
};
