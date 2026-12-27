import { describe, it, expect } from "vitest";
import { BLOCKS, blocksBack, judgeArrivals } from "./crm-arrivals-verdict.mjs";

/**
 * These exist because the check cried wolf: it went red on 49 of its first 112
 * runs by comparing a half-finished day with full ones. An alarm nobody trusts
 * is how the 91-prefix bug survived, so both directions are pinned here — the
 * days it must stay quiet, and the outages it must never sleep through.
 */

/** Recent days as given (newest first), then `usual` a day further back. */
const history = (recent: number[], usual: number) => [
  ...recent,
  ...Array<number>(BLOCKS - recent.length).fill(usual),
];
const verdict = (recent: number[], usual: number) =>
  judgeArrivals(history(recent, usual)).verdict;

describe("judgeArrivals stays quiet", () => {
  it("on the false alarm of 26 December 2026", () => {
    // Nobody new since midnight UTC, which is all the old check looked at, but
    // three in the 24 hours before it ran. Rebuilt from that month's run logs.
    expect(verdict([3, 3, 5, 1, 4, 6, 4, 4, 2], 4)).toBe("ok");
  });

  it("on one thin day, including between normal ones", () => {
    expect(verdict([1], 4)).toBe("thin");
    expect(verdict([1, 4, 1], 4)).toBe("thin");
  });

  it("at exactly 40% of normal", () => {
    expect(verdict([2], 5)).toBe("ok");
    expect(verdict([1], 5)).toBe("thin");
  });

  it("on a lone empty day in a week that already had one", () => {
    expect(verdict([0, 4, 4, 0], 4)).toBe("thin");
  });

  it("when too few enquire to tell a fault from luck, without calling it healthy", () => {
    for (const recent of [[0], [0, 0], [1, 1]]) {
      expect(verdict(recent, 2), `${recent}`).toBe("too-few");
    }
  });
});

describe("judgeArrivals rings", () => {
  it("on the first empty day, and every day the silence lasts", () => {
    // Day 3 is the one to watch: by then the outage has dragged the trailing
    // average of a 4-a-day week under MIN_BASELINE.
    for (let days = 1; days <= 7; days++) {
      expect(verdict(Array(days).fill(0), 4), `day ${days}`).toBe("alarm");
    }
  });

  it("on two empty days running even if the week before had one", () => {
    expect(verdict([0, 0, 4, 4, 0], 4)).toBe("alarm");
  });

  it("on two thin days running", () => {
    expect(verdict([1, 1], 4)).toBe("alarm");
    expect(verdict([5, 4], 20)).toBe("alarm");
  });
});

it("refuses a short history instead of calling it healthy", () => {
  expect(() => judgeArrivals([4, 4, 4])).toThrow(/expected 14/);
});

describe("blocksBack", () => {
  it.each([
    ["half-way through the UTC day (the false alarm)", "2026-12-26T11:23:34Z"],
    ["a run delayed past midnight UTC", "2026-12-16T00:52:34Z"],
  ])("gives whole days with no gap or overlap: %s", (_, startedAt) => {
    const now = new Date(startedAt);
    const blocks = blocksBack(now);
    expect(blocks).toHaveLength(BLOCKS);
    expect(blocks[0].until).toEqual(now);
    blocks.forEach((block, i) => {
      expect(+block.until - +block.since).toBe(24 * 60 * 60 * 1000);
      if (i > 0) expect(block.until).toEqual(blocks[i - 1].since);
    });
  });
});
