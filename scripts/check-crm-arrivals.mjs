/**
 * Daily check: are website enquiries still arriving in the Sampark CRM?
 *
 * WHAT THIS IS
 *   A one-sided ANOMALY check, not a two-sided reconciliation, and the
 *   difference matters. It reads how many leads ARRIVED (the CRM's own count)
 *   and compares the last 24 hours against the week before. It cannot compare
 *   that with how many were SENT, because the BIPE backend's submission counts
 *   sit behind an OTP-to-a-phone login that no scheduled job can complete. See
 *   the note at the bottom for what would make it two-sided.
 *
 * WHY IT EXISTS
 *   Until 2026-09-06 the CRM webhook was write-only, so nothing anywhere could
 *   tell whether a lead the website believed it sent had actually landed. A bug
 *   that mangled mobiles beginning 91 dropped those students silently for an
 *   unknown length of time — they saw a success screen, and no counsellor ever
 *   saw them. This is the alarm that would have caught it going quiet.
 *
 * WHAT IT CATCHES
 *   - Nothing arrived in 24 hours, after a week with traffic      → outage
 *   - Two days running far below the week before                  → partial loss
 *   Both are the shape the 91-bug had: not an error, just fewer than there
 *   should be, with nothing complaining. The rules and their numbers live in
 *   crm-arrivals-verdict.mjs.
 *
 * WHY "THE LAST 24 HOURS" AND NOT "TODAY"
 *   Until 27 Dec 2026 it compared today so far with full days. GitHub starts
 *   the run hours after the time asked for (usually about six, once twenty), so
 *   "today" was about half a day, and 49 of the first 112 runs went red. The
 *   last 24 hours are a full day whenever the run starts, and they still sit
 *   inside the day or so that Vercel keeps the logs which explain a red run.
 *
 * WHAT IT DOES NOT CATCH
 *   Repeat enquirers. The CRM counts new people only: someone it already holds
 *   who sends a form again is delivered (created=false) but adds nothing here,
 *   so a day of repeats alone reads as empty.
 *
 *   A genuinely quiet day. Enquiry volume is seasonal and weekday-shaped, so a
 *   real drop and a slow Sunday look identical from one side. The thresholds
 *   are deliberately loose: this is a smoke alarm, not an audit, and a check
 *   that cries wolf gets muted and then ignored — which is exactly how the
 *   original bug survived. The price is that a partial loss usually shows on
 *   the second day, and at a few enquiries a day may not show at all.
 *
 *   Nor a pipeline that has ALREADY been dark for two weeks: there is no
 *   baseline left to fall from, so silence reads the same as no traffic. This
 *   catches the transition into failure, not a failure it was never running
 *   for. First run after a long quiet spell is uninformative by nature.
 *
 * ENV
 *   BIPE_CRM_COUNT_URL   full URL of the count endpoint, e.g.
 *                        https://crm-backend.bitevns.org/api/v1/integrations/bite-leads/count/
 *   BIPE_CRM_API_KEY     the same shared secret the site already uses to forward leads
 *   BIPE_CRM_COLLEGE     defaults to "BIPE"
 *
 * Exits 1 on an anomaly or a hard failure, so the workflow goes red and GitHub
 * emails whoever last edited its schedule. Exit 0 means nothing to act on; the
 * log says whether that is healthy, one thin day, or too quiet to judge.
 */

import { blocksBack, judgeArrivals } from "./crm-arrivals-verdict.mjs";

const COUNT_URL = (process.env.BIPE_CRM_COUNT_URL || "").trim();
const API_KEY = (process.env.BIPE_CRM_API_KEY || "").trim();
const COLLEGE = (process.env.BIPE_CRM_COLLEGE || "BIPE").trim();

if (!COUNT_URL || !API_KEY) {
  console.error(
    `FAIL  configuration missing — BIPE_CRM_COUNT_URL=${COUNT_URL ? "set" : "MISSING"} ` +
      `BIPE_CRM_API_KEY=${API_KEY ? "set" : "MISSING"}`,
  );
  process.exit(1);
}

async function countBetween(since, until) {
  const url = new URL(COUNT_URL);
  url.searchParams.set("college", COLLEGE);
  url.searchParams.set("since", since.toISOString());
  url.searchParams.set("until", until.toISOString());

  const res = await fetch(url, {
    headers: { "X-API-Key": API_KEY },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) {
    throw new Error(`count endpoint returned HTTP ${res.status}`);
  }
  const body = await res.json();
  if (typeof body?.count !== "number") {
    throw new Error(`count endpoint returned no count: ${JSON.stringify(body).slice(0, 200)}`);
  }
  return body.count;
}

/** "2026-12-26 16:53" on an Indian clock, which has no daylight saving. */
const ist = (d) =>
  new Date(d.getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 16).replace("T", " ");

try {
  const blocks = blocksBack(new Date());
  const counts = [];
  for (const { since, until } of blocks) counts.push(await countBetween(since, until));

  console.log(`Sampark arrivals — NEW ${COLLEGE} website enquirers in the 24 hours up to each time (IST)`);
  console.log("Repeat enquirers are not counted: a form from someone already in the CRM adds nothing here.\n");
  for (let i = blocks.length - 1; i >= 0; i--) {
    const bar = "▇".repeat(Math.min(40, counts[i]));
    console.log(
      `  ${ist(blocks[i].until)}  ${String(counts[i]).padStart(4)}  ${bar}${i === 0 ? "   <- last 24 hours" : ""}`,
    );
  }

  const { verdict, reason } = judgeArrivals(counts);
  if (verdict === "alarm") {
    console.error(`\nANOMALY  ${reason}.`);
    console.error(
      "\nThis measures what ARRIVED, so it cannot say where a lead was lost. Repeat enquirers are" +
        "\nnot counted, so it may be no loss at all. Vercel keeps logs for about a day: check soon, in order:",
    );
    console.error("  1. Vercel logs for [crm-forward] LEAD NOT DELIVERED — the site knows it failed");
    console.error("  2. Vercel logs for [crm-forward] DELIVERED — the site is still sending;");
    console.error("     created=false on a line is a repeat enquirer, delivered but not counted above");
    console.error("  3. Whether it is simply a quiet day (holiday, off-season, weekend)");
    process.exit(1);
  }

  const heading = { ok: "OK", thin: "OK, WATCH", "too-few": "NOT JUDGED" }[verdict];
  console.log(`\n${heading}  ${reason}.`);
  process.exit(0);
} catch (err) {
  // A failure to CHECK is not a failure of the pipeline, and saying so stops
  // someone reading a broken checker as a broken CRM.
  console.error(`\nFAIL  could not complete the check: ${err.message}`);
  console.error("The CRM may be perfectly healthy — this says the check did not run.");
  process.exit(1);
}

/*
 * TO MAKE THIS A REAL RECONCILIATION
 *
 * It needs the SENT number as well, and today that is unreachable: the BIPE
 * backend's submission counts are behind /submissions/summary/, which requires
 * a JWT minted from an OTP sent to a phone. A scheduled job cannot log in.
 *
 * The smallest unlock is a token-readable count on the BIPE backend, mirroring
 * what the CRM now exposes — authenticated with the ingest token the site
 * already holds. Then this script fetches both numbers and subtracts them, and
 * "42 sent, 41 arrived" becomes a fact rather than an inference.
 */
