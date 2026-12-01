import React from 'react';
import { X } from 'lucide-react';
import { Button, Card } from '../../components/ui';
import { PlannedSlot } from '../../utils/nutritionEngine';

export interface CookModeProps {
  meal: PlannedSlot;
  stepIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}

export const CookMode: React.FC<CookModeProps> = ({
  meal,
  stepIndex,
  onPrev,
  onNext,
  onClose,
}) => {
  const step = meal.meal.steps[stepIndex];
  const isLast = stepIndex >= meal.meal.steps.length - 1;

  return (
    <div className="flex flex-col h-full bg-canvas text-ink">
      <div className="px-4 py-2.5 bg-surface border-b border-border flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close cook mode"
          className="min-w-[44px] min-h-[44px] -ml-2 rounded-full hover:bg-elevated flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5 text-ink" />
        </button>
        <span className="text-body font-bold truncate px-2">
          Cook Mode · {meal.meal.name}
        </span>
        <span className="font-mono-num text-body-sm font-bold text-accent shrink-0">
          {stepIndex + 1}/{meal.meal.steps.length}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col justify-between gap-4">
        <Card variant="surface" padding="md" className="space-y-2">
          <div className="text-micro font-bold uppercase text-muted">
            Scaled Portion · {meal.portion}×
          </div>
          {meal.meal.ingredients.map((ing) => (
            <div key={ing.item} className="flex justify-between text-body">
              <span className="text-ink">{ing.item}</span>
              <span className="font-mono-num text-muted">{ing.qty}</span>
            </div>
          ))}
        </Card>

        <Card variant="surface" padding="md" className="rounded-3xl p-5 space-y-2 my-auto">
          <div className="text-micro font-bold uppercase tracking-widest text-accent">
            Step {stepIndex + 1}
          </div>
          <p className="text-[18px] font-bold leading-snug text-ink">{step}</p>
        </Card>

        <div className="flex gap-2.5">
          <Button variant="secondary" disabled={stepIndex === 0} onClick={onPrev}>
            Prev
          </Button>
          <Button variant="primary" fullWidth onClick={onNext}>
            {isLast ? 'Done & Mark Eaten' : 'Next Step'}
          </Button>
        </div>
      </div>
    </div>
  );
};
