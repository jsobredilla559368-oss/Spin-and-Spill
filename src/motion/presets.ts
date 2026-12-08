export const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_BOUNCE: [number, number, number, number] = [0.34, 1.56, 0.64, 1];

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 380,
  damping: 24
};

export const SPRING_BOUNCY = {
  type: "spring" as const,
  stiffness: 320,
  damping: 18
};

export const REDUCED_OPACITY_TRANSITION = {
  duration: 0.15,
  ease: "linear" as const
};

/**
 * Splits a question prompt into 2 to 4 balanced visual lines on word boundaries
 * so the question card can reveal text cleanly line by line.
 */
export function splitIntoLines(text: string, maxCharsPerLine = 36): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length <= 4) return [text.trim()];

  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxCharsPerLine && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);

  if (lines.length >= 2) {
    const lastWords = lines[lines.length - 1].split(" ");
    const prevWords = lines[lines.length - 2].split(" ");
    if (lastWords.length === 1 && prevWords.length > 2) {
      const moved = prevWords.pop()!;
      lines[lines.length - 2] = prevWords.join(" ");
      lines[lines.length - 1] = `${moved} ${lines[lines.length - 1]}`;
    }
  }
  return lines;
}
