import React from 'react';
import { RoutePreview } from '../types';

interface RouteMapSvgProps {
  route?: RoutePreview;
  showGpsDot?: boolean;
  gpsLocked?: boolean;
  gpsLost?: boolean;
  hideStartEnd?: boolean;
  heightClass?: string;
  dark?: boolean;
}

export const RouteMapSvg: React.FC<RouteMapSvgProps> = ({
  route,
  showGpsDot = false,
  gpsLocked = true,
  gpsLost = false,
  hideStartEnd = false,
  heightClass = 'h-48',
  dark = false,
}) => {
  const bgClass = dark ? 'bg-canvas' : 'bg-elevated';
  const gridColor = dark ? 'var(--color-elevated)' : 'var(--color-active)';
  const roadColor = 'var(--color-muted)';
  const roadOpacity = dark ? 0.22 : 0.3;

  return (
    <div className={`relative w-full ${heightClass} ${bgClass} overflow-hidden select-none`}>
      <svg viewBox="0 0 340 190" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
        {/* Subtle topographic / street blocks */}
        <rect x="0" y="0" width="340" height="190" fill="transparent" />
        <path
          d="M 20 20 Q 110 10, 140 70 T 250 110 L 290 175 L 15 175 Z"
          fill="var(--color-success)"
          opacity="0.12"
        />
        <g stroke={gridColor} strokeWidth="1">
          <line x1="0" y1="40" x2="340" y2="40" />
          <line x1="0" y1="95" x2="340" y2="95" />
          <line x1="0" y1="150" x2="340" y2="150" />
          <line x1="70" y1="0" x2="70" y2="190" />
          <line x1="170" y1="0" x2="170" y2="190" />
          <line x1="270" y1="0" x2="270" y2="190" />
        </g>
        {/* Secondary streets */}
        <path
          d="M -10 125 L 120 80 L 210 115 L 350 60"
          fill="none"
          stroke={roadColor}
          strokeOpacity={roadOpacity}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M 110 -10 L 135 195"
          fill="none"
          stroke={roadColor}
          strokeOpacity={roadOpacity}
          strokeWidth="4"
        />

        {/* Route polyline */}
        {route && (
          <>
            <path
              d={route.svgPath}
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.25"
            />
            <path
              d={route.svgPath}
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {hideStartEnd ? (
              <circle
                cx="40"
                cy="130"
                r="22"
                fill="var(--color-canvas)"
                fillOpacity="0.35"
                stroke="var(--color-ink)"
                strokeOpacity="0.5"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
            ) : (
              <>
                <circle
                  cx="40"
                  cy="130"
                  r="5.5"
                  fill="var(--color-success)"
                  stroke="var(--color-ink)"
                  strokeWidth="2"
                />
                <circle
                  cx="275"
                  cy="135"
                  r="5.5"
                  fill="var(--color-canvas)"
                  stroke="var(--color-ink)"
                  strokeWidth="2"
                />
              </>
            )}
          </>
        )}

        {/* Live GPS Dot + Accuracy Halo */}
        {showGpsDot && (
          <g transform="translate(168, 95)">
            {!gpsLost && (
              <circle
                cx="0"
                cy="0"
                r={gpsLocked ? 18 : 28}
                fill={gpsLocked ? 'var(--color-info)' : 'var(--color-accent)'}
                opacity="0.24"
                className="animate-gps-halo"
              />
            )}
            <circle
              cx="0"
              cy="0"
              r="7.5"
              fill={
                gpsLost
                  ? 'var(--color-muted)'
                  : gpsLocked
                  ? 'var(--color-info)'
                  : 'var(--color-accent)'
              }
              stroke="var(--color-ink)"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>

      {hideStartEnd && route && (
        <div className="absolute bottom-2 left-2 bg-canvas/80 text-ink text-[10px] font-medium px-2 py-0.5 rounded-full">
          Start/End Hidden
        </div>
      )}
    </div>
  );
};
