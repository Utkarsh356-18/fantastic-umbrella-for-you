import React, { useState } from 'react';
import { ArrowLeft, Award, Copy, MessageCircle, Share2, Utensils } from 'lucide-react';
import { LoggedActivity } from '../../types';
import { formatDuration } from '../../utils/formatters';
import { Button, Card, Pill, ToastBanner, useToast } from '../../components/ui';

export interface SavedSuccessProps {
  activity: LoggedActivity;
  onShareCard: () => void;
  onOpenDetail: () => void;
  onOpenNutritionMeal: () => void;
  onDone: () => void;
}

export const SavedSuccessScreen: React.FC<SavedSuccessProps> = ({
  activity,
  onShareCard,
  onOpenDetail,
  onOpenNutritionMeal,
  onDone,
}) => {
  const [copied, setCopied] = useState(false);
  const { toast, showToast, dismissToast } = useToast();

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}/#activity/${activity.id}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        showToast('Activity link copied to clipboard', { tone: 'success' });
        return;
      }
    } catch {
      // Clipboard API unavailable in this browser context
    }
    showToast('Shareable link preview — copy unavailable in prototype', { tone: 'info' });
  };

  return (
    <div className="relative flex flex-col h-full bg-canvas text-ink">
      <div className="px-4 py-2 bg-surface border-b border-border flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onDone}
          aria-label="Back to workout home"
          className="w-11 h-11 -ml-2 rounded-full hover:bg-elevated flex items-center justify-center cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 text-ink" />
        </button>
        <span className="text-card font-bold text-ink">Activity Saved</span>
        <button
          type="button"
          onClick={onOpenDetail}
          className="min-h-[44px] px-2 -mr-2 text-body-sm font-bold text-accent cursor-pointer"
        >
          Details
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {/* Saved Header & Real Highlights */}
        <Card variant="surface" padding="md" className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-micro font-bold uppercase tracking-wider text-success">
              {activity.privacy === 'Only me'
                ? 'Saved privately (Only me)'
                : `Posted to ${activity.privacy.toLowerCase()}`}
            </span>
            <Award className="w-4.5 h-4.5 text-accent" />
          </div>
          <h2 className="text-title font-extrabold text-ink leading-tight">
            {activity.title}
          </h2>
          <div className="font-mono-num text-card font-bold text-muted">
            {formatDuration(activity.elapsedS)}
            {activity.distanceKm > 0 ? ` · ${activity.distanceKm.toFixed(2)} km` : ''}
            {activity.exercises ? ` · ${activity.exercises.length} exercises` : ''}
          </div>
        </Card>

        {/* Share Options */}
        {activity.privacy !== 'Only me' && (
          <Card variant="surface" padding="md" className="space-y-3">
            <div className="text-body-sm font-bold uppercase tracking-wider text-muted">
              Share
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={onShareCard}
                className="min-h-[56px] p-2.5 rounded-xl bg-elevated hover:bg-active border border-border flex flex-col items-center justify-center gap-1 text-micro font-bold text-ink cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-accent" />
                <span>Story card</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  showToast('WhatsApp share is a preview — coming soon', { tone: 'info' })
                }
                className="min-h-[56px] p-2.5 rounded-xl bg-elevated hover:bg-active border border-border flex flex-col items-center justify-center gap-1 text-micro font-bold text-ink cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-success" />
                <span>WhatsApp</span>
                <Pill tone="neutral" className="text-[9px] px-1.5 py-0">
                  Preview
                </Pill>
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="min-h-[56px] p-2.5 rounded-xl bg-elevated hover:bg-active border border-border flex flex-col items-center justify-center gap-1 text-micro font-bold text-ink cursor-pointer"
              >
                <Copy className="w-4 h-4 text-muted" />
                <span>{copied ? 'Copied!' : 'Copy link'}</span>
              </button>
            </div>
          </Card>
        )}

        {/* Context-Aware Next Step -> Nutrition Tab */}
        <Card variant="elevated" padding="md" className="space-y-2.5 bg-active/70">
          <div className="text-micro font-bold uppercase tracking-widest text-accent">
            Next Step · Recovery Fuel
          </div>
          <div className="text-section font-bold text-ink">
            Recovery meal: Dal, rice and curd (20 min)
          </div>
          <p className="text-body-sm text-muted">
            Replenishes glycogen and supports muscle repair after today&apos;s session.
          </p>
          <Button
            variant="secondary"
            fullWidth
            onClick={onOpenNutritionMeal}
            leftIcon={<Utensils className="w-3.5 h-3.5 text-accent" />}
            className="bg-ink text-canvas border-transparent hover:opacity-90"
          >
            View meal in Fuel
          </Button>
        </Card>
      </div>

      <ToastBanner toast={toast} onDismiss={dismissToast} />

      <div className="p-4 bg-surface border-t border-border flex gap-2 shrink-0">
        <Button variant="secondary" fullWidth onClick={onOpenDetail} className="flex-1">
          Workout Log
        </Button>
        <Button variant="primary" fullWidth onClick={onDone} className="flex-1">
          Done
        </Button>
      </div>
    </div>
  );
};
