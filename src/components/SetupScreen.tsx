import React, { useState, useRef, useEffect } from 'react';
import { Check, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { Player, MediaType } from '../types';
import { TopNavBar } from './TopNavBar';
import { MedievalIcon } from './MedievalIcon';
import { ShepherdStar } from './ShepherdStar';
import { ALL_MEDIA_TYPES, MEDIA_TYPE_OPTIONS } from '../data/mediaTypes';

interface SetupScreenProps {
  players: Player[];
  enabledMediaTypes: MediaType[];
  onUpdatePlayers: (players: Player[]) => void;
  onUpdateMediaTypes: (mediaTypes: MediaType[]) => void;
  onClearScores?: () => void;
  onProceedToCommonalities: (finalPlayers: Player[]) => void;
  onBackToLanding: () => void;
  onOpenRules: () => void;
}

const AVATAR_COLORS = [
  'bg-[#b9bfff] text-[#09120e]',
  'bg-[#e03a28] text-[#f4efe4]',
  'bg-[#f4efe4] text-[#09120e]',
];

export const SetupScreen: React.FC<SetupScreenProps> = ({
  players,
  enabledMediaTypes,
  onUpdatePlayers,
  onUpdateMediaTypes,
  onClearScores,
  onProceedToCommonalities,
  onBackToLanding,
  onOpenRules,
}) => {
  const [draftName, setDraftName] = useState('');
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);
  const [isInputFocused, setIsInputFocused] = useState<boolean>(false);
  const [isMediaDropdownOpen, setIsMediaDropdownOpen] = useState<boolean>(false);

  const handleToggleMediaType = (mediaId: MediaType) => {
    const isActive = enabledMediaTypes.includes(mediaId);
    if (isActive) {
      // Keep at least one media type selected
      if (enabledMediaTypes.length <= 1) return;
      onUpdateMediaTypes(enabledMediaTypes.filter((m) => m !== mediaId));
    } else {
      onUpdateMediaTypes([...enabledMediaTypes, mediaId]);
    }
  };

  const isFiltered = enabledMediaTypes.length < ALL_MEDIA_TYPES.length;
  const excludedOptions = MEDIA_TYPE_OPTIONS.filter((opt) => !enabledMediaTypes.includes(opt.id));
  const mediaSummaryLabel = !isFiltered
    ? 'All media'
    : excludedOptions.length <= 2
    ? `No ${excludedOptions.map((o) => o.label).join(', ')}`
    : `${enabledMediaTypes.length} of ${ALL_MEDIA_TYPES.length} media types`;

  const playerInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const draftInputRef = useRef<HTMLInputElement | null>(null);
  const nextEmptyInputRef = useRef<HTMLInputElement | null>(null);
  const ledgerScrollRef = useRef<HTMLDivElement | null>(null);
  const blurTimeoutRef = useRef<number | null>(null);
  const mediaDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isMediaDropdownOpen) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (mediaDropdownRef.current && !mediaDropdownRef.current.contains(e.target as Node)) {
        setIsMediaDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMediaDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMediaDropdownOpen]);

  const handleInputFocus = () => {
    if (blurTimeoutRef.current) {
      window.clearTimeout(blurTimeoutRef.current);
      blurTimeoutRef.current = null;
    }
    setIsInputFocused(true);
    requestAnimationFrame(() => {
      if (ledgerScrollRef.current) {
        ledgerScrollRef.current.scrollTop = ledgerScrollRef.current.scrollHeight;
      }
    });
  };

  const handleInputBlur = () => {
    blurTimeoutRef.current = window.setTimeout(() => {
      setIsInputFocused(false);
    }, 120);
  };

  // Track visualViewport height so when the mobile keyboard pops up, the layout shrinks cleanly above the keyboard
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    const handleResize = () => {
      setViewportHeight(Math.round(vv.height));
      if (window.scrollY !== 0) {
        window.scrollTo(0, 0);
      }
      requestAnimationFrame(() => {
        if (ledgerScrollRef.current) {
          ledgerScrollRef.current.scrollTop = ledgerScrollRef.current.scrollHeight;
        }
      });
    };

    handleResize();
    vv.addEventListener('resize', handleResize);
    vv.addEventListener('scroll', handleResize);
    return () => {
      vv.removeEventListener('resize', handleResize);
      vv.removeEventListener('scroll', handleResize);
    };
  }, []);

  // Keep the bottom of the player list (active typing row) scrolled into view as players are added
  useEffect(() => {
    if (ledgerScrollRef.current) {
      ledgerScrollRef.current.scrollTop = ledgerScrollRef.current.scrollHeight;
    }
  }, [players.length, draftName.length > 0, isInputFocused]);

  const commitDraft = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return null;

    const newPlayer: Player = {
      id: `p-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: trimmed,
      avatarColor: AVATAR_COLORS[players.length % AVATAR_COLORS.length],
      score: 0,
    };

    const updated = [...players, newPlayer];
    onUpdatePlayers(updated);
    setDraftName('');
    return newPlayer;
  };

  const handleExistingKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (idx < players.length - 1) {
        playerInputRefs.current[idx + 1]?.focus();
      } else {
        draftInputRef.current?.focus();
      }
    }
  };

  const handleDraftKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (draftName.trim()) {
        commitDraft(draftName);
        requestAnimationFrame(() => {
          draftInputRef.current?.focus();
        });
      }
    }
  };

  const handleUpdatePlayerName = (idx: number, newName: string) => {
    const updated = [...players];
    updated[idx] = { ...updated[idx], name: newName };
    onUpdatePlayers(updated);
  };

  const handleRemovePlayer = (id: string) => {
    onUpdatePlayers(players.filter((p) => p.id !== id));
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    setDragOverIndex(index);
  };

  const handleDrop = (index: number) => {
    if (draggedIndex === null || draggedIndex === index) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const updated = [...players];
    const [moved] = updated.splice(draggedIndex, 1);
    updated.splice(index, 0, moved);
    onUpdatePlayers(updated);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleProceed = () => {
    let finalPlayers = [...players];
    if (draftName.trim()) {
      const newPlayer: Player = {
        id: `p-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: draftName.trim(),
        avatarColor: AVATAR_COLORS[players.length % AVATAR_COLORS.length],
        score: 0,
      };
      finalPlayers = [...players, newPlayer];
      onUpdatePlayers(finalPlayers);
      setDraftName('');
    }
    onProceedToCommonalities(finalPlayers);
  };

  const effectiveCount = players.length + (draftName.trim() ? 1 : 0);
  const canProceed = effectiveCount >= 2;
  const hasAnyScore = players.some((p) => p.score > 0);
  const isCompactViewport = viewportHeight !== null && viewportHeight < 560;
  const hideMobileHeader = isInputFocused || isCompactViewport;

  return (
    <div
      id="setup-screen"
      style={viewportHeight ? { height: `${viewportHeight}px`, maxHeight: `${viewportHeight}px` } : undefined}
      className="w-full max-w-6xl mx-auto flex-1 flex flex-col justify-between py-2 sm:py-6 px-5 sm:px-10 h-[100dvh] overflow-hidden"
    >
      <TopNavBar onGoHome={onBackToLanding} onOpenRules={onOpenRules} />

      {/* Main Content: Single column on mobile with players anchored to bottom, wide 2-column spread on desktop */}
      <div className="py-1 sm:py-6 flex-1 flex flex-col min-h-0 lg:grid lg:grid-cols-12 lg:gap-12 lg:items-center w-full">
        {/* Left Column on Desktop: Title, Editorial Epigraph & German Shepherd Scribe */}
        <div className="hidden lg:block lg:col-span-5 text-left space-y-4 shrink-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.22em] text-[#b9bfff]">
            <MedievalIcon name="star" size={14} className="text-[#b9bfff]" />
            <span>ACT I // THE ROSTER</span>
          </span>
          <h1 className="text-7xl lg:text-8xl font-jacquard text-[#f4efe4] leading-[0.92]">
            Players
          </h1>
          <p className="font-serif-editorial italic text-xl text-[#f4efe4]/80 max-w-xs leading-relaxed">
            Inscribe at least two souls to enter the circle of deduction.
          </p>

          {hasAnyScore && onClearScores && (
            <div className="pt-1">
              <button
                id="setup-clear-scores-btn-desktop"
                type="button"
                onClick={onClearScores}
                className="m3-btn m3-btn-xs m3-btn-danger-outlined"
              >
                Clear scores
              </button>
            </div>
          )}

          {/* German Shepherd Jester Scribe Illustration on Desktop */}
          <div className="pt-2">
            <img
              src="/assets/illus-shepherd-scribe.png"
              alt="Medieval folk woodblock of a German Shepherd jester scribe holding a scroll and quill surrounded by 7-pointed stars"
              className="w-72 xl:w-80 max-h-[36dvh] h-auto object-contain opacity-95 drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)]"
            />
          </div>
        </div>

        {/* Right Column: Editorial Player Ledger — Stuck to the bottom on mobile (mt-auto) and pushed up as players are added */}
        <div className="lg:col-span-7 flex-1 flex flex-col min-h-0 w-full max-w-lg lg:max-w-none mx-auto lg:h-full">
          <div
            ref={ledgerScrollRef}
            className="flex-1 overflow-y-auto flex flex-col min-h-0 no-scrollbar"
          >
            {/* Mobile Header: Hidden while entering names, and scrolls up naturally as players are added */}
            {!hideMobileHeader && (
              <div className="lg:hidden text-center space-y-1.5 mb-3 pt-1 shrink-0 flex flex-col items-center">
                <img
                  src="/assets/illus-shepherd-scribe.png"
                  alt="German Shepherd jester scribe holding a scroll and quill"
                  className="w-40 xs:w-44 sm:w-48 max-h-[24dvh] h-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)] mb-0.5"
                />
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#b9bfff]">
                  <MedievalIcon name="star" size={12} className="text-[#b9bfff]" />
                  <span>ACT I // THE ROSTER</span>
                </span>
                <h1 className="text-5xl xs:text-6xl font-jacquard text-[#f4efe4] leading-[0.92]">
                  Players
                </h1>
                <p className="font-serif-editorial italic text-base text-[#f4efe4]/80 max-w-xs mx-auto leading-snug">
                  Inscribe at least two souls to enter the circle of deduction.
                </p>

                {hasAnyScore && onClearScores && (
                  <div className="pt-1">
                    <button
                      id="setup-clear-scores-btn"
                      type="button"
                      onClick={onClearScores}
                      className="m3-btn m3-btn-xs m3-btn-danger-outlined"
                    >
                      Clear scores
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="mt-auto lg:my-auto border-t border-b border-[#f4efe4]/35 divide-y divide-[#f4efe4]/20 bg-[#09120e]/60">
              {players.map((player, idx) => (
                <div
                  key={player.id}
                  draggable
                  onDragStart={() => handleDragStart(idx)}
                  onDragOver={(e) => handleDragOver(e, idx)}
                  onDrop={() => handleDrop(idx)}
                  onDragEnd={handleDragEnd}
                  className={`flex items-center justify-between min-h-[50px] sm:min-h-[56px] py-2 sm:py-3 px-2.5 sm:px-4 transition-all select-none group ${
                    draggedIndex === idx
                      ? 'opacity-40 bg-[#b9bfff]/10'
                      : dragOverIndex === idx
                      ? 'border-t-2 border-[#b9bfff] bg-[#b9bfff]/10'
                      : 'hover:bg-[#f4efe4]/[0.03]'
                  }`}
                >
                  {/* Left: Drag Handle + 1-Bit Pixel Ring Index */}
                  <div
                    className="flex items-center space-x-2.5 cursor-grab active:cursor-grabbing shrink-0 mr-3 py-1"
                    title="Hold and drag to reorder"
                    onMouseDown={() => handleDragStart(idx)}
                  >
                    <MedievalIcon name="drag" className="text-xs text-[#f4efe4]/40 group-hover:text-[#b9bfff]" />
                    <div className="pixel-ring text-xs font-semibold text-[#f4efe4] scale-90">
                      {idx + 1}
                    </div>
                  </div>

                  {/* Center: Editable Player Name */}
                  <div className="flex items-center flex-1 min-w-0">
                    <input
                      ref={(el) => {
                        playerInputRefs.current[idx] = el;
                      }}
                      type="text"
                      value={player.name}
                      onChange={(e) => handleUpdatePlayerName(idx, e.target.value)}
                      onKeyDown={(e) => handleExistingKeyDown(e, idx)}
                      onFocus={handleInputFocus}
                      onBlur={handleInputBlur}
                      className="w-full bg-transparent font-serif-editorial text-xl sm:text-2xl text-[#f4efe4] focus:outline-none focus:text-[#b9bfff]"
                      maxLength={24}
                    />

                    {player.score > 0 && (
                      <span className="text-xs font-medium uppercase tracking-widest text-[#b9bfff] border border-[#b9bfff]/40 rounded-full px-2.5 py-0.5 shrink-0 ml-2">
                        {player.score} {player.score === 1 ? 'PT' : 'PTS'}
                      </span>
                    )}
                  </div>

                  {/* Right: Remove Button */}
                  <button
                    id={`remove-player-${player.id}`}
                    type="button"
                    onClick={() => handleRemovePlayer(player.id)}
                    className="m3-icon-btn hover:text-[#ffb4ab] hover:bg-[#e03a28]/15 shrink-0 ml-1"
                    title="Remove player"
                    aria-label={`Remove ${player.name}`}
                  >
                    <MedievalIcon name="close" className="text-xs" />
                  </button>
                </div>
              ))}

              {/* Active Draft Input Row — Always anchored at the bottom above the CTA */}
              <div className="flex items-center justify-between min-h-[50px] sm:min-h-[56px] py-2 sm:py-3 px-2.5 sm:px-4 transition-all">
                <div className="flex items-center space-x-2.5 shrink-0 mr-3 opacity-45">
                  <MedievalIcon name="drag" className="text-xs text-[#f4efe4]/30" />
                  <div className="pixel-ring text-xs font-semibold text-[#f4efe4] scale-90">
                    {players.length + 1}
                  </div>
                </div>

                <div className="flex items-center flex-1 min-w-0">
                  <input
                    ref={draftInputRef}
                    id="active-player-name-input"
                    type="text"
                    placeholder={
                      players.length === 0
                        ? 'Inscribe Player 1...'
                        : players.length === 1
                        ? 'Inscribe Player 2...'
                        : 'Add another player...'
                    }
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={handleDraftKeyDown}
                    onFocus={handleInputFocus}
                    onBlur={handleInputBlur}
                    className="w-full bg-transparent font-serif-editorial italic text-xl sm:text-2xl text-[#f4efe4] placeholder-[#f4efe4]/35 focus:outline-none"
                    maxLength={24}
                    autoFocus={players.length === 0}
                  />
                </div>

                {draftName && (
                  <button
                    type="button"
                    onClick={() => setDraftName('')}
                    className="m3-icon-btn shrink-0 ml-1"
                    title="Clear"
                    aria-label="Clear name"
                  >
                    <MedievalIcon name="close" className="text-xs" />
                  </button>
                )}
              </div>

              {/* Subsequent Empty Row */}
              {draftName.length > 0 && (
                <div
                  className="flex items-center justify-between min-h-[48px] sm:min-h-[54px] py-2 sm:py-3 px-2.5 sm:px-4 transition-all opacity-35 hover:opacity-70 cursor-text"
                  onClick={() => {
                    if (draftName.trim()) {
                      commitDraft(draftName);
                      requestAnimationFrame(() => {
                        draftInputRef.current?.focus();
                      });
                    }
                  }}
                >
                  <div className="flex items-center space-x-2.5 shrink-0 mr-3">
                    <MedievalIcon name="drag" className="text-xs text-[#f4efe4]/30" />
                    <div className="pixel-ring text-xs font-semibold text-[#f4efe4] scale-90">
                      {players.length + 2}
                    </div>
                  </div>

                  <div className="flex items-center flex-1 min-w-0">
                    <input
                      ref={nextEmptyInputRef}
                      type="text"
                      placeholder="Add another player..."
                      disabled
                      className="w-full bg-transparent font-serif-editorial italic text-xl text-[#f4efe4]/40 placeholder-[#f4efe4]/40 cursor-text focus:outline-none pointer-events-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Compact Media Filter Multi-Select Dropdown */}
          <div
            id="media-filter-section"
            ref={mediaDropdownRef}
            className={`${
              hideMobileHeader ? 'hidden lg:block' : 'block'
            } relative shrink-0 mt-2.5 sm:mt-3`}
          >
            <button
              id="media-filter-dropdown-trigger"
              type="button"
              aria-haspopup="listbox"
              aria-expanded={isMediaDropdownOpen}
              onClick={() => setIsMediaDropdownOpen((prev) => !prev)}
              className={`w-full flex items-center justify-between gap-3 rounded-full px-4 py-2 min-h-[40px] border text-xs sm:text-sm transition-all cursor-pointer select-none ${
                isMediaDropdownOpen || isFiltered
                  ? 'bg-[#b9bfff]/12 border-[#b9bfff]/60 text-[#f4efe4]'
                  : 'bg-[#09120e]/75 border-[#f4efe4]/22 text-[#f4efe4]/85 hover:border-[#f4efe4]/45 hover:bg-[#f4efe4]/[0.05]'
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#b9bfff] shrink-0" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#b9bfff] shrink-0">
                  Media
                </span>
                <span className="text-[#f4efe4]/40 shrink-0" aria-hidden="true">
                  ·
                </span>
                <span className="truncate font-medium text-[#f4efe4]/90">
                  {mediaSummaryLabel}
                </span>
              </span>

              <ChevronDown
                className={`w-4 h-4 text-[#f4efe4]/65 shrink-0 transition-transform duration-200 ${
                  isMediaDropdownOpen ? 'rotate-180 text-[#b9bfff]' : ''
                }`}
              />
            </button>

            {isMediaDropdownOpen && (
              <div
                id="media-filter-dropdown-menu"
                role="listbox"
                aria-multiselectable="true"
                aria-label="Filter media types"
                className="absolute bottom-full left-0 right-0 mb-2 z-40 rounded-2xl bg-[#0d1914] border border-[#f4efe4]/30 shadow-[0_18px_42px_rgba(0,0,0,0.75)] overflow-hidden"
              >
                {/* Dropdown Header */}
                <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-[#f4efe4]/15 bg-[#09120e]/80">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b9bfff]">
                    <ShepherdStar size={11} className="text-[#b9bfff]" />
                    <span>Filter Media Types</span>
                  </span>

                  <div className="flex items-center gap-3">
                    {isFiltered && (
                      <button
                        id="media-filter-reset-btn"
                        type="button"
                        onClick={() => onUpdateMediaTypes([...ALL_MEDIA_TYPES])}
                        className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#b9bfff] hover:text-[#f4efe4] underline underline-offset-4 cursor-pointer"
                      >
                        Select all
                      </button>
                    )}
                    <button
                      id="media-filter-done-btn"
                      type="button"
                      onClick={() => setIsMediaDropdownOpen(false)}
                      className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f4efe4]/80 hover:text-[#b9bfff] cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>

                {/* Multi-select Checklist */}
                <div className="max-h-[46dvh] overflow-y-auto divide-y divide-[#f4efe4]/10">
                  {MEDIA_TYPE_OPTIONS.map((opt) => {
                    const isActive = enabledMediaTypes.includes(opt.id);
                    const isLastActive = isActive && enabledMediaTypes.length === 1;

                    return (
                      <button
                        key={opt.id}
                        id={`media-filter-${opt.id}`}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        disabled={isLastActive}
                        onClick={() => handleToggleMediaType(opt.id)}
                        className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer select-none ${
                          isActive
                            ? 'bg-[#b9bfff]/[0.06] hover:bg-[#b9bfff]/[0.12]'
                            : 'hover:bg-[#f4efe4]/[0.04]'
                        } ${isLastActive ? 'opacity-65 cursor-not-allowed' : ''}`}
                      >
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-medium leading-tight ${
                              isActive
                                ? 'text-[#f4efe4]'
                                : 'text-[#f4efe4]/45 line-through decoration-[#f4efe4]/35'
                            }`}
                          >
                            {opt.label}
                          </div>
                          <div className="text-xs font-serif-editorial italic text-[#f4efe4]/50 truncate mt-0.5">
                            {opt.examples}
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            isActive
                              ? 'bg-[#b9bfff] border-[#b9bfff] text-[#09120e]'
                              : 'bg-transparent border-[#f4efe4]/30 text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Action Zone: Transparent background, always visible right below the input */}
      <div className="w-full shrink-0 z-30 pb-safe pb-3 sm:pb-4 pt-2">
        <div className="max-w-lg lg:max-w-6xl mx-auto flex items-center justify-between gap-3 sm:gap-6">
          <button
            type="button"
            onClick={onBackToLanding}
            className="m3-btn m3-btn-outlined shrink-0"
          >
            <span aria-hidden="true">←</span>
            <span>Back</span>
          </button>

          <button
            id="proceed-to-commonalities-btn"
            type="button"
            disabled={!canProceed}
            onClick={handleProceed}
            className="m3-btn m3-btn-filled flex-1 sm:flex-initial sm:min-w-[240px]"
          >
            <span>Choose Commonality</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  );
};
