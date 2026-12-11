import React from 'react';
import { ShepherdStar } from './ShepherdStar';

interface EndRoundModalProps {
  isOpen: boolean;
  hasPointsThisRound: boolean;
  onClose: () => void;
  onChooseNewCommonality: () => void;
  onEditPlayers: () => void;
  onViewScores: () => void;
}

export const EndRoundModal: React.FC<EndRoundModalProps> = ({
  isOpen,
  hasPointsThisRound,
  onClose,
  onChooseNewCommonality,
  onEditPlayers,
  onViewScores,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="end-round-modal"
      className="fixed inset-0 z-50 bg-[#09120e]/92 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#09120e] border border-[#f4efe4]/45 rounded-3xl p-6 sm:p-8 space-y-5 text-center text-[#f4efe4] relative shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#f4efe4]/20 pb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.22em] text-[#e03a28]">
            <ShepherdStar size={14} className="text-[#e03a28]" />
            <span>ABANDON ROUND</span>
          </span>
          <button
            id="close-end-round-modal-btn"
            type="button"
            onClick={onClose}
            className="m3-icon-btn w-9 h-9 text-sm"
            aria-label="Cancel ending round"
          >
            ✕
          </button>
        </div>

        <div className="space-y-2 py-1">
          <h2 className="text-4xl sm:text-5xl font-jacquard text-[#f4efe4] leading-none">
            End Round?
          </h2>
          <p className="font-serif-editorial italic text-lg sm:text-xl text-[#f4efe4]/80 leading-snug">
            No points will be awarded for this round.
            {hasPointsThisRound ? ' Points earned so far this round will be cleared.' : ''}
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            id="end-round-new-commonality-btn"
            type="button"
            onClick={onChooseNewCommonality}
            className="m3-btn m3-btn-filled w-full"
          >
            <span>Choose New Commonality</span>
            <span aria-hidden="true">→</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              id="end-round-edit-players-btn"
              type="button"
              onClick={onEditPlayers}
              className="m3-btn m3-btn-sm m3-btn-outlined w-full"
            >
              Edit Players
            </button>

            <button
              id="end-round-view-scores-btn"
              type="button"
              onClick={onViewScores}
              className="m3-btn m3-btn-sm m3-btn-outlined w-full"
            >
              View Scores
            </button>
          </div>

          <button
            id="end-round-keep-playing-btn"
            type="button"
            onClick={onClose}
            className="m3-btn m3-btn-text w-full"
          >
            Keep playing
          </button>
        </div>
      </div>
    </div>
  );
};
