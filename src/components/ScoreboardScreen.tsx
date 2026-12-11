import React from 'react';
import { Player, ThemePack } from '../types';
import { TopNavBar } from './TopNavBar';
import { ShepherdStar } from './ShepherdStar';

interface ScoreboardScreenProps {
  players: Player[];
  theme: ThemePack;
  roundNumber: number;
  firstSolverId: string | null;
  roundEndedWithoutPoints?: boolean;
  onPlayAgain: () => void;
  onEditPlayers?: () => void;
  onClearScores: () => void;
  onGoHome: () => void;
  onOpenRules: () => void;
}

export const ScoreboardScreen: React.FC<ScoreboardScreenProps> = ({
  players,
  theme,
  firstSolverId,
  roundEndedWithoutPoints = false,
  onPlayAgain,
  onEditPlayers,
  onClearScores,
  onGoHome,
  onOpenRules,
}) => {
  const rankedPlayers = [...players].sort((a, b) => b.score - a.score);
  const hasAnyScore = players.some((p) => p.score > 0);

  return (
    <div
      id="scoreboard-screen"
      className="w-full max-w-6xl mx-auto flex-1 flex flex-col justify-between py-2 sm:py-4 px-5 sm:px-10 select-none h-[100dvh] overflow-hidden"
    >
      <TopNavBar onGoHome={onGoHome} onOpenRules={onOpenRules} />

      {/* Main Content: 2-Column Editorial Spread on Desktop, Clean Vertical Ledger on Mobile */}
      <div className="my-auto py-1 sm:py-3 flex-1 flex flex-col min-h-0 lg:grid lg:grid-cols-12 lg:gap-12 lg:items-center w-full">
        {/* Left Header + Champion Cat Riding Snail Woodblock Illustration */}
        <div className="lg:col-span-5 text-center lg:text-left space-y-1.5 sm:space-y-3 mb-3 lg:mb-0 shrink-0 flex flex-col items-center lg:items-start">
          <img
            src="/assets/illus-snail-cat.png"
            alt="Medieval folk woodblock of a triumphant jester cat riding a giant ornate snail holding a trophy goblet and keys surrounded by 7-pointed periwinkle stars"
            className="w-44 xs:w-48 sm:w-56 lg:w-72 xl:w-80 max-h-[25dvh] sm:max-h-[30dvh] lg:max-h-[38dvh] h-auto object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)] mb-1 lg:mb-2 pointer-events-none"
          />
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.22em] ${
              roundEndedWithoutPoints ? 'text-[#e03a28]' : 'text-[#b9bfff]'
            }`}
          >
            <ShepherdStar
              size={14}
              className={roundEndedWithoutPoints ? 'text-[#e03a28]' : 'text-[#b9bfff]'}
            />
            <span>
              {roundEndedWithoutPoints ? 'ROUND ENDED · NO POINTS AWARDED' : 'THE COURT STANDINGS'}
            </span>
          </span>
          <h1 className="text-5xl xs:text-6xl sm:text-7xl lg:text-8xl font-jacquard text-[#f4efe4] leading-[0.92]">
            Scores
          </h1>
          <p className="font-serif-editorial italic text-base sm:text-2xl text-[#f4efe4]/80 max-w-sm mx-auto lg:mx-0 leading-snug sm:leading-relaxed">
            “{theme.name}.”
          </p>
        </div>

        {/* Right Ranked Ledger */}
        <div className="lg:col-span-7 flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col justify-center w-full max-w-xl lg:max-w-none mx-auto">
          <div className="border-t border-b border-[#f4efe4]/35 divide-y divide-[#f4efe4]/20 bg-[#09120e]/60">
            {rankedPlayers.map((player, idx) => {
              const isLeader = idx === 0 && player.score > 0;
              const solvedThisRound = player.hasGuessedCorrectly;

              return (
                <div
                  key={player.id}
                  className="flex items-center justify-between py-3 sm:py-4 px-2.5 sm:px-4 hover:bg-[#f4efe4]/[0.03] transition-colors"
                >
                  <div className="flex items-center space-x-3.5 min-w-0">
                    <div
                      className={
                        isLeader
                          ? 'pixel-ring-periwinkle text-xs font-bold text-[#b9bfff] shrink-0'
                          : 'pixel-ring text-xs font-semibold text-[#f4efe4]/75 shrink-0'
                      }
                    >
                      {idx + 1}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-serif-editorial text-xl sm:text-2xl font-semibold text-[#f4efe4] truncate">
                          {player.name}
                        </span>
                        {isLeader && (
                          <ShepherdStar size={16} className="text-[#b9bfff] shrink-0" title="Court Leader" />
                        )}
                        {!roundEndedWithoutPoints && player.id === firstSolverId && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-widest text-[#f4efe4] bg-[#e03a28] px-2 py-0.5 shrink-0">
                            <ShepherdStar size={11} className="text-[#f4efe4]" />
                            <span>GUESSED FIRST</span>
                          </span>
                        )}
                      </div>

                      {player.assignedCharacter && (
                        <p className="font-serif-editorial italic text-base sm:text-lg text-[#f4efe4]/75 truncate mt-0.5">
                          {player.assignedCharacter.name}
                          {player.assignedCharacter.origin ? ` — ${player.assignedCharacter.origin}` : ''}
                          {!roundEndedWithoutPoints && (
                            solvedThisRound ? (
                              <span className="not-italic text-xs uppercase tracking-widest text-[#b9bfff] ml-2">
                                ✓ GOT IT
                              </span>
                            ) : (
                              <span className="not-italic text-xs uppercase tracking-widest text-[#f4efe4]/40 ml-2">
                                MISSED
                              </span>
                            )
                          )}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Score */}
                  <div className="text-right pl-4 shrink-0">
                    <span className="text-4xl sm:text-5xl font-jacquard text-[#f4efe4] tabular-nums">
                      {player.score}
                    </span>
                    <span className="text-[11px] text-[#b9bfff] uppercase tracking-[0.2em] block">
                      {player.score === 1 ? 'PT' : 'PTS'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Action Bar: Transparent background + Clear Scores & Edit Players abilities */}
      <div className="w-full shrink-0 z-30 pb-safe pb-3 sm:pb-4 pt-2">
        <div className="max-w-md sm:max-w-xl lg:max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-4">
          <div className="w-full sm:w-auto grid grid-cols-2 sm:flex items-center gap-2.5 sm:gap-3 order-2 sm:order-1">
            {onEditPlayers && (
              <button
                id="scoreboard-edit-players-btn"
                type="button"
                onClick={onEditPlayers}
                className="m3-btn m3-btn-sm sm:min-h-[48px] m3-btn-outlined"
              >
                Edit Players
              </button>
            )}

            <button
              id="scoreboard-clear-scores-btn"
              type="button"
              disabled={!hasAnyScore}
              onClick={onClearScores}
              className="m3-btn m3-btn-sm sm:min-h-[48px] m3-btn-danger-outlined"
            >
              Clear Scores
            </button>
          </div>

          <button
            id="scoreboard-play-again-btn"
            type="button"
            onClick={onPlayAgain}
            className="m3-btn m3-btn-filled w-full sm:w-auto sm:min-w-[240px] min-h-[52px] order-1 sm:order-2"
          >
            <span>Start Next Round</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  );
};
