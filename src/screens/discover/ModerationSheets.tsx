import React from 'react';
import { BottomSheet, Button } from '../../components/ui';
import { InfoDetailPayload } from './types';

interface FiltersSheetProps {
  open: boolean;
  onClose: () => void;
  areaFilter: string;
  onChangeArea: (val: string) => void;
  ageBandFilter: string;
  onChangeAgeBand: (val: string) => void;
  activityFilter: string;
  onChangeActivity: (val: string) => void;
  womenOnly: boolean;
  onChangeWomenOnly: (val: boolean) => void;
  sameLanguage: boolean;
  onChangeSameLanguage: (val: boolean) => void;
  optInCollaborate: boolean;
  onChangeOptInCollaborate: (val: boolean) => void;
  activityMatchingOptIn: boolean;
  onChangeActivityMatching: (val: boolean) => void;
}

export const FiltersSheet: React.FC<FiltersSheetProps> = ({
  open,
  onClose,
  areaFilter,
  onChangeArea,
  ageBandFilter,
  onChangeAgeBand,
  activityFilter,
  onChangeActivity,
  womenOnly,
  onChangeWomenOnly,
  sameLanguage,
  onChangeSameLanguage,
  optInCollaborate,
  onChangeOptInCollaborate,
  activityMatchingOptIn,
  onChangeActivityMatching,
}) => {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Discover Filters & Privacy"
      footer={
        <Button variant="primary" fullWidth onClick={onClose}>
          Apply Filters
        </Button>
      }
    >
      <div className="space-y-3 text-body-sm">
        <div>
          <label className="block font-bold text-ink mb-1">
            Neighbourhood (Area-level only)
          </label>
          <select
            value={areaFilter}
            onChange={(e) => onChangeArea(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-ink"
          >
            <option>All Pune</option>
            <option>Koregaon Park</option>
            <option>Baner</option>
            <option>Aundh</option>
            <option>Viman Nagar</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block font-bold text-ink mb-1">Age Band</label>
            <select
              value={ageBandFilter}
              onChange={(e) => onChangeAgeBand(e.target.value)}
              className="w-full min-h-[44px] px-2.5 py-2 rounded-xl bg-elevated border border-border text-ink"
            >
              <option value="All">All Ages</option>
              <option value="21–25">21–25</option>
              <option value="26–30">26–30</option>
              <option value="28–33">28–33</option>
              <option value="30–35">30–35</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-ink mb-1">Activity</label>
            <select
              value={activityFilter}
              onChange={(e) => onChangeActivity(e.target.value)}
              className="w-full min-h-[44px] px-2.5 py-2 rounded-xl bg-elevated border border-border text-ink"
            >
              <option value="All">All Activities</option>
              <option value="Run">Run</option>
              <option value="Weight Training">Weight Training</option>
              <option value="Walk">Walk</option>
              <option value="Yoga">Yoga</option>
            </select>
          </div>
        </div>

        <label className="flex items-center justify-between min-h-[44px] cursor-pointer">
          <span className="font-semibold text-ink">Women-only profiles &amp; sessions</span>
          <input
            type="checkbox"
            checked={womenOnly}
            onChange={(e) => onChangeWomenOnly(e.target.checked)}
            className="w-4 h-4"
          />
        </label>
        <label className="flex items-center justify-between min-h-[44px] cursor-pointer">
          <span className="font-semibold text-ink">Same language (Marathi)</span>
          <input
            type="checkbox"
            checked={sameLanguage}
            onChange={(e) => onChangeSameLanguage(e.target.checked)}
            className="w-4 h-4"
          />
        </label>
        <label className="flex items-center justify-between min-h-[44px] cursor-pointer">
          <span className="font-semibold text-ink">Show Collaborate asks in For You</span>
          <input
            type="checkbox"
            checked={optInCollaborate}
            onChange={(e) => onChangeOptInCollaborate(e.target.checked)}
            className="w-4 h-4"
          />
        </label>
        <label className="flex items-center justify-between min-h-[44px] cursor-pointer">
          <span className="font-semibold text-ink">Opt-in activity-based matching</span>
          <input
            type="checkbox"
            checked={activityMatchingOptIn}
            onChange={(e) => onChangeActivityMatching(e.target.checked)}
            className="w-4 h-4"
          />
        </label>
      </div>
    </BottomSheet>
  );
};

interface SafetySheetProps {
  open: boolean;
  onClose: () => void;
  blockedUserIds: string[];
  onClearBlocks: () => void;
}

export const SafetySheet: React.FC<SafetySheetProps> = ({
  open,
  onClose,
  blockedUserIds,
  onClearBlocks,
}) => {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Safety & Verification"
      footer={
        <Button variant="secondary" fullWidth onClick={onClose}>
          Done
        </Button>
      }
    >
      <div className="space-y-3 text-body-sm text-ink">
        <div className="p-3 rounded-xl bg-success/15 text-success font-semibold">
          ✓ Phone &amp; Selfie Verified (Required for in-person meetings)
        </div>
        <div className="p-3 rounded-xl bg-elevated border border-border space-y-1.5">
          <div className="font-bold">Safety Standards</div>
          <ul className="text-body-sm text-muted space-y-1 list-disc pl-4">
            <li>Platonic Friends only — romantic pressure is reportable as harassment.</li>
            <li>Neighbourhood-level area only; never exact GPS or home routes.</li>
            <li>Public first meetings &amp; trusted-contact sharing built in.</li>
          </ul>
        </div>
        {blockedUserIds.length > 0 && (
          <div className="p-3 rounded-xl bg-elevated border border-border flex items-center justify-between gap-2">
            <span className="text-body-sm text-muted">
              {blockedUserIds.length} user(s) blocked
            </span>
            <Button variant="ghost" size="sm" onClick={onClearBlocks}>
              Clear blocks
            </Button>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};

interface ReportSheetProps {
  target: { id: string; name: string } | null;
  reason: string;
  onChangeReason: (reason: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}

export const ReportSheet: React.FC<ReportSheetProps> = ({
  target,
  reason,
  onChangeReason,
  onClose,
  onSubmit,
}) => {
  return (
    <BottomSheet
      open={Boolean(target)}
      onClose={onClose}
      title={target ? `Report ${target.name}` : 'Report User'}
      footer={
        <Button variant="danger" fullWidth onClick={onSubmit}>
          Submit Report &amp; Block
        </Button>
      }
    >
      <div className="space-y-2">
        <label className="block text-micro font-bold uppercase tracking-wider text-muted">
          Reason
        </label>
        <select
          value={reason}
          onChange={(e) => onChangeReason(e.target.value)}
          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
        >
          <option>Romantic or sexual pressure (Friends is platonic)</option>
          <option>Financial pitch / scam / solicitation</option>
          <option>Harassment or unsafe behaviour</option>
          <option>Fake profile</option>
        </select>
      </div>
    </BottomSheet>
  );
};

interface InfoDetailSheetProps {
  payload: InfoDetailPayload | null;
  onClose: () => void;
}

export const InfoDetailSheet: React.FC<InfoDetailSheetProps> = ({
  payload,
  onClose,
}) => {
  return (
    <BottomSheet
      open={Boolean(payload)}
      onClose={onClose}
      title={payload?.title ?? 'Details'}
      subtitle={payload?.subtitle}
      footer={
        <Button variant="secondary" fullWidth onClick={onClose}>
          Close
        </Button>
      }
    >
      {payload && (
        <div className="space-y-3 text-body-sm">
          {payload.items.map((item) => (
            <div
              key={item.label}
              className="p-3 rounded-xl bg-elevated border border-border space-y-0.5"
            >
              <div className="text-micro font-bold uppercase tracking-wider text-muted">
                {item.label}
              </div>
              <div className="text-ink">{item.value}</div>
            </div>
          ))}
          {payload.bullets && payload.bullets.length > 0 && (
            <div className="p-3 rounded-xl bg-elevated border border-border space-y-1">
              <div className="text-micro font-bold uppercase tracking-wider text-muted">
                Guidelines &amp; Rules
              </div>
              <ul className="list-disc pl-4 space-y-1 text-muted">
                {payload.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </BottomSheet>
  );
};
