import React from 'react';
import { Lock, ShieldAlert, Utensils } from 'lucide-react';
import { Button, Card, Pill, StatTile } from '../../components/ui';
import { useNutrition } from '../../store';

export const ProfileFuelSummary: React.FC<{
  onOpenFuelTab: () => void;
}> = ({ onOpenFuelTab }) => {
  const { dayType, sessionMinutes, ageDerivedFromUnder18, target } = useNutrition();

  return (
    <div className="space-y-3">
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-micro font-bold uppercase text-accent flex items-center gap-1.5">
            <Utensils className="w-3.5 h-3.5" />
            Today&apos;s Fuel Target
          </span>
          <div className="flex items-center gap-1.5">
            <Pill tone={dayType === 'training' ? 'accent' : 'neutral'}>
              {dayType === 'training' ? `Training · ${sessionMinutes}m` : 'Rest Day'}
            </Pill>
            <Lock className="w-3.5 h-3.5 text-muted" aria-label="Private by default" />
          </div>
        </div>

        {target ? (
          <>
            <div className="grid grid-cols-2 gap-2">
              <StatTile
                label="Daily Target"
                value={target.kcal}
                unit="kcal"
                hint={`${target.kcalMin}–${target.kcalMax} kcal`}
                tone="accent"
              />
              <StatTile
                label="Protein"
                value={target.proteinG}
                unit="g"
                hint={`Age profile: ${ageDerivedFromUnder18}y`}
                tone="success"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <StatTile label="Carbs" value={target.carbsG} unit="g" tone="info" />
              <StatTile label="Fats" value={target.fatG} unit="g" />
            </div>
          </>
        ) : (
          <p className="text-body-sm text-muted">
            Complete Fuel onboarding to compute your personalized daily targets.
          </p>
        )}

        {target && target.safetyNotices.length > 0 && (
          <div className="p-2.5 rounded-xl bg-elevated border border-border flex items-start gap-2 text-[11.5px] text-muted">
            <ShieldAlert className="w-4 h-4 text-accent shrink-0 mt-0.5" />
            <span>{target.safetyNotices[0]}</span>
          </div>
        )}

        <Button variant="secondary" fullWidth onClick={onOpenFuelTab}>
          Open Fuel Tab →
        </Button>
      </Card>
    </div>
  );
};
