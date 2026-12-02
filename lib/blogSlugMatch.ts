/**
 * "Did you mean" for blog addresses.
 *
 * Google's AI answers (AI Overviews / AI Mode) cite garbled versions of our
 * blog URLs. Search Console's AI-features report for Sep–Nov 2026 listed 99
 * such paths: transliteration noise like /blog/polytechnic-kya-hai-oxid-kaise-kare
 * (492 impressions), case changes like /blog/Polytechnic-Kya-Hai-aur-Kaise-Kare,
 * Hindi or other scripts in the middle of the slug, or invented longer slugs
 * like /blog/government-jobs-after-polytechnic-diploma-2026-exam-pipeline-for-up-bihar.
 * Every one of them returned 404, so a reader who clicked the AI answer hit a
 * dead end.
 *
 * `closestBlogSlug` scores an unknown slug against the real ones by word
 * overlap (with typo tolerance per word) and returns the best match only when
 * it is clearly close; the blog page then sends a permanent redirect. Anything
 * not clearly close — or a tie between two posts — returns null and stays 404,
 * so unrelated junk never lands on a random article.
 *
 * Tests: lib/blogSlugMatch.test.ts (uses the real Search Console list).
 */

/** Common Hindi words AI answers sometimes leave in Devanagari mid-slug. */
const HINDI_WORDS: ReadonlyArray<readonly [string, string]> = [
  ["पॉलिटेक्निक", "polytechnic"],
  ["क्या", "kya"],
  ["और", "aur"],
  ["कैसे", "kaise"],
  ["करें", "kare"],
  ["करे", "kare"],
  ["है", "hai"],
];

/** Below this score the best guess is not trusted (0–1 scale). */
const MIN_SCORE = 0.5;
/** The winner must beat the runner-up by this much, or it is a tie. */
const MIN_MARGIN = 0.05;
/** Bound the work on hostile input; real slugs are well under both. */
const MAX_INPUT_LENGTH = 300;
const MAX_TOKENS = 30;

/** Split a raw (possibly URL-encoded, any-case) slug into lowercase ASCII words. */
export function slugTokens(raw: string): string[] {
  let s = raw.slice(0, MAX_INPUT_LENGTH);
  try {
    s = decodeURIComponent(s);
  } catch {
    // Malformed %-escape: score the raw text instead.
  }
  s = s.toLowerCase();
  for (const [hindi, latin] of HINDI_WORDS) s = s.split(hindi).join(`-${latin}-`);
  return s.split(/[^a-z0-9]+/).filter(Boolean).slice(0, MAX_TOKENS);
}

function levenshtein(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    prev = cur;
  }
  return prev[b.length];
}

/** 1 for the same word, partial credit for a close typo, 0 otherwise. */
function wordSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  // Numbers must match exactly: 2025 is not a typo of 2026.
  if (/^\d+$/.test(a) || /^\d+$/.test(b)) return 0;
  const sim = 1 - levenshtein(a, b) / Math.max(a.length, b.length);
  return sim >= 0.6 ? sim : 0;
}

/** Share of `from` words that have a match somewhere in `to`. */
function coverage(from: string[], to: string[]): number {
  if (from.length === 0) return 0;
  let total = 0;
  for (const word of from) {
    let best = 0;
    for (const other of to) best = Math.max(best, wordSimilarity(word, other));
    total += best;
  }
  return total / from.length;
}

/**
 * The real slug an unknown slug most likely meant, or null when no post is
 * clearly the one. Never returns `raw` itself unless it is already a real
 * slug in a different case or encoding.
 */
export function closestBlogSlug(raw: string, slugs: readonly string[]): string | null {
  const asked = slugTokens(raw);
  if (asked.length === 0) return null;

  const scored = slugs
    .map((slug) => {
      const words = slug.split("-");
      const precision = coverage(asked, words); // how much of the request this post explains
      const recall = coverage(words, asked); // how much of this post's slug the request contains
      const score =
        precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);
      return { slug, score };
    })
    .sort((a, b) => b.score - a.score);

  const [best, runnerUp] = scored;
  if (!best || best.score < MIN_SCORE) return null;
  if (runnerUp && best.score - runnerUp.score < MIN_MARGIN) return null;
  return best.slug;
}
