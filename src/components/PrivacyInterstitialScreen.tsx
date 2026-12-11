import React, { useState, useEffect } from 'react';
import { Player, ThemePack } from '../types';
import { triggerHaptic, playTurnActiveTone } from '../utils/audio';
import { TopNavBar } from './TopNavBar';

interface PrivacyInterstitialScreenProps {
  activePlayer: Player;
  players?: Player[];
  theme: ThemePack;
  turnNumber: number;
  totalPlayers: number;
  isLastTurnRound?: boolean;
  isReminderPeek?: boolean;
  onUnlock: () => void;
  onSkipPlayer: () => void;
  onBackToHub?: () => void;
  onRequestEndRound?: () => void;
  onOpenRules: () => void;
  onGoHome: () => void;
}

export const PrivacyInterstitialScreen: React.FC<PrivacyInterstitialScreenProps> = ({
  activePlayer,
  theme,
  turnNumber,
  isLastTurnRound,
  isReminderPeek = false,
  onUnlock,
  onSkipPlayer,
  onBackToHub,
  onRequestEndRound,
  onOpenRules,
  onGoHome,
}) => {
  // Brief guard on mount so a stray double-tap from the previous screen's bottom button never triggers reveal
  const [isArmed, setIsArmed] = useState(false);

  useEffect(() => {
    setIsArmed(false);
    const timer = window.setTimeout(() => {
      setIsArmed(true);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [activePlayer.id, turnNumber, isReminderPeek]);

  const handleReveal = () => {
    if (!isArmed) return;
    triggerHaptic([35, 25, 60]);
    playTurnActiveTone();
    onUnlock();
  };

  return (
    <div
      id="privacy-interstitial-screen"
      className="w-full max-w-6xl mx-auto flex-1 flex flex-col justify-between py-2 sm:py-4 px-5 sm:px-10 text-center select-none relative h-[100dvh] overflow-hidden"
    >
      <TopNavBar
        onGoHome={onGoHome}
        onOpenRules={onOpenRules}
        onRequestEndRound={onRequestEndRound}
        theme={theme}
        isLastTurnRound={isLastTurnRound}
      />

      {/* Main Focus: Shushing Masked Fox + Updated Privacy Copy */}
      <div className="my-auto py-1 sm:py-2 flex flex-col items-center justify-center w-full max-w-3xl mx-auto space-y-2 sm:space-y-3 relative z-20 min-h-0">
        {/* Shushing Masked Fox Woodblock Illustration */}
        <div className="relative flex items-center justify-center">
          <img
            src="/assets/illus-masked-fox.png"
            alt="Medieval folk woodblock of a masked fox in a harlequin tunic shushing between two candlesticks and 7-pointed periwinkle stars"
            className="w-52 xs:w-60 sm:w-72 lg:w-80 max-h-[32dvh] sm:max-h-[35dvh] h-auto object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)] pointer-events-none"
          />
          {/* 1-Bit Pixel Turn Ring badge tucked at bottom-right of illustration */}
          {!isReminderPeek && (
            <div className="pixel-ring-periwinkle absolute -bottom-1 right-2 text-xs sm:text-sm font-bold text-[#b9bfff] bg-[#09120e]/85">
              {turnNumber}
            </div>
          )}
        </div>

        {/* Player Name & Concise Instruction */}
        <div className="space-y-1.5 sm:space-y-2 flex flex-col items-center justify-center w-full pt-0.5">
          <p className="text-xs sm:text-sm font-medium uppercase tracking-[0.25em] text-[#b9bfff]">
            {isReminderPeek ? 'CHARACTER REMINDER' : 'UP NEXT TO GUESS'}
          </p>

          <h1
            className={`${
              activePlayer.name.length > 12
                ? 'text-5xl xs:text-6xl sm:text-7xl lg:text-7xl'
                : 'text-6xl xs:text-7xl sm:text-7xl lg:text-[7.2rem]'
            } font-jacquard text-[#f4efe4] leading-[0.92] text-center break-words max-w-full px-3`}
          >
            {activePlayer.name}
          </h1>

          <p className="font-serif-editorial italic text-lg sm:text-2xl text-[#f4efe4]/80 max-w-md mx-auto pt-0.5 leading-snug">
            {isReminderPeek
              ? `Keep the screen hidden from ${activePlayer.name}—anyone else may peek.`
              : `Pass the phone to another player—anyone except ${activePlayer.name} may look.`}
          </p>
        </div>
      </div>

      {/* Bottom Action Zone */}
      <div className="w-full shrink-0 z-30 pb-safe pb-3 sm:pb-4 pt-2">
        <div className="max-w-md sm:max-w-xl mx-auto flex flex-col items-center space-y-2">
          <button
            id="tap-to-unlock-btn"
            type="button"
            disabled={!isArmed}
            onClick={(e) => {
              e.stopPropagation();
              handleReveal();
            }}
            className="m3-btn m3-btn-filled w-full min-h-[52px]"
          >
            <span>I vow I am not {activePlayer.name}</span>
            <span aria-hidden="true">→</span>
          </button>

          <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
            {isReminderPeek && onBackToHub ? (
              <button
                id="privacy-back-to-hub-btn"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onBackToHub();
                }}
                className="m3-btn m3-btn-text"
              >
                <span aria-hidden="true">←</span>
                <span>Back to table</span>
              </button>
            ) : (
              <button
                id="skip-player-turn-btn"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSkipPlayer();
                }}
                className="m3-btn m3-btn-text"
              >
                Skip {activePlayer.name}’s turn
              </button>
            )}

            {onRequestEndRound && (
              <button
                id="privacy-end-round-btn"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRequestEndRound();
                }}
                className="m3-btn m3-btn-text-danger"
              >
                End round
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
