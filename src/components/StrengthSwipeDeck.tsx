import React, { useRef } from 'react';
import { Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  GoalCardItem,
  HOME_WORKOUT_CARDS,
  YOGA_CARDS,
  WEIGHT_TRAINING_CARDS,
} from '../screens/workout/programCards';
import { GoalDetailScreen } from '../screens/workout/GoalDetailScreen';

export type { GoalCardItem };
export { HOME_WORKOUT_CARDS, YOGA_CARDS, WEIGHT_TRAINING_CARDS, GoalDetailScreen };

export type ProgramCategory = 'Home' | 'Yoga' | 'Strength';

interface HomeWorkoutSectionProps {
  onSelectGoal: (goal: GoalCardItem) => void;
  category?: ProgramCategory;
  hideTitle?: boolean;
}

export const HorizontalCardRow: React.FC<{
  title?: string;
  cards: GoalCardItem[];
  onSelect: (card: GoalCardItem) => void;
}> = ({ title, cards, onSelect }) => {
  const rowRef = useRef<HTMLDivElement>(null);

  const scrollBy = (delta: number) => {
    rowRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between min-h-[44px]">
        {title ? (
          <h2 className="text-section text-ink">{title}</h2>
        ) : (
          <span className="text-micro uppercase text-muted">Swipe or scroll</span>
        )}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => scrollBy(-220)}
            className="w-11 h-11 rounded-full hover:bg-elevated text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
            aria-label={`Scroll ${title ?? 'programs'} left`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(220)}
            className="w-11 h-11 rounded-full hover:bg-elevated text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
            aria-label={`Scroll ${title ?? 'programs'} right`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={rowRef}
        onWheel={(e) => {
          if (rowRef.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            rowRef.current.scrollLeft += e.deltaY;
          }
        }}
        className="flex gap-2.5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1"
      >
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelect(card)}
            className="snap-start shrink-0 w-36 min-h-[124px] bg-surface rounded-2xl border border-border hover:border-accent/50 p-3 text-left flex flex-col justify-between gap-2.5 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between w-full">
              <div className={`w-8 h-8 rounded-xl ${card.accentBg} flex items-center justify-center`}>
                {card.icon}
              </div>
              <span className="text-[11px] font-semibold text-muted flex items-center gap-0.5 tabular-nums">
                <Clock className="w-3 h-3" />
                {card.duration}
              </span>
            </div>

            <div>
              <div className="text-card text-ink leading-tight">
                {card.title}
              </div>
              <div className="text-[11px] text-muted mt-0.5 truncate">{card.subtitle}</div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-bold text-accent pt-1.5 border-t border-border">
              <span>{card.exercises.length} exercises</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};

export const StrengthSwipeDeck: React.FC<HomeWorkoutSectionProps> = ({
  onSelectGoal,
  category,
  hideTitle = false,
}) => {
  if (category) {
    const cards =
      category === 'Home'
        ? HOME_WORKOUT_CARDS
        : category === 'Yoga'
        ? YOGA_CARDS
        : WEIGHT_TRAINING_CARDS;
    const title =
      hideTitle
        ? undefined
        : category === 'Home'
        ? 'Home Workout'
        : category === 'Yoga'
        ? 'Yoga'
        : 'Weight Training';

    return <HorizontalCardRow title={title} cards={cards} onSelect={onSelectGoal} />;
  }

  return (
    <div className="space-y-4">
      <HorizontalCardRow
        title="Home Workout"
        cards={HOME_WORKOUT_CARDS}
        onSelect={onSelectGoal}
      />
      <HorizontalCardRow
        title="Yoga"
        cards={YOGA_CARDS}
        onSelect={onSelectGoal}
      />
      <HorizontalCardRow
        title="Weight Training"
        cards={WEIGHT_TRAINING_CARDS}
        onSelect={onSelectGoal}
      />
    </div>
  );
};
