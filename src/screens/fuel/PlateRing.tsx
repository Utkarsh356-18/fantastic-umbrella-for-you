import React from 'react';
import { Sparkles, Utensils } from 'lucide-react';
import { Card } from '../../components/ui';
import { DailyTargetResult, DayPlanResult, DayType } from '../../utils/nutritionEngine';

export interface PlateRingProps {
  plan: DayPlanResult;
  target: DailyTargetResult;
  dayType: DayType;
  sessionMinutes: number;
  showNumbers: boolean;
}

export const PlateRing: React.FC<PlateRingProps> = ({
  plan,
  target,
  dayType,
  sessionMinutes,
  showNumbers,
}) => {
  const pKcal = plan.totalProtein * 4;
  const cKcal = plan.totalCarbs * 4;
  const fKcal = plan.totalFat * 9;
  const sumMacroKcal = Math.max(1, pKcal + cKcal + fKcal);
  const pShare = (pKcal / sumMacroKcal) * 100;
  const cShare = (cKcal / sumMacroKcal) * 100;
  const fShare = Math.max(0, 100 - pShare - cShare);

  const radius = 36;
  const circ = 2 * Math.PI * radius;
  const pLen = (pShare / 100) * circ;
  const cLen = (cShare / 100) * circ;
  const fLen = (fShare / 100) * circ;

  return (
    <Card variant="surface" padding="md" className="space-y-3.5">
      <div className="flex items-center gap-4">
        {/* SVG Plate Ring: Accent (Protein), Info (Carbs), Success (Fats) */}
        <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 90 90" aria-hidden="true">
            <circle
              cx="45"
              cy="45"
              r={radius}
              fill="none"
              className="stroke-active"
              strokeWidth="10"
            />
            <circle
              cx="45"
              cy="45"
              r={radius}
              fill="none"
              className="stroke-accent"
              strokeWidth="10"
              strokeDasharray={`${pLen} ${circ}`}
              strokeDashoffset={0}
            />
            <circle
              cx="45"
              cy="45"
              r={radius}
              fill="none"
              className="stroke-info"
              strokeWidth="10"
              strokeDasharray={`${cLen} ${circ}`}
              strokeDashoffset={-pLen}
            />
            <circle
              cx="45"
              cy="45"
              r={radius}
              fill="none"
              className="stroke-success"
              strokeWidth="10"
              strokeDasharray={`${fLen} ${circ}`}
              strokeDashoffset={-(pLen + cLen)}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            {showNumbers ? (
              <>
                <span className="font-mono-num text-card font-extrabold text-ink leading-none">
                  {plan.totalKcal}
                </span>
                <span className="text-[9px] font-bold uppercase text-muted mt-0.5">kcal</span>
              </>
            ) : (
              <Utensils className="w-5 h-5 text-ink" />
            )}
          </div>
        </div>

        {/* Daily Brief */}
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-1 text-micro font-bold uppercase text-accent">
            <Sparkles className="w-3 h-3" />
            Daily Brief
          </div>
          <p className="text-body text-ink leading-relaxed">
            {dayType === 'training'
              ? `Training day, ${sessionMinutes} min. ${
                  showNumbers
                    ? `Target ~${target.proteinG} g protein and ${target.kcal.toLocaleString()} kcal.`
                    : 'Anchor protein across each meal and keep carbs steady around your session.'
                }`
              : `Rest day. ${
                  showNumbers
                    ? `Protein stays steady at ~${target.proteinG} g with a lighter ${target.kcal.toLocaleString()} kcal plate.`
                    : 'Muscles rebuild today, so protein stays steady while portions ease back.'
                }`}
          </p>
        </div>
      </div>

      {/* Macro Legend */}
      <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-border text-body-sm">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-accent shrink-0" />
          <div>
            <div className="font-bold text-ink">Protein</div>
            {showNumbers && (
              <div className="font-mono-num text-muted">
                {plan.totalProtein}/{target.proteinG}g
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-info shrink-0" />
          <div>
            <div className="font-bold text-ink">Carbs</div>
            {showNumbers && (
              <div className="font-mono-num text-muted">
                {plan.totalCarbs}/{target.carbsG}g
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-success shrink-0" />
          <div>
            <div className="font-bold text-ink">Fats</div>
            {showNumbers && (
              <div className="font-mono-num text-muted">
                {plan.totalFat}/{target.fatG}g
              </div>
            )}
          </div>
        </div>
      </div>

      {showNumbers && (
        <div className="text-body-sm font-semibold text-muted flex items-center justify-between pt-0.5">
          <span>
            Range: {target.kcalMin.toLocaleString()}–{target.kcalMax.toLocaleString()} kcal
          </span>
          <span className="font-mono-num font-bold text-ink">{plan.matchPct}% match</span>
        </div>
      )}

      {plan.qualityNote && (
        <div className="p-2.5 rounded-xl bg-elevated border border-border text-body-sm text-ink">
          {plan.qualityNote}
        </div>
      )}
    </Card>
  );
};
