import React from 'react';
import { Player, ThemePack } from '../types';
import { Loader2 } from 'lucide-react';
import { playSuccessTone, playPassTone, triggerHaptic } from '../utils/audio';
import { TopNavBar } from './TopNavBar';
import { ShepherdStar, ShepherdStarConstellation } from './ShepherdStar';

interface ActiveTurnScreenProps {
  player: Player;
  theme: ThemePack;
  roundNumber?: number;
  isLastTurnRound: boolean;
  isReminderPeek?: boolean;
  isRerolling?: boolean;
  onMissedGuess: () => void;
  onCorrectGuess: () => void;
  onBackToHub?: () => void;
  onRerollCharacter: () => void;
  onRequestEndRound?: () => void;
  onGoHome: () => void;
  onOpenRules: () => void;
}

export const ActiveTurnScreen: React.FC<ActiveTurnScreenProps> = ({
  player,
  theme,
  roundNumber = 1,
  isLastTurnRound,
  isReminderPeek = false,
  isRerolling = false,
  onMissedGuess,
  onCorrectGuess,
  onBackToHub,
  onRerollCharacter,
  onRequestEndRound,
  onGoHome,
  onOpenRules,
}) => {
  const character = player.assignedCharacter;

  const handleMissed = () => {
    triggerHaptic(30);
    playPassTone();
    if (isReminderPeek && onBackToHub) {
      onBackToHub();
    } else {
      onMissedGuess();
    }
  };

  const handleCorrect = () => {
    triggerHaptic([60, 40, 80]);
    playSuccessTone();
    onCorrectGuess();
  };

  if (!character) return null;

  // Maximize character text size for across-the-table legibility
  const maxWordLength = Math.max(...character.name.split(/\s+/).map((w) => w.length));
  const totalLength = character.name.length;

  const characterSizeClass =
    maxWordLength >= 13 || totalLength > 24
      ? 'text-[3.75rem] xs:text-[4.5rem] sm:text-7xl md:text-8xl lg:text-9xl'
      : maxWordLength >= 10 || totalLength > 15
      ? 'text-[4.5rem] xs:text-[5.25rem] sm:text-8xl md:text-9xl lg:text-[9.5rem]'
      : 'text-[5.5rem] xs:text-[6.5rem] sm:text-9xl md:text-[9.5rem] lg:text-[11.5rem]';

  return (
    <div
      id="active-turn-screen"
      className="w-full max-w-6xl mx-auto flex-1 flex flex-col justify-between py-2.5 sm:py-6 px-4 sm:px-10 text-center select-none h-[100dvh] overflow-hidden relative"
    >
      {/* Shared 7-Pointed Shepherd Star Constellation framing the screen edges (no animal illustration so character text stays huge) */}
      <ShepherdStarConstellation />

      <TopNavBar
        onGoHome={onGoHome}
        onOpenRules={onOpenRules}
        onRequestEndRound={onRequestEndRound}
        theme={theme}
        isLastTurnRound={isLastTurnRound}
      />

      {/* Main Focus: Huge Across-the-Table Character Name with Shepherd Star Motif */}
      <div className="my-auto py-3 sm:py-6 flex flex-col items-center justify-center w-full max-w-5xl mx-auto space-y-3 sm:space-y-4 relative z-10">
        <div className="inline-flex items-center justify-center gap-2.5">
          <ShepherdStar size={16} variant="tilted" className="text-[#b9bfff]" />
          <span className="text-xs sm:text-sm font-medium tracking-[0.26em] text-[#b9bfff] uppercase">
            {isReminderPeek
              ? `REMINDER · ${player.name}’S CHARACTER`
              : `${player.name}’S SECRET IDENTITY`}
          </span>
          <ShepherdStar size={16} variant="asymmetric" className="text-[#b9bfff]" />
        </div>

        {/* Character Name in Jacquard 24 — Scaled as large as possible for party viewing */}
        <h1
          className={`${characterSizeClass} font-jacquard text-[#f4efe4] leading-[0.94] text-center w-full px-1 sm:px-4 break-words`}
        >
          {character.name}
        </h1>

        {/* Origin / Universe — Enlarged for table legibility */}
        {character.origin && (
          <p className="font-serif-editorial italic text-2xl sm:text-3xl lg:text-4xl text-[#f4efe4]/85 tracking-wide">
            {character.origin}
          </p>
        )}

        {/* Shuffle Character Button — Positioned directly beneath character name / origin */}
        <div className="pt-1 flex justify-center">
          <button
            id="reroll-character-btn"
            type="button"
            disabled={isRerolling}
            onClick={onRerollCharacter}
            className="m3-btn m3-btn-sm m3-btn-outlined"
          >
            {isRerolling ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#b9bfff]" />
                <span>Shuffling character...</span>
              </>
            ) : (
              <>
                <ShepherdStar size={12} className="text-[#b9bfff]" />
                <span>↻ Shuffle character</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Bottom Action Zone: Unambiguous guessing question so new players never tap "+1" just to dismiss */}
      <div className="w-full shrink-0 z-30 pb-safe pb-3 sm:pb-4 pt-1">
        <div className="max-w-md sm:max-w-xl lg:max-w-2xl mx-auto flex flex-col items-center space-y-2.5">
          <p className="text-xs sm:text-sm font-medium text-[#f4efe4]/75 tracking-[0.02em]">
            Did {player.name} guess their character?
          </p>

          <div className="w-full grid grid-cols-2 gap-3 sm:gap-4">
            <button
              id="missed-turn-btn"
              type="button"
              onClick={handleMissed}
              className="m3-btn m3-btn-surface min-h-[52px] px-3 sm:px-6 text-[13px] sm:text-[15px]"
            >
              {isReminderPeek ? '← Back to table' : 'No · Next turn →'}
            </button>

            <button
              id="got-it-turn-btn"
              type="button"
              onClick={handleCorrect}
              className="m3-btn m3-btn-tonal min-h-[52px] px-3 sm:px-6 text-[13px] sm:text-[15px]"
            >
              ✓ Yes · +1 pt
            </button>
          </div>

          {onRequestEndRound && (
            <button
              id="active-turn-end-round-btn"
              type="button"
              onClick={onRequestEndRound}
              className="m3-btn m3-btn-text-danger"
            >
              End round (no points)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
