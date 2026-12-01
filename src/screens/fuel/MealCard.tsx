import React from 'react';
import { ArrowLeftRight, Check, ChevronRight } from 'lucide-react';
import { Card, Pill } from '../../components/ui';
import { PlannedSlot } from '../../utils/nutritionEngine';

export interface MealCardProps {
  slotItem: PlannedSlot;
  eaten: boolean;
  showNumbers: boolean;
  onOpenDetail: () => void;
  onSwap: () => void;
  onToggleEaten: () => void;
}

export const MealCard: React.FC<MealCardProps> = ({
  slotItem,
  eaten,
  showNumbers,
  onOpenDetail,
  onSwap,
  onToggleEaten,
}) => {
  return (
    <Card
      variant={eaten ? 'elevated' : 'surface'}
      padding="md"
      className={`space-y-2 transition-colors ${eaten ? 'border-success/40' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={onOpenDetail}
          aria-label={`Open ${slotItem.meal.name} recipe`}
          className="min-w-0 flex-1 text-left min-h-[44px] rounded-xl cursor-pointer group"
        >
          <div className="flex items-center gap-2">
            <span className="text-micro font-bold uppercase text-accent">
              {slotItem.label}
            </span>
            <Pill tone={eaten ? 'success' : 'neutral'} className="font-mono-num">
              {eaten ? (
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3 h-3" /> Eaten
                </span>
              ) : (
                `${slotItem.portion}×`
              )}
            </Pill>
          </div>
          <h3 className="text-card font-bold text-ink mt-1 group-hover:text-accent transition-colors flex items-center gap-1">
            <span className="truncate">{slotItem.meal.name}</span>
            <ChevronRight className="w-3.5 h-3.5 text-muted shrink-0" />
          </h3>
          <p className="text-body-sm text-muted mt-0.5 line-clamp-1">
            {slotItem.meal.reason}
          </p>
        </button>

        {showNumbers && (
          <div className="text-right shrink-0 pt-0.5">
            <div className="font-mono-num text-body font-bold text-ink">
              {slotItem.scaledKcal}
            </div>
            <div className="font-mono-num text-micro font-semibold text-muted">
              {slotItem.scaledProtein}g P
            </div>
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onSwap}
          className="min-h-[44px] px-2 -ml-2 rounded-xl text-body-sm font-bold text-muted hover:text-ink inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeftRight className="w-3.5 h-3.5 text-accent" />
          Swap meal
        </button>
        <button
          type="button"
          onClick={onToggleEaten}
          aria-pressed={eaten}
          className={`min-h-[44px] px-3.5 rounded-full text-body-sm font-bold border cursor-pointer transition-colors ${
            eaten
              ? 'bg-active text-ink border-accent'
              : 'bg-accent text-on-accent border-accent hover:bg-accent-hover'
          }`}
        >
          {eaten ? 'Eaten' : 'Mark eaten'}
        </button>
      </div>
    </Card>
  );
};
