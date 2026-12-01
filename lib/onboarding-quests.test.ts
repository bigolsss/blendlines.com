import { describe, expect, it } from "vitest";
import {
  ONBOARDING_QUESTS,
  TOTAL_ONBOARDING_POINTS,
  calculateOnboardingPoints,
  getCompletedQuestCount,
  getNextRank,
  getRankForPoints,
  normalizeQuestId,
} from "@/lib/onboarding-quests";

describe("onboarding quests gamification", () => {
  it("totals 500 XP across all quests", () => {
    expect(ONBOARDING_QUESTS.length).toBe(8);
    expect(TOTAL_ONBOARDING_POINTS).toBe(500);
  });

  it("maps legacy step IDs to unified quest IDs", () => {
    expect(normalizeQuestId("use_ai")).toBe("add_subtask");
    expect(normalizeQuestId("mark_client_visible")).toBe("client_workflow");
    expect(normalizeQuestId("request_client_input")).toBe("client_workflow");
    expect(normalizeQuestId("share_client_update")).toBe("client_workflow");
    expect(normalizeQuestId("save_account")).toBe("save_account");
    expect(normalizeQuestId("unknown_step")).toBeNull();
  });

  it("calculates XP and rank progression accurately", () => {
    expect(calculateOnboardingPoints({})).toBe(0);
    expect(getRankForPoints(0).title).toBe("Newcomer");
    expect(getNextRank(0)?.title).toBe("Organizer");

    const partial = { create_task: true, add_tag: true };
    expect(calculateOnboardingPoints(partial)).toBe(100);
    expect(getCompletedQuestCount(partial)).toBe(2);
    expect(getRankForPoints(100).title).toBe("Organizer");
    expect(getNextRank(100)?.title).toBe("Flow Builder");

    const full = Object.fromEntries(ONBOARDING_QUESTS.map((q) => [q.id, true]));
    expect(calculateOnboardingPoints(full)).toBe(500);
    expect(getRankForPoints(500).title).toBe("Board Master");
    expect(getNextRank(500)).toBeNull();
  });
});
