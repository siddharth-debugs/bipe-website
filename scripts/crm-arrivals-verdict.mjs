/**
 * The decision behind check-crm-arrivals.mjs: given how many new enquirers
 * arrived in each recent 24-hour block, is that worth going red for?
 *
 * Kept apart from the network and the clock so the test beside it can try
 * every case, including the ones nobody should cause on the live CRM. Plain
 * .mjs because the workflow runs it on bare Node, with no install step.
 */

/** Days of history a day is compared against. */
export const TRAILING_DAYS = 7;
/** Below this many new enquirers a day, ratios are noise: do not judge. */
export const MIN_BASELINE = 3;
/** A day under this share of the week before it is "thin". */
export const DROP_RATIO = 0.4;
/**
 * Thin days in a row before the check goes red. Set to 1 to ring on the first.
 *
 * One is not enough. At an average of 4 a day, luck alone gives a day of 0 or 1
 * about once in 11 days, but two running only about once in four months.
 * Replayed over the 88 days to 25 Dec 2026, ringing on one thin day went red 16
 * times and ringing on two went red 5 times. An EMPTY day does not wait for a
 * second one; see judgeArrivals.
 */
export const THIN_DAYS_TO_ALARM = 2;

/** Blocks to fetch: up to a week of silence, plus the week before it began. */
export const BLOCKS = TRAILING_DAYS * 2;

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Whole 24-hour blocks counted back from `now`, newest first.
 *
 * Every block is a full day whatever time GitHub starts the run, so half a day
 * is never compared with whole ones.
 *
 * @param {Date} now
 * @returns {{ since: Date, until: Date }[]}
 */
export function blocksBack(now) {
  return Array.from({ length: BLOCKS }, (_, i) => ({
    since: new Date(now.getTime() - (i + 1) * DAY_MS),
    until: new Date(now.getTime() - i * DAY_MS),
  }));
}

const mean = (counts) => counts.reduce((sum, n) => sum + n, 0) / counts.length;

/**
 * Only an "alarm" should turn the run red.
 *
 * @param {number[]} counts new enquirers per 24-hour block, newest first
 * @returns {{ verdict: "alarm" | "thin" | "too-few" | "ok", reason: string }}
 */
export function judgeArrivals(counts) {
  if (counts.length !== BLOCKS) {
    throw new Error(`expected ${BLOCKS} daily counts, got ${counts.length}`);
  }

  // Nothing at all. Compared with the days before the silence BEGAN, because an
  // outage drags down its own trailing average: at 4 a day, the third silent
  // day would slip under MIN_BASELINE and go green in the middle of the outage.
  const silentDays = counts.findIndex((n) => n > 0); // -1: every block is empty
  if (silentDays > 0) {
    const before = counts.slice(silentDays, silentDays + TRAILING_DAYS);
    // One empty day means something only where empty days are not the usual
    // shape. Two running mean something either way.
    const unusual = silentDays > 1 || !before.includes(0);
    if (unusual && mean(before) >= MIN_BASELINE) {
      const howLong =
        silentDays > 1
          ? `for ${silentDays} days running`
          : `in the last 24 hours, the first empty day in ${before.length + 1}`;
      return {
        verdict: "alarm",
        reason: `no new enquirer has arrived ${howLong}; the days before averaged ${mean(before).toFixed(1)}`,
      };
    }
  }

  // Far fewer than usual, each day against its own week before.
  const averageBefore = (i) => mean(counts.slice(i + 1, i + 1 + TRAILING_DAYS));
  const isThin = (i) =>
    averageBefore(i) >= MIN_BASELINE && counts[i] < averageBefore(i) * DROP_RATIO;

  const average = averageBefore(0);
  const recent = counts.slice(0, THIN_DAYS_TO_ALARM);
  if (recent.every((_, i) => isThin(i))) {
    return {
      verdict: "alarm",
      reason:
        `new enquirers have been thin for ${recent.length} days running (${recent.join(" and ")}, newest first), ` +
        `each under ${Math.round(DROP_RATIO * 100)}% of normal; the week before averaged ${average.toFixed(1)} a day`,
    };
  }

  const comparison = `${counts[0]} in the last 24 hours, against an average of ${average.toFixed(1)} a day in the week before`;
  if (isThin(0)) {
    return {
      verdict: "thin",
      reason: `${comparison}. One thin day is ordinary luck, so this stays green; a second one running turns it red`,
    };
  }
  // Nothing to compare with, which is not the same as healthy.
  if (average < MIN_BASELINE) {
    return {
      verdict: "too-few",
      reason: `${comparison}. Under ${MIN_BASELINE} a day, a fault and a quiet spell look the same, so this was not judged`,
    };
  }
  return { verdict: "ok", reason: comparison };
}
