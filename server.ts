import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";
import { VERIFIED_CATEGORIES, VerifiedCategory, VerifiedCharacter } from "./src/data/verifiedCharacterSets";
import {
  ALL_MEDIA_TYPES,
  MEDIA_TYPE_LABELS,
  classifyCharacterMedia,
  isCharacterAllowedForMedia,
  normalizeMediaTypes,
} from "./src/data/mediaTypes";
import type { MediaType } from "./src/types";
import commonalitiesJson from "./public/assets/aistudio/Commonalities_6c05b138.json";
import topCharactersJson from "./public/assets/aistudio/TopCharacters_b19eb45c.json";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Lazy-initialized Gemini AI client
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Load Commonalities and Known Characters from JSON assets
interface CommTrait {
  id: number;
  trait: string;
  breadth?: "broad" | "medium";
  requiredMedia?: MediaType[];
}

interface KnownCharacter {
  id: number;
  name: string;
  origin: string;
}

let commonalitiesList: CommTrait[] = Array.isArray(commonalitiesJson) ? (commonalitiesJson as CommTrait[]) : [];
let topCharactersList: KnownCharacter[] = Array.isArray(topCharactersJson) ? (topCharactersJson as KnownCharacter[]) : [];

if (commonalitiesList.length === 0) {
  try {
    const commPath = path.resolve(process.cwd(), "public/assets/aistudio/Commonalities_6c05b138.json");
    if (fs.existsSync(commPath)) {
      commonalitiesList = JSON.parse(fs.readFileSync(commPath, "utf-8"));
    }
  } catch (err) {
    console.error("Failed to load Commonalities JSON:", err);
  }
}

if (topCharactersList.length === 0) {
  try {
    const topCharsPath = path.resolve(process.cwd(), "public/assets/aistudio/TopCharacters_b19eb45c.json");
    if (fs.existsSync(topCharsPath)) {
      topCharactersList = JSON.parse(fs.readFileSync(topCharsPath, "utf-8"));
    }
  } catch (err) {
    console.error("Failed to load TopCharacters JSON:", err);
  }
}

// Fallback in case file read fails
if (commonalitiesList.length === 0) {
  commonalitiesList = [
    { id: 201, trait: "Both characters are from movies that grossed over a billion dollars.", breadth: "broad" },
    { id: 202, trait: "Both characters are smart.", breadth: "broad" },
    { id: 203, trait: "Both characters don't wear trousers.", breadth: "broad" },
    { id: 204, trait: "Both characters are royalty (kings, queens, princes, or princesses).", breadth: "broad" },
    { id: 205, trait: "Both characters are animals or animal-like creatures.", breadth: "broad" },
    { id: 208, trait: "Both characters are villains or bad guys.", breadth: "broad" },
    { id: 72, trait: "Both characters wear prominent glasses, spectacles, or goggles.", breadth: "broad" },
    { id: 73, trait: "Both characters wear an iconic hat that rarely comes off.", breadth: "broad" },
    { id: 71, trait: "Both characters are completely bald or lack head hair.", breadth: "broad" },
  ];
}

// Format the trait string into a round theme title
function formatThemeName(trait: string): string {
  let name = trait.trim();
  if (/^Both characters\b/i.test(name)) {
    name = name.replace(/^Both characters\b/i, "All characters");
  } else if (!/^All characters\b/i.test(name)) {
    name = `All characters ${name.charAt(0).toLowerCase() + name.slice(1)}`;
  }
  return name.replace(/\.$/, '');
}

// Unbiased Fisher-Yates shuffle
function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Find verified category by exact commonalityId, exact trait/name, or strict phrase keywords
function findVerifiedCategoryForTrait(trait: string, commonalityId?: number) {
  if (typeof commonalityId === "number" && !Number.isNaN(commonalityId)) {
    const byId = VERIFIED_CATEGORIES.find((cat) => cat.commonalityIds?.includes(commonalityId));
    if (byId) return byId;
  }

  const lower = trait.trim().toLowerCase();
  if (!lower) return null;

  for (const cat of VERIFIED_CATEGORIES) {
    if (
      cat.trait.toLowerCase() === lower ||
      cat.name.toLowerCase() === lower ||
      formatThemeName(cat.trait).toLowerCase() === lower
    ) {
      return cat;
    }
  }

  for (const cat of VERIFIED_CATEGORIES) {
    if (
      cat.keywords.some((k) => {
        const escaped = k.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp(`\\b${escaped}\\b`, "i").test(lower);
      })
    ) {
      return cat;
    }
  }
  return null;
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Gemini timeout after ${timeoutMs}ms`)), timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

// Resilient, low-latency Gemini generator (runs concurrently without global queue blocking)
async function callGeminiSafe(
  ai: GoogleGenAI,
  prompt: string,
  config: Record<string, any> = { responseMimeType: "application/json" }
): Promise<string | null> {
  const modelConfigs: Array<{ model: string; thinkingLevel: ThinkingLevel }> = [
    { model: "gemini-3.5-flash-lite", thinkingLevel: ThinkingLevel.MINIMAL },
    { model: "gemini-3.8-flash", thinkingLevel: ThinkingLevel.LOW },
    { model: "gemini-3.1-flash-lite", thinkingLevel: ThinkingLevel.MINIMAL },
  ];

  for (const { model, thinkingLevel } of modelConfigs) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              ...config,
              thinkingConfig: { thinkingLevel },
            },
          }),
          6500
        );
        const text = response.text?.trim();
        if (text) return text;
      } catch (err: any) {
        const msg = String(err?.message || "");
        const isTemporary =
          err?.status === 503 ||
          err?.status === 429 ||
          msg.includes("503") ||
          msg.includes("high demand") ||
          msg.includes("RESOURCE_EXHAUSTED");

        if (isTemporary && attempt === 0) {
          await new Promise((r) => setTimeout(r, 350 + Math.random() * 250));
          continue;
        }
        // Move to next fallback model immediately
        break;
      }
    }
  }
  return null;
}

// In-memory cache & in-flight deduplication for 0ms repeat latency and zero duplicate Gemini calls
const themeCache = new Map<string, any>();
const inFlightThemeGenerations = new Map<string, Promise<any>>();

function buildMediaCacheKey(mediaTypes: MediaType[]): string {
  return [...mediaTypes].sort().join(",");
}

function getFilteredCharactersForCategory(
  cat: VerifiedCategory | null | undefined,
  enabledMediaTypes: MediaType[]
): VerifiedCharacter[] {
  if (!cat) return [];
  return cat.characters.filter((c) => isCharacterAllowedForMedia(c, enabledMediaTypes));
}

function isCommonalityAllowedForMedia(
  comm: CommTrait,
  verifiedCat: VerifiedCategory | null,
  enabledMediaTypes: MediaType[]
): boolean {
  const reqMedia = comm.requiredMedia || verifiedCat?.requiredMedia;
  if (reqMedia && reqMedia.length > 0) {
    const hasRequired = reqMedia.some((m) => enabledMediaTypes.includes(m));
    if (!hasRequired) return false;
  }
  return true;
}

function isCommonalityBroad(comm: CommTrait, verifiedCat: VerifiedCategory | null): boolean {
  if (comm.breadth) return comm.breadth === "broad";
  if (verifiedCat?.breadth) return verifiedCat.breadth === "broad";
  return false;
}

function buildMediaPromptConstraint(enabledMediaTypes: MediaType[]): string {
  if (enabledMediaTypes.length >= ALL_MEDIA_TYPES.length) {
    return "Draw from a wide variety of mainstream pop culture (movies, TV, animation, anime, video games, comics, books, history).";
  }
  const allowedLabels = enabledMediaTypes.map((m) => MEDIA_TYPE_LABELS[m]).join(", ");
  const excludedLabels = ALL_MEDIA_TYPES.filter((m) => !enabledMediaTypes.includes(m))
    .map((m) => MEDIA_TYPE_LABELS[m])
    .join(", ");
  return `ONLY include characters from these allowed media types: ${allowedLabels}. STRICTLY EXCLUDE any characters from: ${excludedLabels}.`;
}

// Core generator for round theme based on random commonality + verified ground-truth + AI
async function generateRoundTheme(
  playerCount: number = 4,
  excludeIds: number[] = [],
  specificCommonalityId?: number,
  specificTrait?: string,
  rawMediaTypes?: unknown
): Promise<any> {
  const enabledMediaTypes = normalizeMediaTypes(rawMediaTypes);
  const mediaKey = buildMediaCacheKey(enabledMediaTypes);
  const safePlayerCount = Math.max(2, Math.min(30, Number(playerCount) || 4));
  const minVerifiedPool = Math.max(safePlayerCount + 2, 6);

  let selectedCommonality: CommTrait;

  if (specificCommonalityId) {
    const found = commonalitiesList.find((c) => c.id === specificCommonalityId);
    selectedCommonality = found || {
      id: specificCommonalityId,
      trait: specificTrait || "Both characters wear iconic accessories.",
    };
  } else if (specificTrait) {
    const found = commonalitiesList.find((c) => c.trait.toLowerCase() === specificTrait.toLowerCase());
    selectedCommonality = found || { id: Date.now() % 10000, trait: specificTrait };
  } else {
    // Pick a fresh commonality from the eligible catalog honoring playerCount & mediaTypes
    const aiAvailable = Boolean(getAI());
    const requireBroad = safePlayerCount >= 5;
    const eligible = commonalitiesList.filter((c) => {
      const cat = findVerifiedCategoryForTrait(c.trait, c.id);
      if (!isCommonalityAllowedForMedia(c, cat, enabledMediaTypes)) return false;
      if (requireBroad && !isCommonalityBroad(c, cat)) return false;
      if (!aiAvailable) {
        if (!cat) return false;
        return getFilteredCharactersForCategory(cat, enabledMediaTypes).length >= safePlayerCount;
      }
      return true;
    });
    const candidatePool = eligible.filter((c) => !excludeIds.includes(c.id));
    const pool = candidatePool.length > 0 ? candidatePool : eligible.length > 0 ? eligible : commonalitiesList;
    selectedCommonality = pool[Math.floor(Math.random() * pool.length)];
  }

  // Check in-memory cache first for instant 0ms retrieval with 0 token consumption!
  const cacheKey = `comm-${selectedCommonality.id || selectedCommonality.trait}::${mediaKey}`;
  if (themeCache.has(cacheKey)) {
    const cached = themeCache.get(cacheKey);
    if (cached.characters.length >= Math.max(safePlayerCount, 4)) {
      const shuffledChars = shuffleArray(cached.characters);
      return {
        ...cached,
        id: `commonality-${selectedCommonality.id}-${Date.now()}`,
        characters: shuffledChars,
      };
    }
  }

  // Check if trait matches a verified ground truth category
  const verifiedCat = findVerifiedCategoryForTrait(selectedCommonality.trait, selectedCommonality.id);
  const filteredVerifiedChars = getFilteredCharactersForCategory(verifiedCat, enabledMediaTypes);
  const themeName = formatThemeName(selectedCommonality.trait);

  // If verified ground-truth exists with enough media-filtered characters, return immediately in 0ms
  if (verifiedCat && filteredVerifiedChars.length >= minVerifiedPool) {
    const verifiedChars = shuffleArray(filteredVerifiedChars).map((c) => ({
      name: c.name,
      origin: c.origin,
      wikiSlug: c.wikiSlug,
      hint: c.hint,
      mediaType: classifyCharacterMedia(c.name, c.origin, c.mediaType),
      imageUrl: `https://en.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(c.wikiSlug)}?width=400`,
    }));

    const resultTheme = {
      id: `commonality-${selectedCommonality.id}-${Date.now()}`,
      commonalityId: selectedCommonality.id,
      name: themeName,
      characters: verifiedChars,
    };

    themeCache.set(cacheKey, resultTheme);
    return resultTheme;
  }

  // Deduplicate concurrent requests for the exact same commonality + media filter
  const existingGeneration = inFlightThemeGenerations.get(cacheKey);
  if (existingGeneration) {
    const shared = await existingGeneration;
    return {
      ...shared,
      id: `commonality-${selectedCommonality.id}-${Date.now()}`,
      characters: shuffleArray(shared.characters),
    };
  }

  const generationPromise = (async () => {
    const ai = getAI();
    if (ai) {
      const targetCount = Math.min(Math.max(safePlayerCount + 4, 10), 22);
      const verifiedExamples =
        filteredVerifiedChars.length > 0
          ? `Examples: ${filteredVerifiedChars
              .slice(0, 4)
              .map((c) => c.name)
              .join(", ")}.\n`
          : "";
      const mediaConstraint = buildMediaPromptConstraint(enabledMediaTypes);

      const prompt = `Party game "Jest Guessing" for ${safePlayerCount} players. Trait: "${selectedCommonality.trait}".
${verifiedExamples}${mediaConstraint}
List ${targetCount} famous, widely recognizable characters who STRICTLY and canonically have this exact trait. Never include obscure characters or characters from excluded media types.
Return ONLY JSON: {"characters":[{"name":"Character Name","origin":"Franchise or World"}]}`;

      const text = await callGeminiSafe(ai, prompt);
      if (text) {
        try {
          const cleaned = text.replace(/^\`\`\`json\s*/i, "").replace(/\`\`\`$/i, "").trim();
          const parsed = JSON.parse(cleaned);
          if (parsed.characters && Array.isArray(parsed.characters) && parsed.characters.length >= 2) {
            const seenNames = new Set<string>();
            const mergedChars: any[] = [];

            for (const c of filteredVerifiedChars) {
              seenNames.add(c.name.toLowerCase());
              mergedChars.push({
                name: c.name,
                origin: c.origin,
                wikiSlug: c.wikiSlug,
                hint: c.hint,
                mediaType: classifyCharacterMedia(c.name, c.origin, c.mediaType),
                imageUrl: `https://en.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(c.wikiSlug)}?width=400`,
              });
            }

            for (const c of parsed.characters) {
              const name = String(c.name || "").trim();
              const origin = String(c.origin || "Pop Culture").trim();
              const lower = name.toLowerCase();
              if (!lower || seenNames.has(lower)) continue;
              if (!isCharacterAllowedForMedia({ name, origin }, enabledMediaTypes)) continue;

              seenNames.add(lower);
              const slug = c.wikiSlug || name.replace(/\s+/g, "_");
              mergedChars.push({
                name,
                origin,
                wikiSlug: slug,
                hint: c.hint || `Matches ${themeName}`,
                mediaType: classifyCharacterMedia(name, origin),
                imageUrl: `https://en.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(slug)}?width=400`,
              });
            }

            if (mergedChars.length >= Math.min(safePlayerCount, 4)) {
              const resultTheme = {
                id: `commonality-${selectedCommonality.id}-${Date.now()}`,
                commonalityId: selectedCommonality.id,
                name: themeName,
                characters: shuffleArray(mergedChars),
              };

              themeCache.set(cacheKey, resultTheme);
              return resultTheme;
            }
          }
        } catch {
          // Fall through to fallback
        }
      }
    }

    // Graceful fallback: prefer matching verified category filtered by media, else broadest category that fits media filter
    const exactHasEnough = filteredVerifiedChars.length >= Math.min(safePlayerCount, 2);
    let fallbackCat: VerifiedCategory = verifiedCat || VERIFIED_CATEGORIES[0];
    let fallbackFiltered = filteredVerifiedChars;

    if (!exactHasEnough) {
      const compatibleCats = VERIFIED_CATEGORIES.map((cat) => ({
        cat,
        chars: getFilteredCharactersForCategory(cat, enabledMediaTypes),
      }))
        .filter((entry) => entry.chars.length >= safePlayerCount)
        .sort((a, b) => b.chars.length - a.chars.length);

      if (compatibleCats.length > 0) {
        const pickPool = compatibleCats.slice(0, Math.min(12, compatibleCats.length));
        const chosen = pickPool[Math.floor(Math.random() * pickPool.length)];
        fallbackCat = chosen.cat;
        fallbackFiltered = chosen.chars;
      } else {
        const bestAny = VERIFIED_CATEGORIES.map((cat) => ({
          cat,
          chars: getFilteredCharactersForCategory(cat, enabledMediaTypes),
        })).sort((a, b) => b.chars.length - a.chars.length)[0];
        if (bestAny && bestAny.chars.length > 0) {
          fallbackCat = bestAny.cat;
          fallbackFiltered = bestAny.chars;
        } else {
          fallbackCat = VERIFIED_CATEGORIES[0];
          fallbackFiltered = fallbackCat.characters;
        }
      }
    }

    const fallbackChars = shuffleArray(fallbackFiltered).map((c) => ({
      name: c.name,
      origin: c.origin,
      wikiSlug: c.wikiSlug,
      hint: c.hint,
      mediaType: classifyCharacterMedia(c.name, c.origin, c.mediaType),
      imageUrl: `https://en.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(c.wikiSlug)}?width=400`,
    }));

    const fallbackCommonalityId = exactHasEnough
      ? selectedCommonality.id
      : fallbackCat.commonalityIds?.[0] ?? selectedCommonality.id;

    const fallbackResult = {
      id: `commonality-${fallbackCommonalityId}-${Date.now()}`,
      commonalityId: fallbackCommonalityId,
      name: exactHasEnough ? themeName : fallbackCat.name,
      characters: fallbackChars,
    };

    if (exactHasEnough) {
      themeCache.set(cacheKey, fallbackResult);
    }
    return fallbackResult;
  })();

  inFlightThemeGenerations.set(cacheKey, generationPromise);
  try {
    return await generationPromise;
  } finally {
    inFlightThemeGenerations.delete(cacheKey);
  }
}

// API: Generate round theme from random commonality + verified ground-truth + AI
app.post("/api/round-theme", async (req, res) => {
  try {
    const {
      players = [],
      excludeCommonalityIds = [],
      specificCommonalityId,
      specificTrait,
      mediaTypes,
    } = req.body || {};
    const count = Array.isArray(players) && players.length > 0 ? players.length : 4;
    const theme = await generateRoundTheme(
      count,
      excludeCommonalityIds,
      specificCommonalityId,
      specificTrait,
      mediaTypes
    );
    res.json(theme);
  } catch (err) {
    console.error("Error in /api/round-theme:", err);
    res.status(500).json({ error: "Failed to generate round theme" });
  }
});

function parseIdList(raw: unknown): number[] {
  if (!raw) return [];
  return String(raw)
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n) && n > 0);
}

// API: Get 3 fresh candidate commonalities optimized for playerCount and mediaTypes (0 tokens, 0ms)
app.get("/api/candidate-commonalities", (req, res) => {
  try {
    const excludeIds = parseIdList(req.query.exclude);
    const recentIds = parseIdList(req.query.recent);
    const rawCount = Number(req.query.playerCount);
    const playerCount = Number.isFinite(rawCount) && rawCount >= 2 ? Math.min(30, Math.round(rawCount)) : 4;
    const enabledMediaTypes = normalizeMediaTypes(req.query.mediaTypes);

    const excludeSet = new Set(excludeIds);
    const recentSet = new Set(recentIds);
    const recentOrder = new Map<number, number>();
    recentIds.forEach((id, idx) => recentOrder.set(id, idx));

    const aiAvailable = Boolean(getAI());
    const minPreferredChars = Math.max(playerCount + 2, 6);
    const minHardChars = Math.max(playerCount, 4);
    const requireBroadOnly = playerCount >= 5;

    // Build eligible catalog filtered by mediaTypes AND optimized for playerCount:
    // - Always exclude traits whose requiredMedia has zero overlap with enabledMediaTypes.
    // - For 5+ players, strictly require broad categories that fit many recognizable characters.
    // - When running without Gemini AI, require enough media-filtered verified characters for all players (+ buffer).
    const buildEligible = (strictBuffer: boolean, broadOnly: boolean): CommTrait[] => {
      const seenCatIds = new Set<string>();
      return commonalitiesList.filter((c) => {
        const cat = findVerifiedCategoryForTrait(c.trait, c.id);
        if (!isCommonalityAllowedForMedia(c, cat, enabledMediaTypes)) return false;
        if (broadOnly && !isCommonalityBroad(c, cat)) return false;

        if (!aiAvailable) {
          if (!cat || seenCatIds.has(cat.id)) return false;
          const matchingCount = getFilteredCharactersForCategory(cat, enabledMediaTypes).length;
          const needed = strictBuffer ? minPreferredChars : minHardChars;
          if (matchingCount < needed) return false;
          seenCatIds.add(cat.id);
          return true;
        }

        // With AI available, if a commonality IS backed by a verified category, avoid duplicate topics
        if (cat) {
          if (seenCatIds.has(cat.id)) return false;
          seenCatIds.add(cat.id);
        }
        return true;
      });
    };

    let eligibleCatalog = buildEligible(true, requireBroadOnly);
    if (eligibleCatalog.length < 3) {
      eligibleCatalog = buildEligible(false, requireBroadOnly);
    }
    if (eligibleCatalog.length < 3) {
      eligibleCatalog = buildEligible(false, false);
    }
    if (eligibleCatalog.length < 3) {
      // Last-resort fallback: pick verified categories with the largest filtered character count
      eligibleCatalog = VERIFIED_CATEGORIES.map((cat) => ({
        comm: {
          id: cat.commonalityIds?.[0] ?? 9000,
          trait: cat.trait,
          breadth: cat.breadth ?? "broad",
        } as CommTrait,
        count: getFilteredCharactersForCategory(cat, enabledMediaTypes).length,
      }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 12)
        .map((entry) => entry.comm);
    }

    // Separate broad vs medium so even for 2-4 players, at least 2 of 3 decrees are guaranteed broad!
    const broadCatalog = eligibleCatalog.filter((c) => {
      const cat = findVerifiedCategoryForTrait(c.trait, c.id);
      return isCommonalityBroad(c, cat);
    });

    const pickFromCatalog = (
      catalog: CommTrait[],
      limit: number,
      orderedCandidates: CommTrait[],
      pickedIds: Set<number>,
      pickedVerifiedCatIds: Set<string>
    ) => {
      const freshPool = shuffleArray(
        catalog.filter((c) => !excludeSet.has(c.id) && !recentSet.has(c.id))
      );
      const unplayedRecentPool = catalog
        .filter((c) => !excludeSet.has(c.id) && recentSet.has(c.id))
        .sort((a, b) => (recentOrder.get(a.id) ?? 0) - (recentOrder.get(b.id) ?? 0));
      const immediateRecentSet = new Set(recentIds.slice(-6));
      const wrapFreshPool = shuffleArray(
        catalog.filter((c) => !immediateRecentSet.has(c.id))
      );
      const wrapFallbackPool = shuffleArray(catalog);

      const tryAddFrom = (list: CommTrait[]) => {
        for (const item of list) {
          if (orderedCandidates.length >= limit) break;
          if (pickedIds.has(item.id)) continue;
          const cat = findVerifiedCategoryForTrait(item.trait, item.id);
          if (cat && pickedVerifiedCatIds.has(cat.id)) continue;
          pickedIds.add(item.id);
          if (cat) pickedVerifiedCatIds.add(cat.id);
          orderedCandidates.push(item);
        }
      };

      tryAddFrom(freshPool);
      tryAddFrom(unplayedRecentPool);
      tryAddFrom(wrapFreshPool);
      tryAddFrom(wrapFallbackPool);
    };

    const orderedCandidates: CommTrait[] = [];
    const pickedIds = new Set<number>();
    const pickedVerifiedCatIds = new Set<string>();

    // Guarantee broad decrees: all 3 for 5+ players, at least 2 of 3 for 2-4 players
    const broadSlots = requireBroadOnly ? 3 : 2;
    if (broadCatalog.length > 0) {
      pickFromCatalog(broadCatalog, broadSlots, orderedCandidates, pickedIds, pickedVerifiedCatIds);
    }
    pickFromCatalog(eligibleCatalog, 3, orderedCandidates, pickedIds, pickedVerifiedCatIds);

    const candidates = shuffleArray(orderedCandidates.slice(0, 3)).map((c) => {
      const cat = findVerifiedCategoryForTrait(c.trait, c.id);
      return {
        id: c.id,
        trait: c.trait,
        formattedName: formatThemeName(c.trait),
        breadth: isCommonalityBroad(c, cat) ? "broad" : "medium",
      };
    });

    res.json({
      candidates,
      catalogSize: eligibleCatalog.length,
    });
  } catch (err) {
    console.error("Error in /api/candidate-commonalities:", err);
    res.status(500).json({ error: "Failed to fetch candidate commonalities" });
  }
});

// API: Dedicated endpoint to get a single fresh, never-before-seen character matching a trait and media filter
app.post("/api/reroll-character", async (req, res) => {
  try {
    const {
      trait = "",
      commonalityId,
      excludeSlugs = [],
      excludeNames = [],
      mediaTypes,
    } = req.body || {};
    const enabledMediaTypes = normalizeMediaTypes(mediaTypes);
    const excludeSet = new Set<string>([
      ...excludeSlugs.map((s: string) => String(s).toLowerCase()),
      ...excludeNames.map((n: string) => String(n).toLowerCase()),
    ]);

    // Check verified categories first (filtered by mediaTypes)
    const cat = findVerifiedCategoryForTrait(
      trait,
      typeof commonalityId === "number" ? commonalityId : undefined
    );
    if (cat) {
      const candidates = getFilteredCharactersForCategory(cat, enabledMediaTypes).filter(
        (c) => !excludeSet.has(c.wikiSlug.toLowerCase()) && !excludeSet.has(c.name.toLowerCase())
      );
      if (candidates.length > 0) {
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        return res.json({
          character: {
            ...pick,
            mediaType: classifyCharacterMedia(pick.name, pick.origin, pick.mediaType),
            imageUrl: `https://en.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(pick.wikiSlug)}?width=400`,
          },
        });
      }
    }

    // Try Gemini AI for a guaranteed fresh character matching the media filter
    const ai = getAI();
    if (ai) {
      const mediaConstraint = buildMediaPromptConstraint(enabledMediaTypes);
      const prompt = `Party game "Jest Guessing". Trait: "${trait}".
${mediaConstraint}
Give ONE famous, recognizable character who STRICTLY has this trait and is NOT in: ${Array.from(excludeSet).slice(0, 50).join(", ")}.
Return ONLY JSON: {"name":"Character Name","origin":"Franchise or World"}`;

      const text = await callGeminiSafe(ai, prompt);
      if (text) {
        try {
          const cleaned = text.replace(/^\`\`\`json\s*/i, "").replace(/\`\`\`$/i, "").trim();
          const parsed = JSON.parse(cleaned);
          const name = String(parsed.name || "").trim();
          const origin = String(parsed.origin || "Pop Culture").trim();
          if (
            name &&
            !excludeSet.has(name.toLowerCase()) &&
            isCharacterAllowedForMedia({ name, origin }, enabledMediaTypes)
          ) {
            const slug = parsed.wikiSlug || name.replace(/\s+/g, "_");
            return res.json({
              character: {
                name,
                origin,
                wikiSlug: slug,
                hint: parsed.hint || `Matches ${trait}`,
                mediaType: classifyCharacterMedia(name, origin),
                imageUrl: `https://en.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(slug)}?width=400`,
              },
            });
          }
        } catch {
          // Fall through
        }
      }
    }

    // Graceful fallback from known characters filtered by enabledMediaTypes
    const fallbackCand = topCharactersList.find(
      (c) =>
        !excludeSet.has(c.name.toLowerCase()) &&
        isCharacterAllowedForMedia({ name: c.name, origin: c.origin }, enabledMediaTypes)
    );
    if (fallbackCand) {
      return res.json({
        character: {
          name: fallbackCand.name,
          origin: fallbackCand.origin,
          wikiSlug: fallbackCand.name.replace(/\s+/g, "_"),
          hint: `Famous figure from ${fallbackCand.origin}`,
          mediaType: classifyCharacterMedia(fallbackCand.name, fallbackCand.origin),
          imageUrl: `https://en.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(fallbackCand.name.replace(/\s+/g, "_"))}?width=400`,
        },
      });
    }

    res.status(404).json({ error: "No more unique characters found for this trait" });
  } catch (err) {
    console.error("Error in /api/reroll-character:", err);
    res.status(500).json({ error: "Failed to reroll character" });
  }
});

// API: Quick fresh theme (for shuffle or immediate fetch)
app.get("/api/fresh-themes", async (_req, res) => {
  try {
    const theme = await generateRoundTheme(4);
    res.json([theme]);
  } catch (err) {
    console.error("Error in /api/fresh-themes:", err);
    res.status(500).json({ error: "Failed to generate theme" });
  }
});

// API: Get all commonalities list (reference)
app.get("/api/commonalities", (_req, res) => {
  res.json(commonalitiesList);
});

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    commonalitiesCount: commonalitiesList.length,
    knownCharactersCount: topCharactersList.length,
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;

