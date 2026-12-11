import React from 'react';
import { Eye } from 'lucide-react';
import { Player, ThemePack } from '../types';
import { TopNavBar } from './TopNavBar';
import { ShepherdStar } from './ShepherdStar';
import { playPassTone, playSuccessTone, triggerHaptic } from '../utils/audio';

interface RoundHubScreenProps {
  players: Player[];
  roundStartIndex: number;
  theme: ThemePack;
  isLastTurnRound: boolean;
  firstSolverId: string | null;
  lastTurnRemainingPlayerIds: string[];
  onPeekPlayer: (playerIndex: number) => void;
  onMarkGuessedRight: (playerIndex: number) => void;
  onMarkFinalTurnMissed: (playerIndex: number) => void;
  onFinishFinalTurn: () => void;
  onRequestEndRound: () => void;
  onGoHome: () => void;
  onOpenRules: () => void;
}

export const RoundHubScreen: React.FC<RoundHubScreenProps> = ({
  players,
  roundStartIndex,
  theme,
  isLastTurnRound,
  firstSolverId,
  lastTurnRemainingPlayerIds,
  onPeekPlayer,
  onMarkGuessedRight,
  onMarkFinalTurnMissed,
  onFinishFinalTurn,
  onRequestEndRound,
  onGoHome,
  onOpenRules,
}) => {
  // Display players in the exact turn order of the current round
  const orderedEntries = players.map((_, offset) => {
    const originalIndex = (roundStartIndex + offset) % players.length;
    return {
      player: players[originalIndex],
      originalIndex,
      turnOrder: offset + 1,
    };
  });

  const firstSolver = players.find((p) => p.id === firstSolverId);
  const remainingSet = new Set(lastTurnRemainingPlayerIds);

  return (
    <div
      id="round-hub-screen"
      className="w-full max-w-6xl mx-auto flex-1 flex flex-col justify-between py-2 sm:py-4 px-5 sm:px-10 select-none h-[100dvh] overflow-hidden"
    >
      <TopNavBar
        onGoHome={onGoHome}
        onOpenRules={onOpenRules}
        onRequestEndRound={onRequestEndRound}
        theme={theme}
        isLastTurnRound={isLastTurnRound}
      />

      {/* Main Spread: Commonality Showcase + Live Table Player Access */}
      <div className="my-auto py-1 sm:py-2 flex-1 flex flex-col min-h-0 lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center w-full overflow-hidden">
        {/* Left Column (Desktop) / Top Header (Mobile): Active Commonality */}
        <div className="lg:col-span-5 text-center lg:text-left space-y-1.5 sm:space-y-2.5 mb-2.5 lg:mb-0 shrink-0 flex flex-col items-center lg:items-start">
          <img
            src={isLastTurnRound ? '/assets/illus-moon-frog.png' : '/assets/illus-owl-scholar.png'}
            alt={
              isLastTurnRound
                ? 'Herald frog on a crescent moon announcing the final turn'
                : 'Bespectacled owl scholar holding the round commonality decree'
            }
            className="w-24 xs:w-28 sm:w-36 lg:w-52 max-h-[15dvh] sm:max-h-[20dvh] lg:max-h-[27dvh] h-auto object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)] pointer-events-none"
          />

          <span
            className={`inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] ${
              isLastTurnRound ? 'text-[#e03a28]' : 'text-[#b9bfff]'
            }`}
          >
            <ShepherdStar
              size={14}
              className={isLastTurnRound ? 'text-[#e03a28]' : 'text-[#b9bfff]'}
            />
            <span>
              {isLastTurnRound
                ? 'FINAL TURN · ONE LAST GUESS EACH'
                : 'LIVE TABLE · ROUND COMMONALITY'}
            </span>
          </span>

          <h1
            className={`${
              theme.name.length > 55
                ? 'text-2xl xs:text-3xl sm:text-4xl lg:text-[2.65rem]'
                : 'text-3xl xs:text-4xl sm:text-5xl lg:text-[3.2rem]'
            } font-jacquard text-[#f4efe4] leading-[1.02] break-words max-w-full`}
          >
            “{theme.name}.”
          </h1>

          <p className="font-serif-editorial italic text-sm sm:text-lg text-[#f4efe4]/80 max-w-md mx-auto lg:mx-0 leading-snug">
            {isLastTurnRound
              ? `${firstSolver ? `${firstSolver.name} guessed first! ` : ''}Mark anyone else who guesses right on their final turn, then view scores.`
              : 'All characters have been shown. Play live—peek as a reminder or mark +1 when someone guesses right.'}
          </p>
        </div>

        {/* Right Column: Live Player Roster with Peek & Guessed (+1) Actions */}
        <div className="lg:col-span-7 flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col justify-center w-full max-w-xl lg:max-w-none mx-auto">
          <div className="border-t border-b border-[#f4efe4]/35 divide-y divide-[#f4efe4]/20 bg-[#09120e]/60">
            {orderedEntries.map(({ player, originalIndex, turnOrder }) => {
              const solved = Boolean(player.hasGuessedCorrectly);
              const isFirstSolver = player.id === firstSolverId;
              const isRemainingFinalTurn = isLastTurnRound && remainingSet.has(player.id);
              const missedFinalTurn = isLastTurnRound && !solved && !isRemainingFinalTurn;

              return (
                <div
                  key={player.id}
                  id={`hub-player-row-${player.id}`}
                  className="flex items-center justify-between gap-2 sm:gap-4 py-2.5 sm:py-3.5 px-2 sm:px-4 hover:bg-[#f4efe4]/[0.03] transition-colors"
                >
                  {/* Left: Seat Ring + Player Name + Status */}
                  <div className="flex items-center space-x-2.5 sm:space-x-3 min-w-0 flex-1">
                    <div
                      className={`${
                        solved
                          ? 'pixel-ring-periwinkle text-xs font-bold text-[#b9bfff]'
                          : 'pixel-ring text-xs font-semibold text-[#f4efe4]/80'
                      } shrink-0 scale-90 sm:scale-100`}
                    >
                      {turnOrder}
                    </div>

                    <div className="min-w-0 flex-1 text-left">
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <span className="font-serif-editorial text-lg xs:text-xl sm:text-2xl font-semibold text-[#f4efe4] truncate">
                          {player.name}
                        </span>
                        {isFirstSolver && (
                          <span className="text-[10px] font-semibold uppercase tracking-widest text-[#f4efe4] bg-[#e03a28] px-1.5 py-0.5 shrink-0">
                            FIRST
                          </span>
                        )}
                      </div>

                      {solved ? (
                        <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#b9bfff] mt-0.5">
                          ✓ GUESSED IT (+1 PT)
                        </p>
                      ) : missedFinalTurn ? (
                        <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#f4efe4]/45 mt-0.5">
                          FINAL TURN MISSED
                        </p>
                      ) : isRemainingFinalTurn ? (
                        <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#e03a28] mt-0.5">
                          FINAL GUESS REMAINING
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {/* Right: Quick Reminder & Scoring Controls */}
                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {!solved && (
                      <button
                        id={`hub-peek-${player.id}`}
                        type="button"
                        onClick={() => onPeekPlayer(originalIndex)}
                        title={`Reminder of ${player.name}’s character`}
                        aria-label={`Reminder of ${player.name}’s character`}
                        className="m3-btn m3-btn-xs m3-btn-outlined px-2.5 sm:px-3.5"
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        {isRemainingFinalTurn ? (
                          <span className="hidden sm:inline">Reminder</span>
                        ) : (
                          <>
                            <span className="sm:hidden">Peek</span>
                            <span className="hidden sm:inline">Reminder</span>
                          </>
                        )}
                      </button>
                    )}

                    {!isLastTurnRound && !solved && (
                      <button
                        id={`hub-guessed-${player.id}`}
                        type="button"
                        onClick={() => {
                          triggerHaptic([60, 40, 80]);
                          playSuccessTone();
                          onMarkGuessedRight(originalIndex);
                        }}
                        className="m3-btn m3-btn-xs m3-btn-tonal px-3 sm:px-4"
                      >
                        <span className="sm:hidden">✓ +1 pt</span>
                        <span className="hidden sm:inline">✓ Guessed (+1)</span>
                      </button>
                    )}

                    {isRemainingFinalTurn && (
                      <>
                        <button
                          id={`hub-final-missed-${player.id}`}
                          type="button"
                          onClick={() => {
                            triggerHaptic(30);
                            playPassTone();
                            onMarkFinalTurnMissed(originalIndex);
                          }}
                          className="m3-btn m3-btn-xs m3-btn-danger-outlined px-2.5 sm:px-3"
                        >
                          ✕ No
                        </button>

                        <button
                          id={`hub-final-guessed-${player.id}`}
                          type="button"
                          onClick={() => {
                            triggerHaptic([60, 40, 80]);
                            playSuccessTone();
                            onMarkGuessedRight(originalIndex);
                          }}
                          className="m3-btn m3-btn-xs m3-btn-tonal px-3 sm:px-3.5"
                        >
                          ✓ +1 pt
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Action Zone */}
      <div className="w-full shrink-0 z-30 pb-safe pb-2 sm:pb-3 pt-1">
        <div className="max-w-md sm:max-w-xl mx-auto flex flex-col items-center space-y-1.5">
          {isLastTurnRound && (
            <button
              id="hub-finish-round-btn"
              type="button"
              onClick={onFinishFinalTurn}
              className="m3-btn m3-btn-filled w-full min-h-[50px]"
            >
              <span>Finish Round &amp; View Scores</span>
              <span aria-hidden="true">→</span>
            </button>
          )}

          <button
            id="hub-end-round-btn"
            type="button"
            onClick={onRequestEndRound}
            className="m3-btn m3-btn-text-danger"
          >
            End round (no points)
          </button>
        </div>
      </div>
    </div>
  );
};
