import type { MediaType } from '../types';

export interface MediaTypeOption {
  id: MediaType;
  label: string;
  shortLabel: string;
  examples: string;
}

export const MEDIA_TYPE_OPTIONS: MediaTypeOption[] = [
  { id: 'movies', label: 'Movies', shortLabel: 'Movies', examples: 'Star Wars, Harry Potter, LOTR' },
  { id: 'tv', label: 'TV Shows', shortLabel: 'TV', examples: 'Breaking Bad, The Office, Friends' },
  { id: 'animation', label: 'Animation', shortLabel: 'Cartoons', examples: 'Disney, Pixar, Simpsons, Scooby-Doo' },
  { id: 'anime', label: 'Anime', shortLabel: 'Anime', examples: 'Dragon Ball, One Piece, Naruto, Pokemon' },
  { id: 'games', label: 'Video Games', shortLabel: 'Games', examples: 'Mario, Zelda, Sonic, Halo' },
  { id: 'comics', label: 'Superheroes', shortLabel: 'Superheroes', examples: 'Marvel, DC, Watchmen, TMNT' },
  { id: 'books', label: 'Books & Myths', shortLabel: 'Books', examples: 'Sherlock, Roald Dahl, Mythology' },
  { id: 'real_world', label: 'Real World', shortLabel: 'Real World', examples: 'History, Celebs, Brand Mascots' },
];

export const ALL_MEDIA_TYPES: MediaType[] = MEDIA_TYPE_OPTIONS.map((m) => m.id);

export const MEDIA_TYPE_LABELS: Record<MediaType, string> = MEDIA_TYPE_OPTIONS.reduce(
  (acc, item) => {
    acc[item.id] = item.label;
    return acc;
  },
  {} as Record<MediaType, string>
);

const ANIME_PATTERNS = [
  /\banime\b/i,
  /\bmanga\b/i,
  /\bdragon ball\b/i,
  /\bone piece\b/i,
  /\bnaruto\b/i,
  /\bpok[eé]mon\b/i,
  /\bfullmetal alchemist\b/i,
  /\bone[- ]punch man\b/i,
  /\bsailor moon\b/i,
  /\binuyasha\b/i,
  /\brumiko takahashi\b/i,
  /\bdeath note\b/i,
  /\battack on titan\b/i,
  /\bmy hero academia\b/i,
  /\bdemon slayer\b/i,
  /\bjujutsu kaisen\b/i,
  /\bbleach\b/i,
  /\bstudio ghibli\b/i,
  /\bspirited away\b/i,
  /\btotoro\b/i,
  /\bprincess mononoke\b/i,
  /\bhowl'?s moving castle\b/i,
  /\bneon genesis evangelion\b/i,
  /\bcowboy bebop\b/i,
  /\bjojo'?s bizarre\b/i,
  /\byu-gi-oh\b/i,
  /\bastro boy\b/i,
  /\bosamu tezuka\b/i,
  /\bhunter x hunter\b/i,
  /\bdr\.?\s*stone\b/i,
  /\bchainsaw man\b/i,
  /\bspy x family\b/i,
  /\btokyo ghoul\b/i,
  /\bfairy tail\b/i,
  /\bcode geass\b/i,
  /\bgundam\b/i,
  /\bakira\b/i,
  /\bhatsune miku\b/i,
  /\bvocaloid\b/i,
  /\bsword art online\b/i,
  /\bfrieren\b/i,
  /\bhellsing\b/i,
  /\bberserk\b/i,
  /\btrigun\b/i,
  /\bhello kitty\b/i,
  /\bsanrio\b/i,
];

const GAMES_PATTERNS = [
  /\bvideo game/i,
  /\bnintendo\b/i,
  /\bsuper mario\b/i,
  /\blegend of zelda\b/i,
  /\bsega\b/i,
  /\bsonic\b/i,
  /\bcapcom\b/i,
  /\bmega man\b/i,
  /\bhalo\b/i,
  /\bgod of war\b/i,
  /\bfinal fantasy\b/i,
  /\bmetal gear\b/i,
  /\bmortal kombat\b/i,
  /\bthe last of us\b/i,
  /\bthe witcher\b/i,
  /\bpac-?man\b/i,
  /\bluigi'?s mansion\b/i,
  /\bcastlevania\b/i,
  /\bspyro\b/i,
  /\bcrash bandicoot\b/i,
  /\btomb raider\b/i,
  /\boverwatch\b/i,
  /\bminecraft\b/i,
  /\bfortnite\b/i,
  /\bpokemon\b/i,
  /\bkirby\b/i,
  /\bdonkey kong\b/i,
  /\bmetroid\b/i,
  /\bstreet fighter\b/i,
  /\btekken\b/i,
  /\bmass effect\b/i,
  /\bportal\b/i,
  /\bhalf-life\b/i,
  /\bdoom\b/i,
  /\bundertale\b/i,
  /\banimal crossing\b/i,
  /\bgrand theft auto\b/i,
  /\bred dead\b/i,
  /\bresident evil\b/i,
  /\bsilent hill\b/i,
  /\bpersona\b/i,
  /\bkingdom hearts\b/i,
  /\bskyrim\b/i,
  /\belder scrolls\b/i,
  /\bfallout\b/i,
  /\bcyberpunk 2077\b/i,
  /\bbioshock\b/i,
  /\bassassin'?s creed\b/i,
  /\bdark souls\b/i,
  /\belden ring\b/i,
  /\bdevil may cry\b/i,
  /\bworld of warcraft\b/i,
  /\bleague of legends\b/i,
  /\bstar fox\b/i,
  /\bcuphead\b/i,
  /\bfive nights at freddy/i,
  /\bwhere in the world is carmen sandiego/i,
  /\bcarmen sandiego\b/i,
];

const COMICS_PATTERNS = [
  /\bmarvel\b/i,
  /\bdc comics\b/i,
  /\bdc\s*\/\s*vertigo\b/i,
  /\balan moore\s*\/\s*dc\b/i,
  /\bwatchmen\b/i,
  /\bdark horse comics\b/i,
  /\bimage comics\b/i,
  /\binvincible\b/i,
  /\bteenage mutant ninja turtles\b/i,
  /\bx-men\b/i,
  /\bavengers\b/i,
  /\bjustice league\b/i,
  /\bteen titans\b/i,
  /\bhellboy\b/i,
  /\bspawn\b/i,
  /\bharvey comics\b/i,
  /\barchie comics\b/i,
  /\bpeanuts\b/i,
  /\bcharles m\.? schulz\b/i,
  /\bgarfield\b/i,
  /\bcalvin and hobbes\b/i,
  /\be\.\s*c\.\s*segar\b/i,
  /\bpopeye\b/i,
  /\btintin\b/i,
  /\basterix\b/i,
  /\bthe smurfs\b/i,
  /\brichie rich\b/i,
  /\bscott pilgrim\b/i,
  /\bthe boys\b/i,
];

const ANIMATION_PATTERNS = [
  /\bdisney\b/i,
  /\bpixar\b/i,
  /\bdreamworks\b/i,
  /\bnickelodeon\b/i,
  /\bcartoon network\b/i,
  /\bscooby-doo\b/i,
  /\bhanna-barbera\b/i,
  /\bthe simpsons\b/i,
  /\bfuturama\b/i,
  /\bfamily guy\b/i,
  /\bamerican dad\b/i,
  /\bbob'?s burgers\b/i,
  /\bsouth park\b/i,
  /\brick and morty\b/i,
  /\bbojack horseman\b/i,
  /\barcher\b/i,
  /\bspongebob\b/i,
  /\bavatar:\s*the last airbender\b/i,
  /\badventure time\b/i,
  /\bgravity falls\b/i,
  /\bphineas and ferb\b/i,
  /\bkim possible\b/i,
  /\bpowerpuff girls\b/i,
  /\bdexter'?s laboratory\b/i,
  /\bjimmy neutron\b/i,
  /\binvader zim\b/i,
  /\brugrats\b/i,
  /\bhey arnold\b/i,
  /\bdaria\b/i,
  /\blooney tunes\b/i,
  /\bwarner bros\.?\s*animation\b/i,
  /\btom and jerry\b/i,
  /\bwalter lantz\b/i,
  /\bwoody woodpecker\b/i,
  /\bthe flintstones\b/i,
  /\bthe jetsons\b/i,
  /\binspector gadget\b/i,
  /\bmasters of the universe\b/i,
  /\btransformers\b/i,
  /\bgargoyles\b/i,
  /\bthe muppets\b/i,
  /\bsesame street\b/i,
  /\barthur\s*\/\s*pbs\b/i,
  /\balvin and the chipmunks\b/i,
  /\bbluey\b/i,
  /\bpeppa pig\b/i,
  /\bthe incredibles\b/i,
  /\bmonsters,?\s*inc/i,
  /\btoy story\b/i,
  /\bfinding nemo\b/i,
  /\bfinding dory\b/i,
  /\binside out\b/i,
  /\bwall-?e\b/i,
  /\bratatouille\b/i,
  /\bcars\b/i,
  /\bup\s*\(2009\)/i,
  /\bcoco\b/i,
  /\bencanto\b/i,
  /\bfrozen\b/i,
  /\bmoana\b/i,
  /\bthe lion king\b/i,
  /\baladdin\b/i,
  /\bthe little mermaid\b/i,
  /\bbeauty and the beast\b/i,
  /\bsleeping beauty\b/i,
  /\bcinderella\b/i,
  /\bsnow white\b/i,
  /\b101 dalmatians\b/i,
  /\bmulan\b/i,
  /\blilo & stitch\b/i,
  /\bthe princess and the frog\b/i,
  /\bthe emperor'?s new groove\b/i,
  /\bbig hero 6\b/i,
  /\bzootopia\b/i,
  /\bwreck-it ralph\b/i,
  /\btangled\b/i,
  /\bbrave\b/i,
  /\bshrek\b/i,
  /\bkung fu panda\b/i,
  /\bhow to train your dragon\b/i,
  /\bmegamind\b/i,
  /\bmadagascar\b/i,
  /\bdespicable me\b/i,
  /\bminions\b/i,
  /\bice age\b/i,
  /\bhotel transylvania\b/i,
  /\bthe iron giant\b/i,
  /\bthe nightmare before christmas\b/i,
  /\bwho framed roger rabbit\b/i,
  /\bpinocchio\b/i,
  /\bdumbo\b/i,
  /\bwallace & gromit\b/i,
  /\bthe pink panther\b/i,
  /\bthe land before time\b/i,
];

const REAL_WORLD_PATTERNS = [
  /\bhistory\b/i,
  /\bhistorical\b/i,
  /\bamerican history\b/i,
  /\bancient (egypt|rome|greece|macedonia)\b/i,
  /\bbritish monarchy\b/i,
  /\bfrench empire\b/i,
  /\bmongol empire\b/i,
  /\btudor england\b/i,
  /\bamerican old west\b/i,
  /\bamerican red cross\b/i,
  /\bnasa\b/i,
  /\bsoviet space\b/i,
  /\bscience\b/i,
  /\bphysics\b/i,
  /\bmusic\b/i,
  /\bthe beatles\b/i,
  /\bguns n'? roses\b/i,
  /\bqueen\s*\/\s*rock\b/i,
  /\bpop music\b/i,
  /\brock\b/i,
  /\bcelebrity\b/i,
  /\bculinary icon\b/i,
  /\bfood network\b/i,
  /\bgreat british bake/i,
  /\bprocter & gamble\b/i,
  /\bmascot\b/i,
  /\bbrand\b/i,
  /\bkfc\b/i,
  /\bmcdonald/i,
  /\bkellogg/i,
  /\bgeneral mills\b/i,
  /\bgeico\b/i,
  /\bmichelin\b/i,
  /\bpillsbury\b/i,
  /\bcheetos\b/i,
  /\bplanters\b/i,
  /\bquaker\b/i,
  /\bgreen giant\b/i,
  /\bkool-aid\b/i,
  /\bwwe\b/i,
  /\bpro wrestling\b/i,
  /\bsports\b/i,
  /\breal life\b/i,
  /\bauthor & travel\b/i,
  /\bamerican history \/ musical\b/i,
  /\bclassical music\b/i,
  /\bcountry music\b/i,
  /\bpop icon\b/i,
];

const BOOKS_PATTERNS = [
  /\barthur conan doyle\b/i,
  /\bagatha christie\b/i,
  /\bcarolyn keene\b/i,
  /\broald dahl\b/i,
  /\bdr\.?\s*seuss\b/i,
  /\bbram stoker\b/i,
  /\bmary shelley\b/i,
  /\bjohnston mcculley\b/i,
  /\bmichael bond\b/i,
  /\ba\.\s*a\.\s*milne\b/i,
  /\bj\.?\s*m\.?\s*barrie\b/i,
  /\bgaston leroux\b/i,
  /\bcarlo collodi\b/i,
  /\blewis carroll\b/i,
  /\balice in wonderland\b/i,
  /\brick riordan\b/i,
  /\bmargery williams\b/i,
  /\be\.\s*t\.\s*a\.\s*hoffmann\b/i,
  /\ba christmas carol\b/i,
  /\bcharles dickens\b/i,
  /\bcharlotte bront/i,
  /\bjane austen\b/i,
  /\bf\.\s*scott fitzgerald\b/i,
  /\bl\.\s*m\.\s*montgomery\b/i,
  /\bastrid lindgren\b/i,
  /\bmark twain\b/i,
  /\bstephen king\b/i,
  /\banne rice\b/i,
  /\binterview with the vampire\b/i,
  /\brobert louis stevenson\b/i,
  /\bwashington irving\b/i,
  /\bwhere'?s waldo\b/i,
  /\bmartin handford\b/i,
  /\bfolklore\b/i,
  /\bmythology\b/i,
  /\bmyth\b/i,
  /\barthurian legend\b/i,
  /\bfairy tale\b/i,
  /\bliterature\b/i,
  /\bnovel\b/i,
  /\bbook/i,
  /\bhomer\b/i,
  /\bshakespeare\b/i,
  /\bfrankenstein\b/i,
  /\bdracula\b/i,
  /\bpeter pan\b/i,
  /\bmatilda\b/i,
  /\bpercy jackson\b/i,
  /\bpaddington\b/i,
  /\bsherlock holmes\b/i,
  /\bannie\b/i,
  /\bthe great gatsby\b/i,
];

const TV_PATTERNS = [
  /\bbreaking bad\b/i,
  /\bbetter call saul\b/i,
  /\bgame of thrones\b/i,
  /\bstranger things\b/i,
  /\bthe office\b/i,
  /\bparks and recreation\b/i,
  /\bfriends\b/i,
  /\bseinfeld\b/i,
  /\bdoctor who\b/i,
  /\bstar trek\b/i,
  /\bcolumbo\b/i,
  /\bmonk\b/i,
  /\bveronica mars\b/i,
  /\bfamily matters\b/i,
  /\bthe bear\b/i,
  /\bheroes\b/i,
  /\bbuffy\b/i,
  /\bwhat we do in the shadows\b/i,
  /\balf\b/i,
  /\bmork & mindy\b/i,
  /\bdisney channel\b/i,
  /\bhannah montana\b/i,
  /\bthe west wing\b/i,
  /\bveep\b/i,
  /\bhouse of cards\b/i,
  /\bhouse,?\s*m\.?d\.?\b/i,
  /\bgrey'?s anatomy\b/i,
  /\bsuccession\b/i,
  /\bted lasso\b/i,
  /\bthe addams family\b/i,
  /\bthe mandalorian\b/i,
  /\bsherlock\s*\(bbc\)/i,
  /\bthe twilight zone\b/i,
  /\bx-files\b/i,
  /\bthe sopranos\b/i,
  /\bfleabag\b/i,
  /\bmalcolm in the middle\b/i,
  /\bsaved by the bell\b/i,
  /\btwin peaks\b/i,
  /\btv\s*series\b/i,
  /\bsitcom\b/i,
  /\btelevision\b/i,
  /\bnetflix\b/i,
  /\bhbo\b/i,
];

const MOVIES_PATTERNS = [
  /\bstar wars\b/i,
  /\bharry potter\b/i,
  /\blord of the rings\b/i,
  /\bthe hobbit\b/i,
  /\bback to the future\b/i,
  /\bindiana jones\b/i,
  /\bpirates of the caribbean\b/i,
  /\bthe matrix\b/i,
  /\bthe terminator\b/i,
  /\bterminator 2\b/i,
  /\bghostbusters\b/i,
  /\baustin powers\b/i,
  /\bjames bond\b/i,
  /\b007\b/i,
  /\bfast & furious\b/i,
  /\bknives out\b/i,
  /\bglass onion\b/i,
  /\bmad max\b/i,
  /\bnightmare on elm street\b/i,
  /\bfriday the 13th\b/i,
  /\bscream\b/i,
  /\bchild'?s play\b/i,
  /\bbeetlejuice\b/i,
  /\bghost \(1990\)/i,
  /\bace ventura\b/i,
  /\bbill & ted\b/i,
  /\bthe hunger games\b/i,
  /\bthe princess bride\b/i,
  /\btwilight\b/i,
  /\bbarbie\b/i,
  /\bavatar\b/i,
  /\bjurassic park\b/i,
  /\bjurassic world\b/i,
  /\be\.t\./i,
  /\balien\b/i,
  /\bhome alone\b/i,
  /\bthe wizard of oz\b/i,
  /\bthe devil wears prada\b/i,
  /\blegally blonde\b/i,
  /\bdie hard\b/i,
  /\bsilence of the lambs\b/i,
  /\bschool of rock\b/i,
  /\bmary poppins\b/i,
  /\btoho\b/i,
  /\bgodzilla\b/i,
  /\b300\b/i,
  /\bted \(2012\)/i,
  /\bnosferatu\b/i,
  /\bfilm\b/i,
  /\bmovie\b/i,
  /\bcinema\b/i,
  /\bmean girls\b/i,
  /\bforrest gump\b/i,
  /\btitanic\b/i,
  /\bjaws\b/i,
  /\brock[ey]\b/i,
  /\btop gun\b/i,
  /\bmission:\s*impossible\b/i,
  /\bjohn wick\b/i,
  /\bdune\b/i,
  /\bwilly wonka\b/i,
];

/**
 * Classifies a character into one of the 8 user-facing media types.
 * Respects an explicit mediaType when provided; otherwise inspects origin + name.
 */
export function classifyCharacterMedia(
  name: string,
  origin: string = '',
  explicitMediaType?: MediaType
): MediaType {
  if (explicitMediaType) return explicitMediaType;

  const originText = origin.trim();
  const combined = `${originText} ${name}`.trim();

  // Specific character overrides where franchise spans multiple media
  const lowerName = name.toLowerCase();
  if (lowerName.includes('pikachu') || lowerName.includes('ash ketchum') || lowerName.includes('ditto') || lowerName.includes('jigglypuff') || lowerName.includes('misty') || lowerName.includes('mewtwo')) {
    return 'anime';
  }
  if (lowerName.includes('barbie') && originText.toLowerCase().includes('2023')) {
    return 'movies';
  }
  if (lowerName.includes('santa claus') || lowerName.includes('frosty the snowman')) {
    return 'books';
  }
  if (lowerName.includes('king leonidas') || lowerName.includes('napoleon') || lowerName.includes('cleopatra') || lowerName.includes('julius caesar') || lowerName.includes('abraham lincoln') || lowerName.includes('alexander hamilton')) {
    return 'real_world';
  }
  if (lowerName.includes('din djarin') || lowerName.includes('mandalorian')) {
    return 'tv';
  }
  if (lowerName.includes('winnie the pooh') || lowerName.includes('tinker bell') || lowerName.includes('pinocchio') || lowerName.includes('peter pan')) {
    return 'animation';
  }

  // Order matters: check distinct, narrow media categories first (anime, games, comics, real_world)
  if (ANIME_PATTERNS.some((re) => re.test(originText))) return 'anime';
  if (GAMES_PATTERNS.some((re) => re.test(originText))) return 'games';
  if (COMICS_PATTERNS.some((re) => re.test(originText))) return 'comics';
  if (REAL_WORLD_PATTERNS.some((re) => re.test(originText))) return 'real_world';
  if (ANIMATION_PATTERNS.some((re) => re.test(originText))) return 'animation';
  if (TV_PATTERNS.some((re) => re.test(originText))) return 'tv';
  if (MOVIES_PATTERNS.some((re) => re.test(originText))) return 'movies';
  if (BOOKS_PATTERNS.some((re) => re.test(originText))) return 'books';

  // Secondary check against combined name + origin
  if (ANIME_PATTERNS.some((re) => re.test(combined))) return 'anime';
  if (GAMES_PATTERNS.some((re) => re.test(combined))) return 'games';
  if (COMICS_PATTERNS.some((re) => re.test(combined))) return 'comics';
  if (REAL_WORLD_PATTERNS.some((re) => re.test(combined))) return 'real_world';
  if (ANIMATION_PATTERNS.some((re) => re.test(combined))) return 'animation';
  if (TV_PATTERNS.some((re) => re.test(combined))) return 'tv';
  if (BOOKS_PATTERNS.some((re) => re.test(combined))) return 'books';

  // Default fallback for uncategorized cinema/pop culture figures
  return 'movies';
}

export function normalizeMediaTypes(raw: unknown): MediaType[] {
  const validSet = new Set<string>(ALL_MEDIA_TYPES);
  let list: string[] = [];

  if (Array.isArray(raw)) {
    list = raw.map((item) => String(item).trim().toLowerCase());
  } else if (typeof raw === 'string' && raw.trim().length > 0) {
    list = raw
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
  }

  const filtered = Array.from(new Set(list.filter((item) => validSet.has(item)))) as MediaType[];
  return filtered.length > 0 ? filtered : [...ALL_MEDIA_TYPES];
}

export function isCharacterAllowedForMedia(
  character: { name: string; origin?: string; mediaType?: MediaType },
  enabledMediaTypes: MediaType[]
): boolean {
  if (!enabledMediaTypes || enabledMediaTypes.length === 0 || enabledMediaTypes.length >= ALL_MEDIA_TYPES.length) {
    return true;
  }
  const mediaType = classifyCharacterMedia(character.name, character.origin, character.mediaType);
  return enabledMediaTypes.includes(mediaType);
}
