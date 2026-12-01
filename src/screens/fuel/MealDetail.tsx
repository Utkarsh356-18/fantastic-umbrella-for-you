import React from 'react';
import { Play } from 'lucide-react';
import { Button, Card, ScreenHeader, StatTile } from '../../components/ui';
import { PlannedSlot } from '../../utils/nutritionEngine';

export interface MealDetailProps {
  meal: PlannedSlot;
  eaten: boolean;
  showNumbers: boolean;
  onBack: () => void;
  onToggleEaten: () => void;
  onStartCookMode: () => void;
}

export const MealDetail: React.FC<MealDetailProps> = ({
  meal,
  eaten,
  showNumbers,
  onBack,
  onToggleEaten,
  onStartCookMode,
}) => {
  return (
    <div className="flex flex-col h-full bg-canvas">
      <ScreenHeader
        title={meal.label}
        onBack={onBack}
        backLabel="Back to Fuel plan"
        rightSlot={
          <span className="font-mono-num text-body-sm font-bold text-accent px-2">
            {meal.portion}×
          </span>
        }
      />

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        <Card variant="surface" padding="md" className="space-y-2">
          <div className="text-body-sm font-bold text-muted flex justify-between">
            <span className="text-accent">{meal.meal.cuisine}</span>
            <span>
              {meal.meal.timeMin} min · ₹{meal.meal.costInr}
            </span>
          </div>
          <h2 className="text-title text-ink">{meal.meal.name}</h2>
          <p className="text-body text-muted leading-relaxed">{meal.meal.story}</p>
          <div className="text-body-sm text-muted pt-2 border-t border-border">
            {meal.meal.testedBy}
          </div>
        </Card>

        {showNumbers && (
          <div className="grid grid-cols-4 gap-2">
            <StatTile label="Energy" value={meal.scaledKcal} />
            <StatTile label="Protein" value={`${meal.scaledProtein}g`} tone="accent" />
            <StatTile label="Carbs" value={`${meal.scaledCarbs}g`} />
            <StatTile label="Fats" value={`${meal.scaledFat}g`} />
          </div>
        )}

        <Card variant="surface" padding="md" className="space-y-2">
          <h3 className="text-micro font-bold uppercase text-muted">
            Ingredients (Scaled {meal.portion}×)
          </h3>
          {meal.meal.ingredients.map((ing) => (
            <div
              key={ing.item}
              className="flex justify-between text-body py-1.5 border-b border-border last:border-0"
            >
              <span className="font-medium text-ink">{ing.item}</span>
              <span className="font-mono-num text-muted">{ing.qty}</span>
            </div>
          ))}
        </Card>

        <Card variant="surface" padding="md" className="space-y-2.5">
          <h3 className="text-micro font-bold uppercase text-muted">Steps</h3>
          {meal.meal.steps.map((st, i) => (
            <div key={i} className="flex gap-2.5 text-body text-ink">
              <span className="w-5 h-5 rounded-full bg-elevated text-body-sm font-bold flex items-center justify-center shrink-0">
                {i + 1}
              </span>
              <p>{st}</p>
            </div>
          ))}
        </Card>
      </div>

      <div className="p-4 bg-surface border-t border-border flex gap-2 shrink-0">
        <Button variant="secondary" onClick={onToggleEaten}>
          {eaten ? 'Unmark Eaten' : 'Mark Eaten'}
        </Button>
        <Button
          variant="primary"
          fullWidth
          leftIcon={<Play className="w-4 h-4 fill-current" />}
          onClick={onStartCookMode}
        >
          Cook Mode
        </Button>
      </div>
    </div>
  );
};
