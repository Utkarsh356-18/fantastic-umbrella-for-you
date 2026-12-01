import React, { useState } from 'react';
import { Minus, Plus, Shield, SlidersHorizontal, X } from 'lucide-react';
import {
  Button,
  EmptyState,
  ErrorBanner,
  ToastBanner,
  ToastState,
} from '../../components/ui';
import { ScreenStateMode } from '../../types';
import {
  BodyProfileInput,
  DailyTargetResult,
  DayPlanResult,
  DayType,
  PlannedSlot,
} from '../../utils/nutritionEngine';
import { MealCard } from './MealCard';
import { PlateRing } from './PlateRing';

export interface TodayPlanProps {
  profile: BodyProfileInput;
  dayType: DayType;
  sessionMinutes: number;
  target: DailyTargetResult;
  plan: DayPlanResult;
  eatenSlots: Record<string, boolean>;
  showNumbers: boolean;
  stateMode: ScreenStateMode;
  toast: ToastState | null;
  onDismissToast: () => void;
  onRetryState?: () => void;
  onChangeDayType: (dayType: DayType) => void;
  onAdjustSessionMinutes: (delta: number) => void;
  onOpenProfile: () => void;
  onOpenMeal: (slot: PlannedSlot) => void;
  onSwapSlot: (slot: PlannedSlot['slot']) => void;
  onToggleEaten: (slot: PlannedSlot['slot']) => void;
}

export const TodayPlan: React.FC<TodayPlanProps> = ({
  profile,
  dayType,
  sessionMinutes,
  target,
  plan,
  eatenSlots,
  showNumbers,
  stateMode,
  toast,
  onDismissToast,
  onRetryState,
  onChangeDayType,
  onAdjustSessionMinutes,
  onOpenProfile,
  onOpenMeal,
  onSwapSlot,
  onToggleEaten,
}) => {
  const [noticeDismissed, setNoticeDismissed] = useState(false);

  const safetySummary =
    target.safetyNotices.length > 0
      ? target.safetyNotices.length === 1
        ? target.safetyNotices[0]
        : `${target.safetyNotices[0]} (+${target.safetyNotices.length - 1} more)`
      : null;

  return (
    <div className="relative flex flex-col h-full bg-canvas">
      {/* Top Bar */}
      <div className="px-4 pt-3 pb-2.5 bg-surface border-b border-border space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-title tracking-tight text-ink">Fuel</h1>
            <p className="text-body-sm text-muted">
              {profile.diet} · {profile.goal}
            </p>
          </div>

          <Button
            variant="secondary"
            size="sm"
            leftIcon={<SlidersHorizontal className="w-3.5 h-3.5 text-accent" />}
            onClick={onOpenProfile}
          >
            Body &amp; Goal
          </Button>
        </div>

        {/* Compact Row: Training/Rest + ±15m */}
        <div className="flex items-center gap-2">
          <div className="flex-1 grid grid-cols-2 gap-1 bg-elevated p-1 rounded-xl border border-border">
            <button
              type="button"
              onClick={() => onChangeDayType('training')}
              aria-pressed={dayType === 'training'}
              className={`min-h-[38px] rounded-lg text-body-sm font-bold cursor-pointer transition-colors ${
                dayType === 'training' ? 'bg-active text-ink' : 'text-muted'
              }`}
            >
              Training
            </button>
            <button
              type="button"
              onClick={() => onChangeDayType('rest')}
              aria-pressed={dayType === 'rest'}
              className={`min-h-[38px] rounded-lg text-body-sm font-bold cursor-pointer transition-colors ${
                dayType === 'rest' ? 'bg-active text-ink' : 'text-muted'
              }`}
            >
              Rest
            </button>
          </div>

          {dayType === 'training' && (
            <div className="flex items-center bg-elevated border border-border rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => onAdjustSessionMinutes(-15)}
                aria-label="Decrease session minutes by 15"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-muted hover:text-ink cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono-num text-body-sm font-bold text-ink min-w-10 text-center">
                {sessionMinutes}m
              </span>
              <button
                type="button"
                onClick={() => onAdjustSessionMinutes(15)}
                aria-label="Increase session minutes by 15"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-muted hover:text-ink cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Scrollable Today Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3.5 pb-6">
        {stateMode === 'error' && (
          <ErrorBanner
            title="Unable to load fuel plan"
            message="Check your connection or retry calculating today's meals."
            onRetry={onRetryState}
          />
        )}

        {stateMode === 'loading' && (
          <div className="space-y-3.5" aria-busy="true" aria-label="Loading fuel plan">
            <div className="h-44 rounded-2xl bg-surface border border-border animate-pulse" />
            <div className="h-28 rounded-2xl bg-surface border border-border animate-pulse" />
            <div className="h-28 rounded-2xl bg-surface border border-border animate-pulse" />
          </div>
        )}

        {stateMode === 'empty' && (
          <EmptyState
            title="No meals planned yet"
            description="Adjust your diet, allergens, or body goal to generate today's 4-slot plan."
            action={{ label: 'Edit Body & Goal', onClick: onOpenProfile }}
          />
        )}

        {stateMode === 'normal' && (
          <>
            {/* Collapsed single-line dismissible safety notice */}
            {safetySummary && !noticeDismissed && (
              <div
                role="status"
                className="bg-surface rounded-xl border border-border pl-3 pr-1 py-1 flex items-center gap-2 text-body-sm text-ink"
              >
                <Shield className="w-4 h-4 text-accent shrink-0" />
                <span className="flex-1 truncate">{safetySummary}</span>
                <button
                  type="button"
                  onClick={() => setNoticeDismissed(true)}
                  aria-label="Dismiss safety notice"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center text-muted hover:text-ink cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Plate Ring + Daily Brief */}
            <PlateRing
              plan={plan}
              target={target}
              dayType={dayType}
              sessionMinutes={sessionMinutes}
              showNumbers={showNumbers}
            />

            {/* 4 Planned & Portion-Scaled Meal Slots */}
            <section className="space-y-2.5" aria-label="Today's meal slots">
              {plan.slots.map((slotItem) => (
                <MealCard
                  key={slotItem.slot}
                  slotItem={slotItem}
                  eaten={!!eatenSlots[slotItem.slot]}
                  showNumbers={showNumbers}
                  onOpenDetail={() => onOpenMeal(slotItem)}
                  onSwap={() => onSwapSlot(slotItem.slot)}
                  onToggleEaten={() => onToggleEaten(slotItem.slot)}
                />
              ))}
            </section>

            <p className="text-micro text-muted text-center leading-relaxed px-2">
              Estimates via Mifflin-St Jeor &amp; ISSN anchors. Not medical advice.
            </p>
          </>
        )}
      </div>

      <ToastBanner toast={toast} onDismiss={onDismissToast} />
    </div>
  );
};
