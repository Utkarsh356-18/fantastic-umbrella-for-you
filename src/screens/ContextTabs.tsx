import React from 'react';
import { ChevronRight, Target, WifiOff, Clock, MapPin, Users, Trophy, Play, MessageCircle } from 'lucide-react';
import { FocusState, LoggedActivity, RoutePreview } from '../types';
import { FOCUS_LABELS, ROUTES, SPORTS } from '../data/mockData';
import { SportIcon } from '../components/SportIcon';
import { RouteMapSvg } from '../components/RouteMapSvg';
import { formatDuration } from '../utils/formatters';

export const HomeFeedTab: React.FC<{
  activities: LoggedActivity[];
  onOpenActivity: (a: LoggedActivity) => void;
  onOpenDm: () => void;
}> = ({ activities, onOpenActivity, onOpenDm }) => (
  <div className="flex flex-col h-full bg-[#0D0E10]">
    <div className="px-4 py-3 bg-[#16171B] border-b border-[#2A2B31] flex items-center justify-between">
      <div>
        <h1 className="text-[20px] font-extrabold text-[#ECE7DF]">Home</h1>
        <p className="text-[11px] text-[#A39D93]">Your saved activities &amp; feed</p>
      </div>
      <button
        onClick={onOpenDm}
        className="relative p-2 rounded-full hover:bg-[#1F2025] text-[#ECE7DF] transition-colors cursor-pointer"
        aria-label="Direct Messages"
        title="Direct Messages"
      >
        <MessageCircle className="w-5.5 h-5.5" />
        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#F0A31A] text-[#0D0E10] text-[9.5px] font-bold flex items-center justify-center border border-white">
          2
        </span>
      </button>
    </div>
    <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3">
      {activities.map((a) => {
        const sport = SPORTS.find((s) => s.id === a.sportId) ?? SPORTS[0];
        return (
          <div
            key={a.id}
            onClick={() => onOpenActivity(a)}
            className="bg-[#16171B] rounded-2xl border border-[#2A2B31] overflow-hidden cursor-pointer hover:border-[#3A3B42] transition-colors"
          >
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#ECE7DF] text-[#0D0E10] flex items-center justify-center">
                    <SportIcon sportId={a.sportId} className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-[12px] font-bold text-[#ECE7DF]">Utkarsh · {sport.name}</div>
                    <div className="text-[10.5px] text-[#A39D93]">{a.startedAt}</div>
                  </div>
                </div>
                {a.pendingUpload && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold flex items-center gap-1">
                    <WifiOff className="w-3 h-3" /> Pending
                  </span>
                )}
              </div>
              <div className="text-[15px] font-bold text-[#ECE7DF]">{a.title}</div>
              <div className="flex items-center gap-4 text-[12px] font-mono-num text-[#A39D93]">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDuration(a.elapsedS)}
                </span>
                {a.distanceKm > 0 && <span>{a.distanceKm.toFixed(2)} km</span>}
                {a.exercises && <span>{a.exercises.length} exercises</span>}
              </div>
            </div>
            {a.route && (
              <RouteMapSvg route={a.route} hideStartEnd={a.hideStartEnd} heightClass="h-28" />
            )}
          </div>
        );
      })}
    </div>
  </div>
);

export const ExploreRoutesTab: React.FC<{
  onStartWithRoute: (route: RoutePreview) => void;
}> = ({ onStartWithRoute }) => (
  <div className="flex flex-col h-full bg-[#0D0E10]">
    <div className="px-4 py-3 bg-[#16171B] border-b border-[#2A2B31]">
      <h1 className="text-[20px] font-extrabold text-[#ECE7DF]">Discover</h1>
      <p className="text-[11px] text-[#A39D93]">Saved &amp; suggested routes nearby</p>
    </div>
    <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3">
      {ROUTES.map((r) => (
        <div
          key={r.id}
          className="bg-[#16171B] rounded-2xl border border-[#2A2B31] overflow-hidden"
        >
          <RouteMapSvg route={r} heightClass="h-32" />
          <div className="p-3.5 flex items-center justify-between gap-2">
            <div>
              <div className="text-[14px] font-bold text-[#ECE7DF] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#F0A31A]" />
                {r.name}
              </div>
              <div className="text-[11.5px] text-[#A39D93] mt-0.5 tabular-nums">
                {r.distanceKm} km · +{r.elevGainM}m · {r.surface}
              </div>
            </div>
            <button
              onClick={() => onStartWithRoute(r)}
              className="px-3.5 py-2 rounded-xl bg-[#F0A31A] hover:bg-[#D99114] text-[#0D0E10] text-[12px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Record
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const CommunityTab: React.FC = () => (
  <div className="flex flex-col h-full bg-[#0D0E10]">
    <div className="px-4 py-3 bg-[#16171B] border-b border-[#2A2B31]">
      <h1 className="text-[20px] font-extrabold text-[#ECE7DF]">Nutrition</h1>
      <p className="text-[11px] text-[#A39D93]">Daily fuel &amp; recovery targets</p>
    </div>
    <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3">
      <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 flex items-center justify-between">
        <div>
          <div className="text-[14px] font-bold text-[#ECE7DF]">Daily Energy Target</div>
          <div className="text-[12px] text-[#A39D93]">2,450 kcal · Adjusted for today&apos;s run</div>
        </div>
        <span className="font-mono-num text-[14px] font-bold text-[#F0A31A]">1,620</span>
      </div>
      <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 flex items-center justify-between">
        <div>
          <div className="text-[14px] font-bold text-[#ECE7DF]">Protein Intake</div>
          <div className="text-[12px] text-[#A39D93]">Goal: 140g</div>
        </div>
        <span className="font-mono-num text-[14px] font-bold text-[#ECE7DF]">98g</span>
      </div>
    </div>
  </div>
);

export const YouProgressTab: React.FC<{
  focus: FocusState;
  activities: LoggedActivity[];
  onOpenFocusSheet: () => void;
  onOpenActivity: (a: LoggedActivity) => void;
}> = () => (
  <div className="flex flex-col h-full bg-[#0D0E10]">
    <div className="px-4 py-3 bg-[#16171B] border-b border-[#2A2B31]">
      <h1 className="text-[20px] font-extrabold text-[#ECE7DF]">Profile</h1>
    </div>
    <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
      <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-full bg-[#ECE7DF] text-[#0D0E10] text-[15px] font-extrabold flex items-center justify-center shrink-0">
          UT
        </div>
        <div>
          <div className="text-[16px] font-extrabold text-[#ECE7DF]">Utkarsh</div>
          <div className="text-[12px] text-[#A39D93]">Pune · Athlete</div>
        </div>
      </div>
    </div>
  </div>
);
