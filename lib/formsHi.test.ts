import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BRANCH_LABEL_HI, CATEGORY_LABEL_HI, FIELD_MESSAGE_HI, toHindiMessage } from "./formsHi";
import { BRANCH_OPTIONS } from "./formOptions";
import { CATEGORY_OPTIONS, applyFormSchema } from "./validation";
import {
  FORM_SEASON_NOTICE_HI,
  FORM_SEASON_NOTICE_SHORT_HI,
  OPEN_SESSION,
  SUCCESS_SEASON_NOTE_HI,
} from "./admissionSeason";

describe("Hindi form wording covers every option and message", () => {
  it("every public branch option has a Hindi label", () => {
    for (const b of BRANCH_OPTIONS) expect(BRANCH_LABEL_HI[b], b).toBeTruthy();
  });

  it("every category option has a Hindi label", () => {
    for (const c of CATEGORY_OPTIONS) expect(CATEGORY_LABEL_HI[c], c).toBeTruthy();
  });

  it("every validation message in lib/validation.ts has a Hindi version", () => {
    const src = readFileSync(join(__dirname, "validation.ts"), "utf8");
    const found = new Set<string>();
    for (const m of src.matchAll(/\.(?:min|max|regex|email|refine|length|nonempty)\((?:[^()"]|\([^()]*\))*?"([^"]+)"\s*\)/g)) found.add(m[1]);
    for (const m of src.matchAll(/message:\s*"([^"]+)"/g)) found.add(m[1]);
    expect(found.size).toBeGreaterThan(10);
    const missing = [...found].filter((m) => !FIELD_MESSAGE_HI[m]);
    expect(missing, "add these to FIELD_MESSAGE_HI in lib/formsHi.ts").toEqual([]);
  });

  it("the messages the enquiry form actually raises translate", () => {
    const r = applyFormSchema.safeParse({
      formType: "apply", name: "A", phone: "12345", email: "not-an-email",
      branch: "", category: "", board: "", marks: "abc", source: "",
      visit: "no", visitDate: "", consent: false, notes: "",
    });
    expect(r.success).toBe(false);
    const messages = r.success ? [] : r.error.issues.map((i) => i.message);
    expect(messages.length).toBeGreaterThan(2);
    for (const m of messages) expect(FIELD_MESSAGE_HI[m], `no Hindi for "${m}"`).toBeTruthy();
  });

  it("unknown messages fall back to a Hindi line, never English", () => {
    expect(toHindiMessage("Some new server error")).toMatch(/[ऀ-ॿ]/);
    expect(toHindiMessage(undefined)).toBeUndefined();
  });

  it("the Hindi season notices name the open session", () => {
    for (const s of [FORM_SEASON_NOTICE_HI, FORM_SEASON_NOTICE_SHORT_HI, SUCCESS_SEASON_NOTE_HI]) {
      expect(s).toContain(OPEN_SESSION);
      expect(s).not.toMatch(/January|February|March|April|May|June|July|August|September|October|November|December/);
    }
  });
});
