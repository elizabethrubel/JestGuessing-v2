/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Player, ThemePack, GameStage, CandidateCommonality } from './types';
import { LandingScreen } from './components/LandingScreen';
import { SetupScreen } from './components/SetupScreen';
import { PrivacyInterstitialScreen } from './components/PrivacyInterstitialScreen';
import { ActiveTurnScreen } from './components/ActiveTurnScreen';
import { RoundHubScreen } from './components/RoundHubScreen';
import { LastTurnInterstitial } from './components/LastTurnInterstitial';
import { ScoreboardScreen } from './components/ScoreboardScreen';
import { ThemeRevealScreen } from './components/ThemeRevealScreen';
import { CommonalitySelectionScreen } from './components/CommonalitySelectionScreen';
import { RulesOverlay } from './components/RulesOverlay';
import { LatencyTipsOverlay } from './components/LatencyTipsOverlay';
import { EndRoundModal } from './components/EndRoundModal';
import { VERIFIED_CATEGORIES } from './data/verifiedCharacterSets';

const PLAYED_COMMONALITIES_STORAGE_KEY = 'jest_guessing_played_commonalities_v2';
const RECENT_COMMONALITIES_STORAGE_KEY = 'jest_guessing_recent_commonalities_v2';
const DECK_CACHE_STORAGE_KEY = 'jest_guessing_deck_cache_v1';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function loadStoredIdList(key: string): number[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(Number).filter((n) => Number.isFinite(n) && n > 0);
  } catch {
    return [];
  }
}

function saveStoredIdList(key: string, ids: number[]) {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // ignore storage quota errors
  }
}

function loadSessionDeckCache(): Record<number, ThemePack> {
  try {
    const raw = sessionStorage.getItem(DECK_CACHE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<number, ThemePack>;
  } catch {
    return {};
  }
}

function saveSessionDeckCache(cache: Record<number, ThemePack>) {
  try {
    const entries = Object.entries(cache).slice(-24);
    sessionStorage.setItem(DECK_CACHE_STORAGE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // ignore storage quota errors
  }
}

function getLocalVerifiedThemeForCommonality(
  commChoice: CandidateCommonality | null | undefined,
  minCharacters: number = 4
): ThemePack | null {
  if (!commChoice) return null;
  const traitLower = commChoice.trait.trim().toLowerCase();
  const nameLower = commChoice.formattedName.trim().toLowerCase();

  const matchedCat = VERIFIED_CATEGORIES.find(
    (c) =>
      c.commonalityIds?.includes(commChoice.id) ||
      c.trait.toLowerCase() === traitLower ||
      c.name.toLowerCase() === nameLower
  );

  if (!matchedCat || matchedCat.characters.length < Math.max(minCharacters, 4)) {
    return null;
  }

  return {
    id: `${matchedCat.id}-${commChoice.id}`,
    commonalityId: commChoice.id,
    name: commChoice.formattedName || matchedCat.name,
    characters: matchedCat.characters,
  };
}

function getLocalCandidateCommonalities(
  excludeIds: number[] = [],
  recentIds: number[] = []
): CandidateCommonality[] {
  const excludeSet = new Set(excludeIds);
  const recentSet = new Set(recentIds);
  const recentOrder = new Map<number, number>();
  recentIds.forEach((id, idx) => recentOrder.set(id, idx));

  const indexed = VERIFIED_CATEGORIES.map((cat, idx) => ({
    id: cat.commonalityIds?.[0] ?? idx + 1000,
    trait: cat.trait,
    formattedName: cat.name,
  }));

  const freshPool = shuffleArray(
    indexed.filter((c) => !excludeSet.has(c.id) && !recentSet.has(c.id))
  );
  const unplayedRecentPool = indexed
    .filter((c) => !excludeSet.has(c.id) && recentSet.has(c.id))
    .sort((a, b) => (recentOrder.get(a.id) ?? 0) - (recentOrder.get(b.id) ?? 0));
  const immediateRecent = new Set(recentIds.slice(-6));
  const wrapFreshPool = shuffleArray(indexed.filter((c) => !immediateRecent.has(c.id)));
  const wrapFallbackPool = shuffleArray(indexed);

  const picked: CandidateCommonality[] = [];
  const pickedIds = new Set<number>();

  const takeFrom = (list: CandidateCommonality[]) => {
    for (const item of list) {
      if (picked.length >= 3) break;
      if (pickedIds.has(item.id)) continue;
      pickedIds.add(item.id);
      picked.push(item);
    }
  };

  takeFrom(freshPool);
  takeFrom(unplayedRecentPool);
  takeFrom(wrapFreshPool);
  takeFrom(wrapFallbackPool);

  return picked;
}

export default function App() {
  // Upon first landing, there should be NO users automatically applied
  const [players, setPlayers] = useState<Player[]>(() => {
    try {
      const saved = localStorage.getItem('who_am_i_players_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback
    }
    return [];
  });

  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [activeTheme, setActiveTheme] = useState<ThemePack | null>(null);
  const [stage, setStage] = useState<GameStage>('landing');
  const [activePlayerIndex, setActivePlayerIndex] = useState<number>(0);
  const [roundStartIndex, setRoundStartIndex] = useState<number>(0);
  const [previousRoundWinnerId, setPreviousRoundWinnerId] = useState<string | null>(null);
  const [showRules, setShowRules] = useState<boolean>(false);
  const [showEndRoundModal, setShowEndRoundModal] = useState<boolean>(false);
  const [roundEndedWithoutPoints, setRoundEndedWithoutPoints] = useState<boolean>(false);
  const [isLoadingRound, setIsLoadingRound] = useState<boolean>(false);
  const [loadingContext, setLoadingContext] = useState<{ title: string; subtitle: string }>({
    title: 'Divining Commonality',
    subtitle: 'Aligning matching secret identities for your players...',
  });
  const [isRerollingCharacter, setIsRerollingCharacter] = useState<boolean>(false);

  // Persisted freshness tracking across browser reloads and rerolls
  const [playedCommonalityIds, setPlayedCommonalityIds] = useState<number[]>(() =>
    loadStoredIdList(PLAYED_COMMONALITIES_STORAGE_KEY)
  );
  const playedCommonalityIdsRef = useRef<number[]>(playedCommonalityIds);

  const [recentCommonalityIds, setRecentCommonalityIds] = useState<number[]>(() =>
    loadStoredIdList(RECENT_COMMONALITIES_STORAGE_KEY)
  );
  const recentCommonalityIdsRef = useRef<number[]>(recentCommonalityIds);
  const catalogSizeRef = useRef<number>(VERIFIED_CATEGORIES.length);

  // Two-Stage Candidate Commonalities (0 tokens, 0ms)
  const [candidateCommonalities, setCandidateCommonalities] = useState<CandidateCommonality[]>(() =>
    getLocalCandidateCommonalities(
      loadStoredIdList(PLAYED_COMMONALITIES_STORAGE_KEY),
      loadStoredIdList(RECENT_COMMONALITIES_STORAGE_KEY)
    )
  );
  const [selectedCommonality, setSelectedCommonality] = useState<CandidateCommonality | null>(null);

  // Deck Cache for EACH candidate commonality sitting in memory (+ sessionStorage) for 0ms instant launch
  const candidateDeckCacheRef = useRef<Record<number, ThemePack>>(loadSessionDeckCache());
  const inFlightDeckPromisesRef = useRef<Map<number, Promise<ThemePack | null>>>(new Map());
  const nextCandidatesPreparedRef = useRef<boolean>(false);

  // Initial reveal pass & Live Table hub mechanics
  const [initialPassRemainingIds, setInitialPassRemainingIds] = useState<string[]>([]);
  const [roundHubActive, setRoundHubActive] = useState<boolean>(false);
  const [isReminderPeek, setIsReminderPeek] = useState<boolean>(false);

  // Last Turn mechanics
  const [isLastTurnRound, setIsLastTurnRound] = useState<boolean>(false);
  const [lastTurnTriggerPlayerId, setLastTurnTriggerPlayerId] = useState<string | null>(null);
  const [lastTurnRemainingPlayerIds, setLastTurnRemainingPlayerIds] = useState<string[]>([]);
  const [lastTurnWinner, setLastTurnWinner] = useState<Player | null>(null);
  const [turnCounter, setTurnCounter] = useState<number>(1);

  // Sync players to local storage
  useEffect(() => {
    try {
      localStorage.setItem('who_am_i_players_v2', JSON.stringify(players));
    } catch {
      // ignore
    }
  }, [players]);

  const recordPlayedCommonality = (id?: number) => {
    if (!id || !Number.isFinite(id)) return;
    const deduped = [...playedCommonalityIdsRef.current.filter((x) => x !== id), id];
    const maxBeforeWrap = Math.max(catalogSizeRef.current - 2, 12);
    const next = deduped.length >= maxBeforeWrap ? deduped.slice(-6) : deduped;
    playedCommonalityIdsRef.current = next;
    setPlayedCommonalityIds(next);
    saveStoredIdList(PLAYED_COMMONALITIES_STORAGE_KEY, next);
  };

  const recordRecentCommonalities = (ids: number[]) => {
    const valid = ids.filter((id) => Number.isFinite(id) && id > 0);
    if (valid.length === 0) return;
    const merged = [...recentCommonalityIdsRef.current.filter((x) => !valid.includes(x)), ...valid];
    const cap = Math.min(48, Math.max(15, Math.floor(catalogSizeRef.current * 0.75)));
    const next = merged.slice(-cap);
    recentCommonalityIdsRef.current = next;
    setRecentCommonalityIds(next);
    saveStoredIdList(RECENT_COMMONALITIES_STORAGE_KEY, next);
  };

  // Single deduplicated deck fetcher:
  // 1) 0ms memory/session cache hit
  // 2) 0ms local verified ground-truth hit (zero network)
  // 3) Reuses existing in-flight promise (never fires duplicate API calls!)
  // 4) Fetches /api/round-theme once and caches result
  const fetchDeckForCommonality = (
    cand: CandidateCommonality,
    playerCount: number
  ): Promise<ThemePack | null> => {
    const neededChars = Math.max(playerCount, 4);

    // 1. Memory / sessionStorage cache hit (0ms)
    const cached = candidateDeckCacheRef.current[cand.id];
    if (cached && cached.characters && cached.characters.length >= neededChars) {
      return Promise.resolve(cached);
    }

    // 2. Bundled local verified deck hit (0ms, zero network)
    const localVerified = getLocalVerifiedThemeForCommonality(cand, neededChars);
    if (localVerified) {
      candidateDeckCacheRef.current[cand.id] = localVerified;
      return Promise.resolve(localVerified);
    }

    // 3. Reuse an existing in-flight promise for this exact commonality
    const existing = inFlightDeckPromisesRef.current.get(cand.id);
    if (existing) {
      return existing;
    }

    // 4. Single network request for AI-generated commonalities
    const countForRequest = Math.max(playerCount, 6);
    const placeholderPlayers = Array.from({ length: countForRequest }, (_, idx) => ({
      id: `p-${idx}`,
      name: `Player ${idx + 1}`,
    }));

    const promise = (async (): Promise<ThemePack | null> => {
      try {
        const res = await fetch('/api/round-theme', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            players: placeholderPlayers,
            excludeCommonalityIds: playedCommonalityIdsRef.current,
            specificCommonalityId: cand.id,
            specificTrait: cand.trait,
          }),
        });
        if (res.ok) {
          const theme: ThemePack = await res.json();
          if (theme && theme.characters && theme.characters.length > 0) {
            if (!theme.commonalityId || theme.commonalityId === cand.id) {
              candidateDeckCacheRef.current[cand.id] = theme;
              saveSessionDeckCache(candidateDeckCacheRef.current);
            }
            return theme;
          }
        }
      } catch {
        // Silently ignore prefetch failures; caller handles fallback
      } finally {
        inFlightDeckPromisesRef.current.delete(cand.id);
      }
      return null;
    })();

    inFlightDeckPromisesRef.current.set(cand.id, promise);
    return promise;
  };

  // Load candidate commonalities from catalog (with instant local fallback), excluding played & recently shown IDs
  const fetchCandidateCommonalities = async (extraRecentIds: number[] = []) => {
    if (extraRecentIds.length > 0) {
      recordRecentCommonalities(extraRecentIds);
    }

    const excludeIds = playedCommonalityIdsRef.current;
    const recentIds = recentCommonalityIdsRef.current;

    try {
      const params = new URLSearchParams();
      if (excludeIds.length > 0) params.set('exclude', excludeIds.join(','));
      if (recentIds.length > 0) params.set('recent', recentIds.join(','));
      const res = await fetch(`/api/candidate-commonalities?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (typeof data.catalogSize === 'number' && data.catalogSize > 0) {
          catalogSizeRef.current = data.catalogSize;
        }
        if (data.candidates && Array.isArray(data.candidates) && data.candidates.length > 0) {
          setCandidateCommonalities(data.candidates);
          setSelectedCommonality(data.candidates[0]);
          return;
        }
      }
    } catch (err) {
      console.warn('Failed to fetch candidate commonalities, using local verified catalog:', err);
    }
    const localCands = getLocalCandidateCommonalities(excludeIds, recentIds);
    setCandidateCommonalities(localCands);
    setSelectedCommonality(localCands[0] || null);
  };

  // Fetch initial fresh candidates once on mount
  useEffect(() => {
    fetchCandidateCommonalities();
  }, []);

  // Mark candidates as recently shown once the player actually views them on the Choose Commonality screen
  useEffect(() => {
    if (stage === 'commonality_selection' && candidateCommonalities.length > 0) {
      recordRecentCommonalities(candidateCommonalities.map((c) => c.id));
    }
  }, [stage, candidateCommonalities]);

  // Pre-warm ALL candidate decks IN PARALLEL as soon as candidates arrive (even on Landing/Setup/Scoreboard).
  // Verified decks resolve synchronously in 0ms with zero network traffic; AI decks warm concurrently.
  useEffect(() => {
    if (candidateCommonalities.length === 0) return;
    const targetCount = Math.max(players.length, 6);
    void Promise.allSettled(
      candidateCommonalities.map((cand) => fetchDeckForCommonality(cand, targetCount))
    );
  }, [candidateCommonalities, players.length]);

  // While players celebrate and read the Scoreboard, quietly draw & pre-warm the next round's 3 decrees
  useEffect(() => {
    if (stage === 'scoreboard' && !nextCandidatesPreparedRef.current) {
      nextCandidatesPreparedRef.current = true;
      void fetchCandidateCommonalities();
    }
  }, [stage]);

  // Core round initiator: 0ms launch for verified & preloaded decks, deduplicated await for in-flight decks
  const handleStartRandomRound = async (
    customPlayersList?: Player[],
    chosenCommonality?: CandidateCommonality | null,
    contextTitle?: string,
    contextSubtitle?: string
  ) => {
    const targetPlayers = customPlayersList || players;
    if (targetPlayers.length < 2) return;

    const commChoice = chosenCommonality !== undefined ? chosenCommonality : selectedCommonality;
    const neededChars = Math.max(targetPlayers.length, 4);

    // 1. Instant 0ms launch from in-memory / sessionStorage cache
    if (commChoice) {
      const cached = candidateDeckCacheRef.current[commChoice.id];
      if (cached && cached.characters && cached.characters.length >= neededChars) {
        handleStartRound(cached, targetPlayers, commChoice);
        return;
      }

      // 2. Instant 0ms launch from bundled local verified deck (zero network round-trip)
      const localVerified = getLocalVerifiedThemeForCommonality(commChoice, neededChars);
      if (localVerified) {
        candidateDeckCacheRef.current[commChoice.id] = localVerified;
        handleStartRound(localVerified, targetPlayers, commChoice);
        return;
      }
    }

    // Delay showing the full-screen loading overlay by 200ms so fast or nearly-complete prefetches never flash
    setLoadingContext({
      title: contextTitle || (commChoice ? commChoice.formattedName : 'Divining the Commonality'),
      subtitle: contextSubtitle || 'Consulting the royal archives to bind all players under one secret decree...',
    });
    let overlayShown = false;
    const overlayTimer = window.setTimeout(() => {
      overlayShown = true;
      setIsLoadingRound(true);
    }, 200);

    try {
      // 3. If a commonality was chosen, await the deduplicated in-flight prefetch (or start one cleanly)
      if (commChoice) {
        const theme = await fetchDeckForCommonality(commChoice, targetPlayers.length);
        if (theme && theme.characters && theme.characters.length > 0) {
          handleStartRound(theme, targetPlayers, commChoice);
          return;
        }
      } else {
        // Generic random shuffle (e.g., ThemeRevealScreen)
        const res = await fetch('/api/round-theme', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            players: targetPlayers.map((p) => ({ id: p.id, name: p.name })),
            excludeCommonalityIds: playedCommonalityIdsRef.current,
          }),
        });

        if (res.ok) {
          const theme: ThemePack & { commonalityId?: number } = await res.json();
          if (theme && theme.characters && theme.characters.length > 0) {
            handleStartRound(theme, targetPlayers, commChoice);
            return;
          }
        }
      }

      // Local fallback matching chosen commonality if API fails
      const matchedFallback = getLocalVerifiedThemeForCommonality(commChoice, 4);
      if (matchedFallback) {
        handleStartRound(matchedFallback, targetPlayers, commChoice);
        return;
      }

      const { CURATED_THEMES } = await import('./data/themes');
      const fallback = CURATED_THEMES[Math.floor(Math.random() * CURATED_THEMES.length)];
      handleStartRound(fallback, targetPlayers, commChoice);
    } catch (err) {
      console.error('Error starting round with random commonality:', err);
      const matchedFallback = getLocalVerifiedThemeForCommonality(commChoice, 4);
      if (matchedFallback) {
        handleStartRound(matchedFallback, targetPlayers, commChoice);
        return;
      }
      const { CURATED_THEMES } = await import('./data/themes');
      const fallback = CURATED_THEMES[Math.floor(Math.random() * CURATED_THEMES.length)];
      handleStartRound(fallback, targetPlayers, commChoice);
    } finally {
      window.clearTimeout(overlayTimer);
      if (overlayShown) {
        setIsLoadingRound(false);
      }
    }
  };

  // Track all characters assigned or rejected in the current round to NEVER repeat a character
  const [seenCharactersInRound, setSeenCharactersInRound] = useState<Set<string>>(new Set());

  // Start round with theme and distribute characters
  const handleStartRound = (theme: ThemePack, playerList?: Player[], chosenComm?: CandidateCommonality | null) => {
    const list = playerList || players;
    const commChoice = chosenComm !== undefined ? chosenComm : selectedCommonality;
    const matchesChosen = !commChoice || !theme.commonalityId || theme.commonalityId === commChoice.id;
    const resolvedCommonalityId = matchesChosen && commChoice ? commChoice.id : theme.commonalityId;
    const finalTheme: ThemePack = {
      ...theme,
      name: matchesChosen && commChoice ? commChoice.formattedName : theme.name,
      commonalityId: resolvedCommonalityId,
    };
    setActiveTheme(finalTheme);
    recordPlayedCommonality(resolvedCommonalityId);
    nextCandidatesPreparedRef.current = false;

    // Shuffle characters uniformly and distribute to players
    const unassignedChars = shuffleArray(theme.characters);
    
    let charIndex = 0;
    const initialSeen = new Set<string>();

    const updatedPlayers = list.map((player) => {
      const assignedChar = unassignedChars[charIndex % unassignedChars.length];
      charIndex++;
      
      if (assignedChar) {
        if (assignedChar.wikiSlug) initialSeen.add(assignedChar.wikiSlug.toLowerCase());
        if (assignedChar.name) initialSeen.add(assignedChar.name.toLowerCase());
      }

      return {
        ...player,
        assignedCharacter: assignedChar,
        hasGuessedCorrectly: false,
      };
    });

    // Previous round's winner guesses first in the next round (falls back to Player 1 if absent)
    const winnerIndex = previousRoundWinnerId
      ? updatedPlayers.findIndex((p) => p.id === previousRoundWinnerId)
      : -1;
    const startIndex = winnerIndex >= 0 ? winnerIndex : 0;
    const initialPassOrder = updatedPlayers.map(
      (_, offset) => updatedPlayers[(startIndex + offset) % updatedPlayers.length].id
    );

    setSeenCharactersInRound(initialSeen);
    setPlayers(updatedPlayers);
    setRoundStartIndex(startIndex);
    setActivePlayerIndex(startIndex);
    setInitialPassRemainingIds(initialPassOrder);
    setRoundHubActive(false);
    setIsReminderPeek(false);
    setIsLastTurnRound(false);
    setLastTurnTriggerPlayerId(null);
    setLastTurnRemainingPlayerIds([]);
    setLastTurnWinner(null);
    setRoundEndedWithoutPoints(false);
    setShowEndRoundModal(false);
    setTurnCounter(1);
    // User directly proceeds to first player's turn, never repeating the commonality
    setStage('privacy_interstitial');
  };

  // Award +1 point to a player who guessed their character right (either from Pass 1, Reminder Peek, or Live Table Hub)
  const handlePlayerGuessedRight = (playerIndex: number, returnToHubAfter: boolean) => {
    const targetPlayer = players[playerIndex];
    if (!targetPlayer || targetPlayer.hasGuessedCorrectly) {
      if (returnToHubAfter) {
        setIsReminderPeek(false);
        setStage('round_hub');
      }
      return;
    }

    const updatedPlayers = players.map((p, idx) =>
      idx === playerIndex
        ? { ...p, score: p.score + 1, hasGuessedCorrectly: true }
        : p
    );
    setPlayers(updatedPlayers);
    setIsReminderPeek(false);

    // Trigger Last Turn Interstitial if this is the FIRST player to guess correctly!
    if (!isLastTurnRound) {
      setIsLastTurnRound(true);
      setLastTurnTriggerPlayerId(targetPlayer.id);
      setLastTurnWinner(targetPlayer);

      const remaining: string[] = [];
      const total = players.length;
      for (let i = 1; i < total; i++) {
        const nextIdx = (playerIndex + i) % total;
        remaining.push(players[nextIdx].id);
      }

      if (remaining.length === 0) {
        setPreviousRoundWinnerId(targetPlayer.id);
        setRoundEndedWithoutPoints(false);
        setStage('scoreboard');
        return;
      }

      setLastTurnRemainingPlayerIds(remaining);
      const nextIndex = (playerIndex + 1) % total;
      setActivePlayerIndex(nextIndex);
      setTurnCounter((t) => t + 1);
      setStage('last_turn_interstitial');
      return;
    }

    // Ongoing Last Turn round
    const remaining = lastTurnRemainingPlayerIds.filter((id) => id !== targetPlayer.id);
    if (remaining.length === 0) {
      if (lastTurnTriggerPlayerId) {
        setPreviousRoundWinnerId(lastTurnTriggerPlayerId);
      }
      setRoundEndedWithoutPoints(false);
      setStage('scoreboard');
      return;
    }

    setLastTurnRemainingPlayerIds(remaining);
    if (returnToHubAfter || roundHubActive) {
      setStage('round_hub');
      return;
    }

    const nextIndex = (playerIndex + 1) % players.length;
    setActivePlayerIndex(nextIndex);
    setTurnCounter((t) => t + 1);
    setStage('privacy_interstitial');
  };

  // Turn progression
  const handleTurnEnd = (guessedCorrectly: boolean) => {
    const currentPlayer = players[activePlayerIndex];

    if (guessedCorrectly) {
      handlePlayerGuessedRight(activePlayerIndex, isReminderPeek || roundHubActive);
      return;
    }

    // If peeking at a character from the Live Table hub, return straight to the hub
    if (isReminderPeek) {
      setIsReminderPeek(false);
      setStage('round_hub');
      return;
    }

    // Handle ongoing Last Turn round (turn-by-turn during Pass 1)
    if (isLastTurnRound) {
      const remaining = lastTurnRemainingPlayerIds.filter(
        (id) => id !== currentPlayer.id
      );

      if (remaining.length === 0) {
        if (lastTurnTriggerPlayerId) {
          setPreviousRoundWinnerId(lastTurnTriggerPlayerId);
        }
        setRoundEndedWithoutPoints(false);
        setStage('scoreboard');
        return;
      }

      setLastTurnRemainingPlayerIds(remaining);
      const nextIndex = (activePlayerIndex + 1) % players.length;
      setActivePlayerIndex(nextIndex);
      setTurnCounter((t) => t + 1);
      setStage('privacy_interstitial');
      return;
    }

    // Initial reveal pass: once everyone has had their character shown once, land on the Live Table hub!
    const remainingInitial = initialPassRemainingIds.filter((id) => id !== currentPlayer.id);
    if (remainingInitial.length === 0) {
      setInitialPassRemainingIds([]);
      setRoundHubActive(true);
      setStage('round_hub');
      return;
    }

    setInitialPassRemainingIds(remainingInitial);
    const nextIndex = (activePlayerIndex + 1) % players.length;
    setActivePlayerIndex(nextIndex);
    setTurnCounter((t) => t + 1);
    setStage('privacy_interstitial');
  };

  // Live Table Hub: mark a remaining player's final turn as missed
  const handleHubMarkFinalTurnMissed = (playerIndex: number) => {
    const targetPlayer = players[playerIndex];
    if (!targetPlayer) return;

    const remaining = lastTurnRemainingPlayerIds.filter((id) => id !== targetPlayer.id);
    if (remaining.length === 0) {
      if (lastTurnTriggerPlayerId) {
        setPreviousRoundWinnerId(lastTurnTriggerPlayerId);
      }
      setRoundEndedWithoutPoints(false);
      setStage('scoreboard');
      return;
    }

    setLastTurnRemainingPlayerIds(remaining);
  };

  // Live Table Hub: wrap up Final Turn immediately and proceed to Scoreboard
  const handleFinishFinalTurn = () => {
    if (lastTurnTriggerPlayerId) {
      setPreviousRoundWinnerId(lastTurnTriggerPlayerId);
    }
    setLastTurnRemainingPlayerIds([]);
    setRoundEndedWithoutPoints(false);
    setStage('scoreboard');
  };

  // Live Table Hub: open Privacy Interstitial to peek at a player's character as a reminder
  const handlePeekPlayerFromHub = (playerIndex: number) => {
    setActivePlayerIndex(playerIndex);
    setIsReminderPeek(true);
    setStage('privacy_interstitial');
  };

  // Skip a player's turn if they stepped away
  const handleSkipPlayer = () => {
    const currentPlayer = players[activePlayerIndex];

    if (isLastTurnRound && currentPlayer) {
      const remaining = lastTurnRemainingPlayerIds.filter((id) => id !== currentPlayer.id);
      if (remaining.length === 0) {
        if (lastTurnTriggerPlayerId) {
          setPreviousRoundWinnerId(lastTurnTriggerPlayerId);
        }
        setRoundEndedWithoutPoints(false);
        setStage('scoreboard');
        return;
      }
      setLastTurnRemainingPlayerIds(remaining);
    } else if (currentPlayer) {
      const remainingInitial = initialPassRemainingIds.filter((id) => id !== currentPlayer.id);
      if (remainingInitial.length === 0) {
        setInitialPassRemainingIds([]);
        setRoundHubActive(true);
        setStage('round_hub');
        return;
      }
      setInitialPassRemainingIds(remainingInitial);
    }

    const nextIndex = (activePlayerIndex + 1) % players.length;
    setActivePlayerIndex(nextIndex);
    setStage('privacy_interstitial');
  };

  // Abandon the current round without awarding any points
  const handleEndRoundWithoutPoints = (
    destination: 'commonality_selection' | 'setup' | 'scoreboard'
  ) => {
    setPlayers((prev) =>
      prev.map((p) => ({
        ...p,
        score: p.hasGuessedCorrectly ? Math.max(0, p.score - 1) : p.score,
        hasGuessedCorrectly: false,
      }))
    );

    setInitialPassRemainingIds([]);
    setRoundHubActive(false);
    setIsReminderPeek(false);
    setIsLastTurnRound(false);
    setLastTurnTriggerPlayerId(null);
    setLastTurnRemainingPlayerIds([]);
    setLastTurnWinner(null);
    setShowEndRoundModal(false);
    setRoundEndedWithoutPoints(true);

    if (destination === 'commonality_selection') {
      setSelectedCommonality(null);
      fetchCandidateCommonalities();
      setStage('commonality_selection');
    } else if (destination === 'setup') {
      setSelectedCommonality(null);
      fetchCandidateCommonalities();
      setStage('setup');
    } else {
      setStage('scoreboard');
    }
  };

  // Reroll single character without EVER repeating any character that was already seen, assigned, or skipped in this round
  const handleRerollCharacter = async () => {
    if (!activeTheme) return;

    const currentPlayer = players[activePlayerIndex];
    const currentSlug = currentPlayer.assignedCharacter?.wikiSlug?.toLowerCase();
    const currentName = currentPlayer.assignedCharacter?.name?.toLowerCase();

    const updatedSeen = new Set(seenCharactersInRound);
    if (currentSlug) updatedSeen.add(currentSlug);
    if (currentName) updatedSeen.add(currentName);

    // Characters from activeTheme that have NEVER been assigned or rejected this round
    const available = activeTheme.characters.filter((c) => {
      const slugLower = (c.wikiSlug || '').toLowerCase();
      const nameLower = (c.name || '').toLowerCase();
      return !updatedSeen.has(slugLower) && !updatedSeen.has(nameLower);
    });

    if (available.length > 0) {
      const pick = available[0];
      if (pick.wikiSlug) updatedSeen.add(pick.wikiSlug.toLowerCase());
      if (pick.name) updatedSeen.add(pick.name.toLowerCase());
      setSeenCharactersInRound(updatedSeen);

      setPlayers((prev) =>
        prev.map((p, idx) =>
          idx === activePlayerIndex ? { ...p, assignedCharacter: pick } : p
        )
      );
      return;
    }

    // If local pool is exhausted, fetch a guaranteed fresh unique character from the server API
    setIsRerollingCharacter(true);
    try {
      const res = await fetch('/api/reroll-character', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trait: activeTheme.name,
          commonalityId: activeTheme.commonalityId,
          excludeSlugs: Array.from(updatedSeen),
          excludeNames: Array.from(updatedSeen),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data && data.character) {
          const freshChar = data.character;
          if (freshChar.wikiSlug) updatedSeen.add(freshChar.wikiSlug.toLowerCase());
          if (freshChar.name) updatedSeen.add(freshChar.name.toLowerCase());
          setSeenCharactersInRound(updatedSeen);

          setActiveTheme((prev) => prev ? {
            ...prev,
            characters: [...prev.characters, freshChar],
          } : prev);

          setPlayers((prev) =>
            prev.map((p, idx) =>
              idx === activePlayerIndex ? { ...p, assignedCharacter: freshChar } : p
            )
          );
        }
      }
    } catch (err) {
      console.warn('Failed to fetch remote reroll character:', err);
    } finally {
      setIsRerollingCharacter(false);
    }
  };

  const activePlayer = players[activePlayerIndex] || players[0];
  const hasPointsThisRound = players.some((p) => p.hasGuessedCorrectly);

  return (
    <div className={`min-h-[100dvh] text-[#f4f1ea] flex flex-col justify-between selection:bg-[#7d221c]/40 selection:text-[#f4f1ea] relative font-sans transition-colors duration-500 ${
      ((stage === 'active_turn' || stage === 'round_hub') && isLastTurnRound) || stage === 'last_turn_interstitial' 
        ? 'bg-medieval-lastturn' 
        : 'bg-medieval-diamonds'
    }`}>
      {/* Active Screen */}
      <main className="flex-1 flex flex-col w-full">
        {stage === 'landing' && (
          <LandingScreen
            onStartSetup={() => setStage('setup')}
            onOpenRules={() => setShowRules(true)}
          />
        )}

        {stage === 'setup' && (
          <SetupScreen
            players={players}
            onUpdatePlayers={setPlayers}
            onClearScores={() => {
              setPlayers((prev) => prev.map((p) => ({ ...p, score: 0 })));
              setRoundNumber(1);
              setPreviousRoundWinnerId(null);
            }}
            onProceedToCommonalities={(finalPlayers) => {
              setPlayers(finalPlayers);
              setStage('commonality_selection');
              if (finalPlayers.length >= 2 && selectedCommonality) {
                void fetchDeckForCommonality(selectedCommonality, finalPlayers.length);
              }
            }}
            onBackToLanding={() => setStage('landing')}
            onOpenRules={() => setShowRules(true)}
          />
        )}

        {stage === 'commonality_selection' && (
          <CommonalitySelectionScreen
            players={players}
            candidateCommonalities={candidateCommonalities}
            selectedCommonality={selectedCommonality}
            onSelectCommonality={(c) => {
              setSelectedCommonality(c);
              if (c && players.length >= 2) {
                void fetchDeckForCommonality(c, players.length);
              }
            }}
            onRefreshCandidates={() =>
              fetchCandidateCommonalities(candidateCommonalities.map((c) => c.id))
            }
            onConfirmAndStart={(chosen) => {
              handleStartRandomRound(players, chosen);
            }}
            onBackToSetup={() => setStage('setup')}
            onGoHome={() => setStage('landing')}
            onOpenRules={() => setShowRules(true)}
            isLoading={isLoadingRound}
          />
        )}

        {stage === 'theme_reveal' && activeTheme && (
          <ThemeRevealScreen
            theme={activeTheme}
            onContinue={() => setStage('privacy_interstitial')}
            onShuffleTheme={() =>
              handleStartRandomRound(
                undefined,
                null,
                'Shuffling Commonality',
                'Consulting the medieval archives for a brand new theme...'
              )
            }
            onGoHome={() => setStage('landing')}
            onOpenRules={() => setShowRules(true)}
          />
        )}

        {stage === 'privacy_interstitial' && activeTheme && (
          <PrivacyInterstitialScreen
            activePlayer={activePlayer}
            players={players}
            theme={activeTheme}
            turnNumber={turnCounter}
            totalPlayers={players.length}
            isLastTurnRound={isLastTurnRound}
            isReminderPeek={isReminderPeek}
            onUnlock={() => setStage('active_turn')}
            onSkipPlayer={handleSkipPlayer}
            onBackToHub={() => {
              setIsReminderPeek(false);
              setStage('round_hub');
            }}
            onRequestEndRound={() => setShowEndRoundModal(true)}
            onOpenRules={() => setShowRules(true)}
            onGoHome={() => setStage('landing')}
          />
        )}

        {stage === 'active_turn' && activeTheme && (
          <ActiveTurnScreen
            player={activePlayer}
            theme={activeTheme}
            roundNumber={roundNumber}
            isLastTurnRound={isLastTurnRound}
            isReminderPeek={isReminderPeek}
            isRerolling={isRerollingCharacter}
            onMissedGuess={() => handleTurnEnd(false)}
            onCorrectGuess={() => handleTurnEnd(true)}
            onBackToHub={() => {
              setIsReminderPeek(false);
              setStage('round_hub');
            }}
            onRerollCharacter={handleRerollCharacter}
            onRequestEndRound={() => setShowEndRoundModal(true)}
            onGoHome={() => setStage('landing')}
            onOpenRules={() => setShowRules(true)}
          />
        )}

        {stage === 'round_hub' && activeTheme && (
          <RoundHubScreen
            players={players}
            roundStartIndex={roundStartIndex}
            theme={activeTheme}
            isLastTurnRound={isLastTurnRound}
            firstSolverId={lastTurnTriggerPlayerId}
            lastTurnRemainingPlayerIds={lastTurnRemainingPlayerIds}
            onPeekPlayer={handlePeekPlayerFromHub}
            onMarkGuessedRight={(idx) => handlePlayerGuessedRight(idx, true)}
            onMarkFinalTurnMissed={handleHubMarkFinalTurnMissed}
            onFinishFinalTurn={handleFinishFinalTurn}
            onRequestEndRound={() => setShowEndRoundModal(true)}
            onGoHome={() => setStage('landing')}
            onOpenRules={() => setShowRules(true)}
          />
        )}

        {stage === 'last_turn_interstitial' && activeTheme && lastTurnWinner && (
          <LastTurnInterstitial
            winnerPlayer={lastTurnWinner}
            theme={activeTheme}
            remainingCount={lastTurnRemainingPlayerIds.length}
            nextPlayerName={activePlayer.name}
            returnToHub={roundHubActive}
            onContinue={() => setStage(roundHubActive ? 'round_hub' : 'privacy_interstitial')}
            onRequestEndRound={() => setShowEndRoundModal(true)}
            onGoHome={() => setStage('landing')}
            onOpenRules={() => setShowRules(true)}
          />
        )}

        {stage === 'scoreboard' && activeTheme && (
          <ScoreboardScreen
            players={players}
            theme={activeTheme}
            roundNumber={roundNumber}
            firstSolverId={lastTurnTriggerPlayerId}
            roundEndedWithoutPoints={roundEndedWithoutPoints}
            onPlayAgain={() => {
              setRoundNumber((r) => r + 1);
              if (!nextCandidatesPreparedRef.current) {
                setSelectedCommonality(null);
                fetchCandidateCommonalities();
              } else {
                nextCandidatesPreparedRef.current = false;
              }
              setStage('commonality_selection');
            }}
            onEditPlayers={() => {
              if (!nextCandidatesPreparedRef.current) {
                setSelectedCommonality(null);
                fetchCandidateCommonalities();
              } else {
                nextCandidatesPreparedRef.current = false;
              }
              setStage('setup');
            }}
            onClearScores={() => {
              setPlayers((prev) => prev.map((p) => ({ ...p, score: 0 })));
              setRoundNumber(1);
              setPreviousRoundWinnerId(null);
            }}
            onGoHome={() => setStage('landing')}
            onOpenRules={() => setShowRules(true)}
          />
        )}
      </main>

      {/* How to Play Rules Overlay */}
      <RulesOverlay
        isOpen={showRules}
        onClose={() => setShowRules(false)}
      />

      {/* End Round Without Points Modal */}
      <EndRoundModal
        isOpen={showEndRoundModal}
        hasPointsThisRound={hasPointsThisRound}
        onClose={() => setShowEndRoundModal(false)}
        onChooseNewCommonality={() => handleEndRoundWithoutPoints('commonality_selection')}
        onEditPlayers={() => handleEndRoundWithoutPoints('setup')}
        onViewScores={() => handleEndRoundWithoutPoints('scoreboard')}
      />

      {/* Dynamic Latency Tips & Sample Questions Overlay */}
      {isLoadingRound && (
        <LatencyTipsOverlay
          title={loadingContext.title}
          subtitle={loadingContext.subtitle}
        />
      )}
    </div>
  );
}
