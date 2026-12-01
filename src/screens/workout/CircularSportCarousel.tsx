import React, { useEffect, useRef } from 'react';
import { SPORTS } from '../../data/mockData';
import { SportIcon } from '../../components/SportIcon';
import type { SportType } from '../../types';

interface CircularSportCarouselProps {
  selectedSport: SportType;
  onSelectSport: (s: SportType) => void;
}

export const CircularSportCarousel: React.FC<CircularSportCarouselProps> = ({
  selectedSport,
  onSelectSport,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const scrollTimer = useRef<number | null>(null);
  const isProgrammatic = useRef(false);

  // Center selected sport when changed externally (e.g. from Sport Selector sheet)
  useEffect(() => {
    const idx = SPORTS.findIndex((s) => s.id === selectedSport.id);
    const el = itemRefs.current[idx];
    if (el && containerRef.current) {
      isProgrammatic.current = true;
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      window.setTimeout(() => {
        isProgrammatic.current = false;
      }, 320);
    }
  }, [selectedSport.id]);

  const handleScroll = () => {
    if (isProgrammatic.current || !containerRef.current) return;
    if (scrollTimer.current) window.clearTimeout(scrollTimer.current);

    scrollTimer.current = window.setTimeout(() => {
      const container = containerRef.current;
      if (!container) return;
      const centerX = container.scrollLeft + container.clientWidth / 2;

      let closestIdx = 0;
      let minDist = Infinity;
      itemRefs.current.forEach((btn, idx) => {
        if (!btn) return;
        const btnCenter = btn.offsetLeft + btn.offsetWidth / 2;
        const dist = Math.abs(btnCenter - centerX);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });

      const targetSport = SPORTS[closestIdx];
      if (targetSport && targetSport.id !== selectedSport.id) {
        onSelectSport(targetSport);
      }
    }, 90);
  };

  return (
    <div className="relative pt-0.5">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        onWheel={(e) => {
          if (containerRef.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            containerRef.current.scrollLeft += e.deltaY;
          }
        }}
        className="flex items-center gap-2.5 overflow-x-auto no-scrollbar snap-x snap-mandatory px-[38%] py-1"
      >
        {SPORTS.map((s, idx) => {
          const active = s.id === selectedSport.id;
          return (
            <button
              key={s.id}
              type="button"
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              onClick={() => onSelectSport(s)}
              aria-pressed={active}
              className="snap-center flex flex-col items-center justify-center gap-1 shrink-0 w-14 min-h-[44px] group cursor-pointer"
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  active
                    ? 'bg-active text-ink ring-2 ring-accent ring-offset-2 ring-offset-surface'
                    : 'bg-elevated text-muted group-hover:bg-active group-hover:text-ink'
                }`}
              >
                <SportIcon sportId={s.id} className="w-4.5 h-4.5" />
              </div>
              <span
                className={`text-[10px] leading-tight truncate w-full text-center transition-colors ${
                  active ? 'font-bold text-ink' : 'font-medium text-muted'
                }`}
              >
                {s.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
