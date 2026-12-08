import { describe, expect, it } from "vitest";
import {
  buildYoutubeEmbedUrl,
  buildYoutubeKaraokeSearchUrl,
  buildYoutubeSceneSearchUrl,
  extractYoutubeVideoId
} from "./youtube";

describe("YouTube karaoke URL utilities", () => {
  it("extracts valid 11-character IDs from all standard YouTube URL formats and bare IDs", () => {
    expect(extractYoutubeVideoId("dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYoutubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYoutubeVideoId("https://m.youtube.com/watch?v=dQw4w9WgXcQ&t=42s")).toBe("dQw4w9WgXcQ");
    expect(extractYoutubeVideoId("https://youtu.be/dQw4w9WgXcQ?si=abc123")).toBe("dQw4w9WgXcQ");
    expect(extractYoutubeVideoId("https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0")).toBe("dQw4w9WgXcQ");
    expect(extractYoutubeVideoId("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYoutubeVideoId("youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("rejects empty strings, invalid IDs, and non-YouTube domains", () => {
    expect(extractYoutubeVideoId("")).toBeNull();
    expect(extractYoutubeVideoId("   ")).toBeNull();
    expect(extractYoutubeVideoId("too-short")).toBeNull();
    expect(extractYoutubeVideoId("javascript:alert(1)")).toBeNull();
    expect(extractYoutubeVideoId("https://evil.example.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(extractYoutubeVideoId("https://www.youtube.com/watch?v=bad!id")).toBeNull();
  });

  it("builds safe embed and karaoke search URLs", () => {
    expect(buildYoutubeEmbedUrl("dQw4w9WgXcQ")).toBe(
      "https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1&playsinline=1"
    );
    expect(buildYoutubeEmbedUrl("dQw4w9WgXcQ", { autoplay: true })).toBe(
      "https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1&playsinline=1&autoplay=1"
    );
    expect(
      buildYoutubeEmbedUrl("dQw4w9WgXcQ", {
        autoplay: true,
        enableJsApi: true,
        origin: "https://spin-and-spill.vercel.app"
      })
    ).toBe(
      "https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1&playsinline=1&autoplay=1&enablejsapi=1&origin=https%3A%2F%2Fspin-and-spill.vercel.app"
    );
    expect(
      buildYoutubeEmbedUrl("dQw4w9WgXcQ", {
        enableJsApi: true,
        origin: "javascript:alert(1)"
      })
    ).toBe(
      "https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1&playsinline=1&enablejsapi=1"
    );
    expect(buildYoutubeEmbedUrl("invalid")).toBeNull();
    expect(buildYoutubeKaraokeSearchUrl("Shake It Off", "Taylor Swift")).toBe(
      "https://www.youtube.com/results?search_query=Shake%20It%20Off%20Taylor%20Swift%20karaoke%20lyrics"
    );
    expect(buildYoutubeKaraokeSearchUrl("Tala", "House Pick")).toBe(
      "https://www.youtube.com/results?search_query=Tala%20karaoke%20lyrics"
    );
    expect(buildYoutubeSceneSearchUrl("Lola Tung", "The Summer I Turned Pretty", "Belly Conklin")).toBe(
      "https://www.youtube.com/results?search_query=Lola%20Tung%20Belly%20Conklin%20The%20Summer%20I%20Turned%20Pretty%20scene%20clip"
    );
  });
});
