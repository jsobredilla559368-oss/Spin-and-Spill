import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const TARGET_LEVELS = {
  "Ice Breaker": 250,
  "Getting Closer": 250,
  "Deep Dive": 250,
  "Fun & Silly": 250,
  "Hot Seat": 250,
  "After Hours": 250
};

const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "been", "being", "but", "by",
  "can", "could", "did", "do", "does", "for", "from", "had", "has", "have",
  "how", "if", "in", "into", "is", "it", "its", "most", "of", "on", "or",
  "our", "out", "over", "she", "he", "they", "them", "their", "so", "some",
  "such", "than", "that", "the", "them", "then", "there", "these", "this",
  "to", "too", "up", "was", "we", "were", "what", "when", "where", "which",
  "who", "why", "will", "with", "would", "you", "your", "yourself", "about",
  "one", "ever", "more", "thing", "things", "something", "someone"
]);

const BLOCKED_PATTERNS = [
  // Sensitive topics required off-limits: trauma, health, religion, politics, money, sexuality
  /\b(trauma|traumatic|abuse|abused|abusive|assault|suicide|self-harm|ptsd|death|die|died|dying|funeral|grief|bereave)\b/i,
  /\b(health|healthy|illness|disease|cancer|hospital|surgery|doctor|medication|medicine|therapy|therapist|diagnos|mental|depress|anxiety|panic|addict|alcohol|drunk|sober|diet|weight|calories|body image|skinny|fat)\b/i,
  /\b(religion|religious|god|gods|jesus|christ|allah|buddha|church|mosque|temple|synagogue|pray|prayer|bible|quran|torah|faith|sin|hell|heaven|atheist|agnostic|spiritual)\b/i,
  /\b(politic|political|politician|election|vote|voting|voter|government|president|prime minister|senator|congress|parliament|democrat|republican|liberal|conservative|leftist|right-wing|tax|taxes|war|protest)\b/i,
  /\b(money|salary|income|paycheck|wage|debt|loan|mortgage|credit|wealth|wealthy|rich|poor|poverty|bank|invest|investment|crypto|bitcoin|stock|stocks|millionaire|billionaire|cash|rent|afford|budget|spend|spending|spent|price|expensive|cheap|lottery|win a million)\b/i,
  /\b(sex|sexual|sexuality|sexy|virgin|virginity|hookup|hook up|one-night|kink|fetish|lingerie|nude|naked|porn|erotic|make out|making out|kiss|kissed|kissing|bed|bedroom|underwear|bra)\b/i,
  // Insults, discrimination, humiliation
  /\b(stupid|idiot|moron|loser|ugly|pathetic|worthless|dumb|freak|creep|weirdo|hate|racist|sexist|homophobic|slur|humiliat|ashamed|embarrassing secret)\b/i
];

function normalizeText(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function contentTokens(str) {
  return new Set(
    normalizeText(str)
      .split(" ")
      .filter(w => w.length > 2 && !STOPWORDS.has(w))
  );
}

function jaccard(a, b) {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const w of a) if (b.has(w)) inter++;
  return inter / (a.size + b.size - inter);
}

const rootDir = process.cwd();
const questionsPath = resolve(rootDir, "questions.json");
const penaltiesPath = resolve(rootDir, "penalties.json");
const challengesPath = resolve(rootDir, "challenges.json");
const kingDaresPath = resolve(rootDir, "kingDares.json");
const carrotBluffsPath = resolve(rootDir, "carrotBluffs.json");
const singSongsPath = resolve(rootDir, "singSongs.json");
const singTwistsPath = resolve(rootDir, "singTwists.json");
const impressionsPath = resolve(rootDir, "impressions.json");
const wildcardsPath = resolve(rootDir, "wildcards.json");

const questions = JSON.parse(readFileSync(questionsPath, "utf8"));
const penalties = JSON.parse(readFileSync(penaltiesPath, "utf8"));
const challenges = JSON.parse(readFileSync(challengesPath, "utf8"));
const kingDares = JSON.parse(readFileSync(kingDaresPath, "utf8"));
const carrotBluffs = JSON.parse(readFileSync(carrotBluffsPath, "utf8"));
const singSongs = JSON.parse(readFileSync(singSongsPath, "utf8"));
const singTwists = JSON.parse(readFileSync(singTwistsPath, "utf8"));
const impressions = JSON.parse(readFileSync(impressionsPath, "utf8"));
const wildcards = JSON.parse(readFileSync(wildcardsPath, "utf8"));

const errors = [];

if (!Array.isArray(questions)) {
  errors.push("questions.json must be a top-level JSON array.");
}
if (!Array.isArray(penalties)) {
  errors.push("penalties.json must be a top-level JSON array.");
}
if (!Array.isArray(challenges)) {
  errors.push("challenges.json must be a top-level JSON array.");
}
if (!Array.isArray(kingDares)) {
  errors.push("kingDares.json must be a top-level JSON array.");
}
if (!Array.isArray(carrotBluffs)) {
  errors.push("carrotBluffs.json must be a top-level JSON array.");
}
if (!Array.isArray(singSongs)) {
  errors.push("singSongs.json must be a top-level JSON array.");
}
if (!Array.isArray(singTwists)) {
  errors.push("singTwists.json must be a top-level JSON array.");
}
if (!Array.isArray(impressions)) {
  errors.push("impressions.json must be a top-level JSON array.");
}
if (!Array.isArray(wildcards)) {
  errors.push("wildcards.json must be a top-level JSON array.");
}

// Validate questions
const seenQIds = new Set();
const seenQNorm = new Map();
const levelCounts = {};
const levelCategories = {};
const qTokenList = [];

for (let i = 0; i < questions.length; i++) {
  const q = questions[i];
  if (!q || typeof q !== "object") {
    errors.push(`Question index ${i} is not an object.`);
    continue;
  }
  for (const key of ["id", "level", "category", "text"]) {
    if (typeof q[key] !== "string" || q[key].trim().length === 0) {
      errors.push(`Question index ${i} (${q.id || "no-id"}) missing valid string "${key}".`);
    }
  }
  if (seenQIds.has(q.id)) {
    errors.push(`Duplicate question id: ${q.id}`);
  }
  seenQIds.add(q.id);

  if (q.text.includes("\u2014") || q.text.includes("\u2013")) {
    errors.push(`Question ${q.id} contains forbidden em/en dash.`);
  }

  for (const rx of BLOCKED_PATTERNS) {
    const m = q.text.match(rx);
    if (m) {
      errors.push(`Question ${q.id} matched blocked term "${m[0]}": "${q.text}"`);
    }
  }

  const norm = normalizeText(q.text);
  if (seenQNorm.has(norm)) {
    errors.push(`Exact duplicate question text: ${q.id} matches ${seenQNorm.get(norm)}`);
  } else {
    seenQNorm.set(norm, q.id);
  }

  levelCounts[q.level] = (levelCounts[q.level] || 0) + 1;
  if (!levelCategories[q.level]) levelCategories[q.level] = new Set();
  levelCategories[q.level].add(q.category);

  qTokenList.push({ id: q.id, text: q.text, tokens: contentTokens(q.text) });
}

if (questions.length < 1500) {
  errors.push(`Total questions ${questions.length} is below required 1500.`);
}

for (const [lvl, target] of Object.entries(TARGET_LEVELS)) {
  const actual = levelCounts[lvl] || 0;
  if (actual < target) {
    errors.push(`Level "${lvl}" has ${actual} questions, expected at least ${target}.`);
  }
  const cats = levelCategories[lvl] ? levelCategories[lvl].size : 0;
  if (cats < 3) {
    errors.push(`Level "${lvl}" has ${cats} categories, expected at least 3.`);
  }
}

// Near-duplicate check across questions
const nearDupes = [];
for (let i = 0; i < qTokenList.length; i++) {
  for (let j = i + 1; j < qTokenList.length; j++) {
    const sim = jaccard(qTokenList[i].tokens, qTokenList[j].tokens);
    if (sim >= 0.72) {
      nearDupes.push({
        a: qTokenList[i].id,
        b: qTokenList[j].id,
        sim: sim.toFixed(2),
        textA: qTokenList[i].text,
        textB: qTokenList[j].text
      });
    }
  }
}
for (const nd of nearDupes) {
  errors.push(`Near-duplicate (${nd.sim}) ${nd.a} vs ${nd.b}: "${nd.textA}" / "${nd.textB}"`);
}

// Validate penalties
const VALID_PENALTY_TIERS = new Set(["mild", "bold", "doom"]);
const VALID_PENALTY_CATEGORIES = new Set([
  "Stage & Acting",
  "Vocal & Improv",
  "Speed & Mind",
  "Tabletop & Props",
  "Social Spotlight",
  "Group Chaos"
]);
const seenPIds = new Set();
const seenPNorm = new Map();
const pTokenList = [];
const penaltyTierCounts = { mild: 0, bold: 0, doom: 0 };
const penaltyRemoteTierCounts = { mild: 0, bold: 0, doom: 0 };
const penaltyCatCounts = {};
let physicalCount = 0;
let spokenCount = 0;
let remotePenaltyCount = 0;

for (let i = 0; i < penalties.length; i++) {
  const p = penalties[i];
  if (!p || typeof p !== "object") {
    errors.push(`Penalty index ${i} is not an object.`);
    continue;
  }
  if (typeof p.id !== "string" || !p.id.trim()) errors.push(`Penalty index ${i} missing id.`);
  if (p.type !== "physical" && p.type !== "spoken") {
    errors.push(`Penalty ${p.id} invalid type "${p.type}".`);
  } else if (p.type === "physical") {
    physicalCount++;
  } else {
    spokenCount++;
  }
  if (typeof p.remoteFriendly !== "boolean") {
    errors.push(`Penalty ${p.id} missing boolean "remoteFriendly".`);
  } else if (p.remoteFriendly) {
    remotePenaltyCount++;
  }
  if (!VALID_PENALTY_TIERS.has(p.tier)) {
    errors.push(`Penalty ${p.id} invalid tier "${p.tier}".`);
  } else {
    penaltyTierCounts[p.tier]++;
    if (p.remoteFriendly === true) {
      penaltyRemoteTierCounts[p.tier]++;
    }
  }
  if (!VALID_PENALTY_CATEGORIES.has(p.category)) {
    errors.push(`Penalty ${p.id} invalid category "${p.category}".`);
  } else {
    penaltyCatCounts[p.category] = (penaltyCatCounts[p.category] || 0) + 1;
  }
  if (typeof p.text !== "string" || !p.text.trim()) errors.push(`Penalty ${p.id} missing text.`);

  if (seenPIds.has(p.id)) errors.push(`Duplicate penalty id: ${p.id}`);
  seenPIds.add(p.id);

  if (p.text.includes("\u2014") || p.text.includes("\u2013")) {
    errors.push(`Penalty ${p.id} contains forbidden em/en dash.`);
  }
  for (const rx of BLOCKED_PATTERNS) {
    const m = p.text.match(rx);
    if (m) errors.push(`Penalty ${p.id} matched blocked term "${m[0]}": "${p.text}"`);
  }
  const norm = normalizeText(p.text);
  if (seenPNorm.has(norm)) {
    errors.push(`Duplicate penalty text: ${p.id} matches ${seenPNorm.get(norm)}`);
  } else {
    seenPNorm.set(norm, p.id);
  }
  pTokenList.push({ id: p.id, text: p.text, tokens: contentTokens(p.text) });
}

if (penalties.length < 180) {
  errors.push(`Total penalties ${penalties.length} is below required 180.`);
}
if (physicalCount < 70 || spokenCount < 100) {
  errors.push(`Need balanced physical (${physicalCount}) and spoken (${spokenCount}) penalties.`);
}
if (remotePenaltyCount < 100) {
  errors.push(`Remote-friendly penalties ${remotePenaltyCount} is below required 100.`);
}
for (const tier of VALID_PENALTY_TIERS) {
  if ((penaltyTierCounts[tier] || 0) < 55) {
    errors.push(`Penalty tier "${tier}" has only ${penaltyTierCounts[tier] || 0} items (target >= 55).`);
  }
  if ((penaltyRemoteTierCounts[tier] || 0) < 35) {
    errors.push(`Remote penalty tier "${tier}" has only ${penaltyRemoteTierCounts[tier] || 0} items (target >= 35).`);
  }
}

for (let i = 0; i < pTokenList.length; i++) {
  for (let j = i + 1; j < pTokenList.length; j++) {
    const sim = jaccard(pTokenList[i].tokens, pTokenList[j].tokens);
    if (sim >= 0.72) {
      errors.push(`Near-duplicate penalty (${sim.toFixed(2)}) ${pTokenList[i].id} vs ${pTokenList[j].id}: "${pTokenList[i].text}" / "${pTokenList[j].text}"`);
    }
  }
}

// Validate challenges
const seenCIds = new Set();
const seenCNorm = new Map();
const challengeCats = new Set();
const cTokenList = [];

for (let i = 0; i < challenges.length; i++) {
  const c = challenges[i];
  if (!c || typeof c !== "object") {
    errors.push(`Challenge index ${i} is not an object.`);
    continue;
  }
  for (const key of ["id", "category", "text"]) {
    if (typeof c[key] !== "string" || c[key].trim().length === 0) {
      errors.push(`Challenge index ${i} (${c.id || "no-id"}) missing valid string "${key}".`);
    }
  }
  if (seenCIds.has(c.id)) errors.push(`Duplicate challenge id: ${c.id}`);
  seenCIds.add(c.id);

  if (c.text.includes("\u2014") || c.text.includes("\u2013")) {
    errors.push(`Challenge ${c.id} contains forbidden em/en dash.`);
  }
  for (const rx of BLOCKED_PATTERNS) {
    const m = c.text.match(rx);
    if (m) errors.push(`Challenge ${c.id} matched blocked term "${m[0]}": "${c.text}"`);
  }
  const norm = normalizeText(c.text);
  if (seenCNorm.has(norm)) {
    errors.push(`Exact duplicate challenge text: ${c.id} matches ${seenCNorm.get(norm)}`);
  } else {
    seenCNorm.set(norm, c.id);
  }
  challengeCats.add(c.category);
  cTokenList.push({ id: c.id, text: c.text, tokens: contentTokens(c.text) });
}

if (challenges.length < 20) {
  errors.push(`Total challenges ${challenges.length} is below expected 20.`);
}

for (let i = 0; i < cTokenList.length; i++) {
  for (let j = i + 1; j < cTokenList.length; j++) {
    const sim = jaccard(cTokenList[i].tokens, cTokenList[j].tokens);
    if (sim >= 0.72) {
      errors.push(`Near-duplicate challenge (${sim.toFixed(2)}) ${cTokenList[i].id} vs ${cTokenList[j].id}`);
    }
  }
}

// Validate kingDares
const seenKIds = new Set();
const seenKNorm = new Map();
const kingCats = new Set();
const kTokenList = [];
let kingSingleCount = 0;
let kingPairCount = 0;

for (let i = 0; i < kingDares.length; i++) {
  const k = kingDares[i];
  if (!k || typeof k !== "object") {
    errors.push(`King dare index ${i} is not an object.`);
    continue;
  }
  for (const key of ["id", "category", "text"]) {
    if (typeof k[key] !== "string" || k[key].trim().length === 0) {
      errors.push(`King dare index ${i} (${k.id || "no-id"}) missing valid string "${key}".`);
    }
  }
  if (k.players !== 1 && k.players !== 2) {
    errors.push(`King dare ${k.id} invalid players count "${k.players}" (expected 1 or 2).`);
  } else if (k.players === 1) {
    kingSingleCount++;
    if (!k.text.includes("{A}")) {
      errors.push(`King dare ${k.id} (1 player) must include "{A}" placeholder.`);
    }
  } else {
    kingPairCount++;
    if (!k.text.includes("{A}") || !k.text.includes("{B}")) {
      errors.push(`King dare ${k.id} (2 players) must include "{A}" and "{B}" placeholders.`);
    }
  }

  if (seenKIds.has(k.id)) errors.push(`Duplicate king dare id: ${k.id}`);
  seenKIds.add(k.id);

  if (k.text.includes("\u2014") || k.text.includes("\u2013")) {
    errors.push(`King dare ${k.id} contains forbidden em/en dash.`);
  }
  for (const rx of BLOCKED_PATTERNS) {
    const m = k.text.match(rx);
    if (m) errors.push(`King dare ${k.id} matched blocked term "${m[0]}": "${k.text}"`);
  }
  const norm = normalizeText(k.text);
  if (seenKNorm.has(norm)) {
    errors.push(`Exact duplicate king dare text: ${k.id} matches ${seenKNorm.get(norm)}`);
  } else {
    seenKNorm.set(norm, k.id);
  }
  kingCats.add(k.category);
  kTokenList.push({ id: k.id, text: k.text, tokens: contentTokens(k.text) });
}

if (kingDares.length < 24) {
  errors.push(`Total kingDares ${kingDares.length} is below expected 24.`);
}
if (kingSingleCount < 10 || kingPairCount < 10) {
  errors.push(`Need balanced single (${kingSingleCount}) and pair (${kingPairCount}) king dares.`);
}

for (let i = 0; i < kTokenList.length; i++) {
  for (let j = i + 1; j < kTokenList.length; j++) {
    const sim = jaccard(kTokenList[i].tokens, kTokenList[j].tokens);
    if (sim >= 0.72) {
      errors.push(`Near-duplicate king dare (${sim.toFixed(2)}) ${kTokenList[i].id} vs ${kTokenList[j].id}`);
    }
  }
}

// Validate carrotBluffs
const seenCbIds = new Set();
const seenCbNorm = new Map();
const carrotCats = new Set();
const cbTokenList = [];
let swapperBluffCount = 0;
let blufferTacticCount = 0;

for (let i = 0; i < carrotBluffs.length; i++) {
  const cb = carrotBluffs[i];
  if (!cb || typeof cb !== "object") {
    errors.push(`Carrot bluff index ${i} is not an object.`);
    continue;
  }
  for (const key of ["id", "role", "category", "text"]) {
    if (typeof cb[key] !== "string" || cb[key].trim().length === 0) {
      errors.push(`Carrot bluff index ${i} (${cb.id || "no-id"}) missing valid string "${key}".`);
    }
  }
  if (cb.role !== "swapper" && cb.role !== "bluffer") {
    errors.push(`Carrot bluff ${cb.id} invalid role "${cb.role}" (expected swapper or bluffer).`);
  } else if (cb.role === "swapper") {
    swapperBluffCount++;
  } else {
    blufferTacticCount++;
  }

  if (seenCbIds.has(cb.id)) errors.push(`Duplicate carrot bluff id: ${cb.id}`);
  seenCbIds.add(cb.id);

  if (cb.text.includes("\u2014") || cb.text.includes("\u2013")) {
    errors.push(`Carrot bluff ${cb.id} contains forbidden em/en dash.`);
  }
  for (const rx of BLOCKED_PATTERNS) {
    const m = cb.text.match(rx);
    if (m) errors.push(`Carrot bluff ${cb.id} matched blocked term "${m[0]}": "${cb.text}"`);
  }
  const norm = normalizeText(cb.text);
  if (seenCbNorm.has(norm)) {
    errors.push(`Exact duplicate carrot bluff text: ${cb.id} matches ${seenCbNorm.get(norm)}`);
  } else {
    seenCbNorm.set(norm, cb.id);
  }
  carrotCats.add(cb.category);
  cbTokenList.push({ id: cb.id, text: cb.text, tokens: contentTokens(cb.text) });
}

if (carrotBluffs.length < 24) {
  errors.push(`Total carrotBluffs ${carrotBluffs.length} is below expected 24.`);
}
if (swapperBluffCount < 10 || blufferTacticCount < 10) {
  errors.push(`Need balanced swapper (${swapperBluffCount}) and bluffer (${blufferTacticCount}) prompts.`);
}

for (let i = 0; i < cbTokenList.length; i++) {
  for (let j = i + 1; j < cbTokenList.length; j++) {
    const sim = jaccard(cbTokenList[i].tokens, cbTokenList[j].tokens);
    if (sim >= 0.72) {
      errors.push(`Near-duplicate carrot bluff (${sim.toFixed(2)}) ${cbTokenList[i].id} vs ${cbTokenList[j].id}`);
    }
  }
}

// Validate singSongs
const VALID_SONG_VIBES = new Set([
  "Pop Anthems",
  "Throwbacks",
  "Disney & Movies",
  "Karaoke Classics",
  "Indie & Alt Pop",
  "OPM Hits"
]);
const YOUTUBE_ID_RX = /^[A-Za-z0-9_-]{11}$/;
const seenSongIds = new Set();
const seenSongNorm = new Map();
const seenYoutubeIds = new Map();
const songVibeCounts = {};

for (let i = 0; i < singSongs.length; i++) {
  const s = singSongs[i];
  if (!s || typeof s !== "object") {
    errors.push(`Sing song index ${i} is not an object.`);
    continue;
  }
  for (const key of ["id", "title", "artist", "vibe", "era", "youtubeId"]) {
    if (typeof s[key] !== "string" || s[key].trim().length === 0) {
      errors.push(`Sing song index ${i} (${s.id || "no-id"}) missing valid string "${key}".`);
    }
  }
  if (typeof s.youtubeId === "string" && !YOUTUBE_ID_RX.test(s.youtubeId)) {
    errors.push(`Sing song ${s.id} has invalid youtubeId "${s.youtubeId}" (expected 11-char YouTube ID).`);
  } else if (typeof s.youtubeId === "string") {
    if (seenYoutubeIds.has(s.youtubeId)) {
      errors.push(`Duplicate youtubeId "${s.youtubeId}": ${s.id} matches ${seenYoutubeIds.get(s.youtubeId)}`);
    } else {
      seenYoutubeIds.set(s.youtubeId, s.id);
    }
  }
  if (!VALID_SONG_VIBES.has(s.vibe)) {
    errors.push(`Sing song ${s.id} invalid vibe "${s.vibe}".`);
  } else {
    songVibeCounts[s.vibe] = (songVibeCounts[s.vibe] || 0) + 1;
  }
  if (seenSongIds.has(s.id)) errors.push(`Duplicate sing song id: ${s.id}`);
  seenSongIds.add(s.id);

  const combined = `${s.title} ${s.artist}`;
  if (combined.includes("\u2014") || combined.includes("\u2013")) {
    errors.push(`Sing song ${s.id} contains forbidden em/en dash.`);
  }
  for (const rx of BLOCKED_PATTERNS) {
    const m = combined.match(rx);
    if (m) errors.push(`Sing song ${s.id} matched blocked term "${m[0]}": "${combined}"`);
  }
  const norm = normalizeText(s.title);
  if (seenSongNorm.has(norm)) {
    errors.push(`Exact duplicate sing song title: ${s.id} matches ${seenSongNorm.get(norm)}`);
  } else {
    seenSongNorm.set(norm, s.id);
  }
}

if (singSongs.length < 100) {
  errors.push(`Total singSongs ${singSongs.length} is below expected 100.`);
}
for (const vibe of VALID_SONG_VIBES) {
  if ((songVibeCounts[vibe] || 0) < 10) {
    errors.push(`Sing vibe "${vibe}" has only ${songVibeCounts[vibe] || 0} songs (target >= 10).`);
  }
}

// Validate singTwists
const VALID_TWIST_CATS = new Set(["Vocal Style", "Acting & Stage", "Crowd Play"]);
const seenTwistIds = new Set();
const seenTwistNorm = new Map();
const twistCatCounts = {};
const twistTokenList = [];

for (let i = 0; i < singTwists.length; i++) {
  const t = singTwists[i];
  if (!t || typeof t !== "object") {
    errors.push(`Sing twist index ${i} is not an object.`);
    continue;
  }
  for (const key of ["id", "category", "title", "text"]) {
    if (typeof t[key] !== "string" || t[key].trim().length === 0) {
      errors.push(`Sing twist index ${i} (${t.id || "no-id"}) missing valid string "${key}".`);
    }
  }
  if (!VALID_TWIST_CATS.has(t.category)) {
    errors.push(`Sing twist ${t.id} invalid category "${t.category}".`);
  } else {
    twistCatCounts[t.category] = (twistCatCounts[t.category] || 0) + 1;
  }
  if (seenTwistIds.has(t.id)) errors.push(`Duplicate sing twist id: ${t.id}`);
  seenTwistIds.add(t.id);

  const combined = `${t.title} ${t.text}`;
  if (combined.includes("\u2014") || combined.includes("\u2013")) {
    errors.push(`Sing twist ${t.id} contains forbidden em/en dash.`);
  }
  for (const rx of BLOCKED_PATTERNS) {
    const m = combined.match(rx);
    if (m) errors.push(`Sing twist ${t.id} matched blocked term "${m[0]}": "${combined}"`);
  }
  const norm = normalizeText(t.text);
  if (seenTwistNorm.has(norm)) {
    errors.push(`Exact duplicate sing twist text: ${t.id} matches ${seenTwistNorm.get(norm)}`);
  } else {
    seenTwistNorm.set(norm, t.id);
  }
  twistTokenList.push({ id: t.id, text: t.text, tokens: contentTokens(t.text) });
}

if (singTwists.length < 80) {
  errors.push(`Total singTwists ${singTwists.length} is below expected 80.`);
}
for (const cat of VALID_TWIST_CATS) {
  if ((twistCatCounts[cat] || 0) < 24) {
    errors.push(`Sing twist category "${cat}" has only ${twistCatCounts[cat] || 0} items (target >= 24).`);
  }
}

for (let i = 0; i < twistTokenList.length; i++) {
  for (let j = i + 1; j < twistTokenList.length; j++) {
    const sim = jaccard(twistTokenList[i].tokens, twistTokenList[j].tokens);
    if (sim >= 0.72) {
      errors.push(`Near-duplicate sing twist (${sim.toFixed(2)}) ${twistTokenList[i].id} vs ${twistTokenList[j].id}`);
    }
  }
}

// Validate impressions
const VALID_IMPRESSION_PACKS = new Set([
  "Hollywood Movies",
  "TV & Streaming Series",
  "Pinoy Cinema & Series"
]);
const seenImpIds = new Set();
const seenImpNorm = new Map();
const impPackCounts = {};
let impPortraitsPresent = 0;

for (let i = 0; i < impressions.length; i++) {
  const imp = impressions[i];
  if (!imp || typeof imp !== "object") {
    errors.push(`Impression index ${i} is not an object.`);
    continue;
  }
  for (const key of ["id", "pack", "actor", "character", "work", "year", "line", "deliveryCue"]) {
    if (typeof imp[key] !== "string" || imp[key].trim().length === 0) {
      errors.push(`Impression index ${i} (${imp.id || "no-id"}) missing valid string "${key}".`);
    }
  }
  if (!VALID_IMPRESSION_PACKS.has(imp.pack)) {
    errors.push(`Impression ${imp.id} invalid pack "${imp.pack}".`);
  } else {
    impPackCounts[imp.pack] = (impPackCounts[imp.pack] || 0) + 1;
  }
  if (seenImpIds.has(imp.id)) errors.push(`Duplicate impression id: ${imp.id}`);
  seenImpIds.add(imp.id);

  if (imp.imagePath !== null && imp.imagePath !== undefined) {
    if (typeof imp.imagePath !== "string" || !imp.imagePath.startsWith("/actors/")) {
      errors.push(`Impression ${imp.id} has invalid imagePath "${imp.imagePath}".`);
    } else {
      const diskPath = resolve(rootDir, "public", imp.imagePath.replace(/^\//, ""));
      if (!existsSync(diskPath)) {
        errors.push(`Impression ${imp.id} image missing on disk: ${diskPath}`);
      } else {
        impPortraitsPresent++;
      }
    }
  }

  const combined = `${imp.actor} ${imp.character} ${imp.work} ${imp.line} ${imp.deliveryCue}`;
  if (combined.includes("\u2014") || combined.includes("\u2013")) {
    errors.push(`Impression ${imp.id} contains forbidden em/en dash.`);
  }
  for (const rx of BLOCKED_PATTERNS) {
    const m = combined.match(rx);
    if (m) errors.push(`Impression ${imp.id} matched blocked term "${m[0]}": "${combined}"`);
  }
  const norm = normalizeText(imp.line);
  if (seenImpNorm.has(norm)) {
    errors.push(`Exact duplicate impression line: ${imp.id} matches ${seenImpNorm.get(norm)}`);
  } else {
    seenImpNorm.set(norm, imp.id);
  }
}

if (impressions.length < 100) {
  errors.push(`Total impressions ${impressions.length} is below expected 100.`);
}
for (const pack of VALID_IMPRESSION_PACKS) {
  const minCount = pack === "Hollywood Movies" ? 35 : 25;
  if ((impPackCounts[pack] || 0) < minCount) {
    errors.push(`Impression pack "${pack}" has only ${impPackCounts[pack] || 0} cards (target >= ${minCount}).`);
  }
}

// Validate wildcards (Casino, Jackpot & UNO Cards of Doom)
const VALID_WC_TIERS = new Set(["vip", "action", "curse", "doom", "jackpot"]);
const VALID_WC_MECHANICS = new Set([
  "grant-shield",
  "skip-safe",
  "dealers-choice",
  "draw-two",
  "draw-four",
  "reverse-neighbor",
  "pass-to-friend",
  "group-all-in",
  "swap-level",
  "curse-question",
  "doom-penalty",
  "doom-double",
  "doom-roulette",
  "doom-bankrupt",
  "jackpot-double-shield",
  "jackpot-steal-shield",
  "jackpot-crown-streak",
  "jackpot-tribute",
  "jackpot-shield-boost"
]);
const seenWcIds = new Set();
const seenWcTitles = new Map();
const seenWcRules = new Map();
const wcTierCounts = {};

for (let i = 0; i < wildcards.length; i++) {
  const w = wildcards[i];
  if (!w || typeof w !== "object") {
    errors.push(`Wildcard index ${i} is not an object.`);
    continue;
  }
  for (const key of ["id", "tier", "mechanic", "indexCode", "title", "subtitle", "ruleText"]) {
    if (typeof w[key] !== "string" || w[key].trim().length === 0) {
      errors.push(`Wildcard index ${i} (${w.id || "no-id"}) missing valid string "${key}".`);
    }
  }
  if (!VALID_WC_TIERS.has(w.tier)) {
    errors.push(`Wildcard ${w.id} invalid tier "${w.tier}".`);
  } else {
    wcTierCounts[w.tier] = (wcTierCounts[w.tier] || 0) + 1;
  }
  if (!VALID_WC_MECHANICS.has(w.mechanic)) {
    errors.push(`Wildcard ${w.id} invalid mechanic "${w.mechanic}".`);
  }
  if (seenWcIds.has(w.id)) errors.push(`Duplicate wildcard id: ${w.id}`);
  seenWcIds.add(w.id);

  const combined = `${w.title} ${w.subtitle} ${w.ruleText} ${w.curseBanner || ""}`;
  if (combined.includes("\u2014") || combined.includes("\u2013")) {
    errors.push(`Wildcard ${w.id} contains forbidden em/en dash.`);
  }
  for (const rx of BLOCKED_PATTERNS) {
    const m = combined.match(rx);
    if (m) errors.push(`Wildcard ${w.id} matched blocked term "${m[0]}": "${combined}"`);
  }
  const titleNorm = normalizeText(w.title);
  if (seenWcTitles.has(titleNorm)) {
    errors.push(`Exact duplicate wildcard title: ${w.id} matches ${seenWcTitles.get(titleNorm)}`);
  } else {
    seenWcTitles.set(titleNorm, w.id);
  }
  const ruleNorm = normalizeText(w.ruleText);
  if (seenWcRules.has(ruleNorm)) {
    errors.push(`Exact duplicate wildcard ruleText: ${w.id} matches ${seenWcRules.get(ruleNorm)}`);
  } else {
    seenWcRules.set(ruleNorm, w.id);
  }
}

if (wildcards.length < 64) {
  errors.push(`Total wildcards ${wildcards.length} is below expected 64.`);
}
for (const tier of VALID_WC_TIERS) {
  const minTier = tier === "jackpot" ? 16 : 12;
  if ((wcTierCounts[tier] || 0) < minTier) {
    errors.push(`Wildcard tier "${tier}" has only ${wcTierCounts[tier] || 0} cards (target >= ${minTier}).`);
  }
}

console.log("=== Spin & Know Content Validation Report ===");
console.log(`Total questions: ${questions.length}`);
for (const [lvl, target] of Object.entries(TARGET_LEVELS)) {
  const actual = levelCounts[lvl] || 0;
  const cats = levelCategories[lvl] ? [...levelCategories[lvl]].join(", ") : "none";
  console.log(`- ${lvl}: ${actual} (target >= ${target}) | categories (${levelCategories[lvl]?.size || 0}): ${cats}`);
}
console.log(`Total penalties: ${penalties.length} (physical: ${physicalCount}, spoken: ${spokenCount}, remote-ready: ${remotePenaltyCount}) | tiers: mild (${penaltyTierCounts.mild}, remote ${penaltyRemoteTierCounts.mild}), bold (${penaltyTierCounts.bold}, remote ${penaltyRemoteTierCounts.bold}), doom (${penaltyTierCounts.doom}, remote ${penaltyRemoteTierCounts.doom}) | categories (${Object.keys(penaltyCatCounts).length}): ${Object.entries(penaltyCatCounts).map(([k, v]) => `${k} (${v})`).join(", ")}`);
console.log(`Total challenges: ${challenges.length} | categories (${challengeCats.size}): ${[...challengeCats].join(", ")}`);
console.log(`Total king dares: ${kingDares.length} (1-player: ${kingSingleCount}, 2-player: ${kingPairCount}) | categories (${kingCats.size}): ${[...kingCats].join(", ")}`);
console.log(`Total carrot bluffs: ${carrotBluffs.length} (swapper: ${swapperBluffCount}, bluffer: ${blufferTacticCount}) | categories (${carrotCats.size}): ${[...carrotCats].join(", ")}`);
console.log(`Total sing songs: ${singSongs.length} | vibes (${Object.keys(songVibeCounts).length}): ${Object.entries(songVibeCounts).map(([k, v]) => `${k} (${v})`).join(", ")}`);
console.log(`Total sing twists: ${singTwists.length} | categories (${Object.keys(twistCatCounts).length}): ${Object.entries(twistCatCounts).map(([k, v]) => `${k} (${v})`).join(", ")}`);
console.log(`Total impressions: ${impressions.length} (portraits on disk: ${impPortraitsPresent}) | packs (${Object.keys(impPackCounts).length}): ${Object.entries(impPackCounts).map(([k, v]) => `${k} (${v})`).join(", ")}`);
console.log(`Total wildcards: ${wildcards.length} | tiers (${Object.keys(wcTierCounts).length}): ${Object.entries(wcTierCounts).map(([k, v]) => `${k} (${v})`).join(", ")}`);
console.log(`Duplicate IDs: ${seenQIds.size === questions.length && seenPIds.size === penalties.length && seenCIds.size === challenges.length && seenKIds.size === kingDares.length && seenCbIds.size === carrotBluffs.length && seenSongIds.size === singSongs.length && seenTwistIds.size === singTwists.length && seenImpIds.size === impressions.length && seenWcIds.size === wildcards.length ? 0 : "FOUND"}`);
const exactDupes = errors.filter(e => e.startsWith("Exact duplicate") || e.startsWith("Duplicate penalty")).length;
console.log(`Exact duplicate texts: ${exactDupes} (checked ${questions.length} questions, ${penalties.length} penalties, ${challenges.length} challenges, ${kingDares.length} king dares, ${carrotBluffs.length} carrot bluffs, ${singSongs.length} sing songs, ${singTwists.length} sing twists, ${impressions.length} impressions, ${wildcards.length} wildcards)`);
console.log(`Near-duplicate pairs (>= 0.72 Jaccard): ${nearDupes.length}`);
console.log(`Errors found: ${errors.length}`);

if (errors.length > 0) {
  console.error("\nFAIL DETAILS:");
  for (const err of errors) console.error("  *", err);
  process.exit(1);
}

console.log("STATUS: PASS (all count, category, duplicate, near-duplicate, dash, and blocklist checks passed)");
