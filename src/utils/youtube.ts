const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

const ALLOWED_YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "www.youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com"
]);

/**
 * Strictly extract a valid 11-character YouTube video ID from a raw ID or
 * standard YouTube URL (watch, youtu.be, embed, shorts, live).
 * Returns null for invalid strings or non-YouTube domains.
 */
export function extractYoutubeVideoId(raw: string): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_PATTERN.test(trimmed)) {
    return trimmed;
  }

  let parsed: URL;
  try {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    parsed = new URL(candidate);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_YOUTUBE_HOSTS.has(host)) {
    return null;
  }

  // Short link: https://youtu.be/<id>
  if (host === "youtu.be" || host === "www.youtu.be") {
    const firstSeg = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
    return YOUTUBE_ID_PATTERN.test(firstSeg) ? firstSeg : null;
  }

  // Standard watch URL: https://www.youtube.com/watch?v=<id>
  const vParam = parsed.searchParams.get("v");
  if (vParam && YOUTUBE_ID_PATTERN.test(vParam)) {
    return vParam;
  }

  // Path formats: /embed/<id>, /shorts/<id>, /live/<id>, /v/<id>
  const segments = parsed.pathname.split("/").filter(Boolean);
  if (
    segments.length >= 2 &&
    (segments[0] === "embed" ||
      segments[0] === "shorts" ||
      segments[0] === "live" ||
      segments[0] === "v")
  ) {
    return YOUTUBE_ID_PATTERN.test(segments[1]) ? segments[1] : null;
  }

  return null;
}

/**
 * Build a safe YouTube embed iframe URL for a verified 11-character video ID.
 */
export function buildYoutubeEmbedUrl(
  videoId: string,
  options: { autoplay?: boolean; enableJsApi?: boolean; origin?: string } = {}
): string | null {
  const safeId = extractYoutubeVideoId(videoId);
  if (!safeId) return null;
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    playsinline: "1"
  });
  if (options.autoplay) {
    params.set("autoplay", "1");
  }
  if (options.enableJsApi) {
    params.set("enablejsapi", "1");
    if (options.origin) {
      try {
        const parsed = new URL(options.origin);
        if (parsed.protocol === "https:" || parsed.protocol === "http:") {
          params.set("origin", parsed.origin);
        }
      } catch {
        // Ignore invalid origin strings
      }
    }
  }
  return `https://www.youtube.com/embed/${safeId}?${params.toString()}`;
}

/**
 * Build an external YouTube karaoke-with-lyrics search link for fallback or alternate keys.
 */
export function buildYoutubeKaraokeSearchUrl(title: string, artist = ""): string {
  const cleanArtist =
    artist && artist.trim().toLowerCase() !== "house pick" ? artist.trim() : "";
  const query = `${title.trim()} ${cleanArtist} karaoke lyrics`.replace(/\s+/g, " ").trim();
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

/**
 * Build an external YouTube scene clip search link so players in The Impressionalist
 * can hear the actor's original voice and delivery in one tap.
 */
export function buildYoutubeSceneSearchUrl(
  actor: string,
  work: string,
  character = ""
): string {
  const query = `${actor.trim()} ${character.trim()} ${work.trim()} scene clip`
    .replace(/\s+/g, " ")
    .trim();
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}
