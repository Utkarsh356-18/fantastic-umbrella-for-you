import React from 'react';
import {
  Footprints,
  Bike,
  Dumbbell,
  Mountain,
  Waves,
  Flame,
  Sparkles,
  Activity,
} from 'lucide-react';

interface SportIconProps {
  sportId: string;
  className?: string;
}

export const SportIcon: React.FC<SportIconProps> = ({ sportId, className = 'w-5 h-5' }) => {
  switch (sportId) {
    case 'run':
    case 'trail_run':
    case 'treadmill':
    case 'walk':
      return <Footprints className={className} />;
    case 'ride':
    case 'mtb':
    case 'indoor_ride':
      return <Bike className={className} />;
    case 'weight_training':
    case 'bodyweight':
      return <Dumbbell className={className} />;
    case 'hike':
    case 'ski':
      return <Mountain className={className} />;
    case 'swim':
    case 'rowing':
      return <Waves className={className} />;
    case 'hiit':
      return <Flame className={className} />;
    case 'yoga':
      return <Sparkles className={className} />;
    default:
      return <Activity className={className} />;
  }
};
