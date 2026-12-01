export type OnboardingQuestId =
  | "create_task"
  | "add_tag"
  | "use_filters"
  | "move_task"
  | "add_subtask"
  | "complete_task"
  | "client_workflow"
  | "save_account";

export interface OnboardingQuest {
  id: OnboardingQuestId;
  label: string;
  description: string;
  points: number;
  category: "basics" | "workflow" | "clients" | "account";
  actionLabel?: string;
}

export interface OnboardingRank {
  id: string;
  title: string;
  minPoints: number;
  maxPoints: number | null;
}

export const ONBOARDING_STORAGE_VERSION = "20261201-quests-v1";
export const ONBOARDING_PROGRESS_KEY = `blendlines-quests-${ONBOARDING_STORAGE_VERSION}`;
export const ONBOARDING_DISMISSED_KEY = `blendlines-quests-dismissed-${ONBOARDING_STORAGE_VERSION}`;
export const LEGACY_ONBOARDING_PROGRESS_KEY = "onboarding-progress-20260429-client-workflow";

export const ONBOARDING_QUESTS: OnboardingQuest[] = [
  {
    id: "create_task",
    label: "Capture your first task",
    description: "Tap + New Task (or the + button on mobile) to put something on your board.",
    points: 50,
    category: "basics",
  },
  {
    id: "add_tag",
    label: "Color-code by client or project",
    description: "Tap the tag pill on any card to assign Personal, Job 1, or a custom label.",
    points: 50,
    category: "basics",
  },
  {
    id: "use_filters",
    label: "Focus with project filters",
    description: "Tap any filter pill above the board to narrow down to one client or project.",
    points: 50,
    category: "basics",
  },
  {
    id: "move_task",
    label: "Move work forward",
    description: "Drag a card across columns on desktop, or open the card menu (•••) to Move it on mobile.",
    points: 75,
    category: "workflow",
  },
  {
    id: "add_subtask",
    label: "Break a task into steps",
    description: "Tap + Sub on a card or try AI task breakdown from the card options menu.",
    points: 75,
    category: "workflow",
  },
  {
    id: "complete_task",
    label: "Ship something to Done",
    description: "Move any task into Done to celebrate a completed win.",
    points: 75,
    category: "workflow",
  },
  {
    id: "client_workflow",
    label: "Prep a client update",
    description: "Mark a task Client Visible or open Share Client Update to preview a status page.",
    points: 50,
    category: "clients",
  },
  {
    id: "save_account",
    label: "Save your board with Google",
    description: "Sign in with Google so your tasks, tags, and updates sync across all devices.",
    points: 75,
    category: "account",
    actionLabel: "Sign in with Google",
  },
];

export const ONBOARDING_RANKS: OnboardingRank[] = [
  { id: "newcomer", title: "Newcomer", minPoints: 0, maxPoints: 99 },
  { id: "organizer", title: "Organizer", minPoints: 100, maxPoints: 224 },
  { id: "flow-builder", title: "Flow Builder", minPoints: 225, maxPoints: 374 },
  { id: "client-pro", title: "Client Pro", minPoints: 375, maxPoints: 499 },
  { id: "board-master", title: "Board Master", minPoints: 500, maxPoints: null },
];

export const TOTAL_ONBOARDING_POINTS = ONBOARDING_QUESTS.reduce(
  (sum, quest) => sum + quest.points,
  0
);

// Map legacy step IDs from older code paths onto the unified quest IDs
const LEGACY_STEP_MAP: Record<string, OnboardingQuestId> = {
  create_task: "create_task",
  add_tag: "add_tag",
  use_filters: "use_filters",
  move_task: "move_task",
  add_subtask: "add_subtask",
  use_ai: "add_subtask",
  complete_task: "complete_task",
  mark_client_visible: "client_workflow",
  request_client_input: "client_workflow",
  share_client_update: "client_workflow",
  client_workflow: "client_workflow",
  save_account: "save_account",
};

export function normalizeQuestId(stepId: string): OnboardingQuestId | null {
  return LEGACY_STEP_MAP[stepId] ?? null;
}

export function getQuestById(questId: OnboardingQuestId): OnboardingQuest | undefined {
  return ONBOARDING_QUESTS.find((q) => q.id === questId);
}

export function calculateOnboardingPoints(
  completedMap: Partial<Record<OnboardingQuestId, boolean>>
): number {
  return ONBOARDING_QUESTS.reduce(
    (sum, quest) => (completedMap[quest.id] ? sum + quest.points : sum),
    0
  );
}

export function getRankForPoints(points: number): OnboardingRank {
  let matched = ONBOARDING_RANKS[0];
  for (const rank of ONBOARDING_RANKS) {
    if (points >= rank.minPoints) {
      matched = rank;
    }
  }
  return matched;
}

export function getNextRank(points: number): OnboardingRank | null {
  return ONBOARDING_RANKS.find((rank) => rank.minPoints > points) ?? null;
}

export function getCompletedQuestCount(
  completedMap: Partial<Record<OnboardingQuestId, boolean>>
): number {
  return ONBOARDING_QUESTS.filter((quest) => Boolean(completedMap[quest.id])).length;
}

export function loadSavedQuestProgress(): Partial<Record<OnboardingQuestId, boolean>> {
  if (typeof window === "undefined") return {};

  try {
    const raw = window.localStorage.getItem(ONBOARDING_PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const result: Partial<Record<OnboardingQuestId, boolean>> = {};
      for (const [key, value] of Object.entries(parsed)) {
        const normalized = normalizeQuestId(key);
        if (normalized && value === true) {
          result[normalized] = true;
        }
      }
      return result;
    }

    // Migrate from legacy onboarding progress if present
    const legacyRaw = window.localStorage.getItem(LEGACY_ONBOARDING_PROGRESS_KEY);
    if (legacyRaw) {
      const parsed = JSON.parse(legacyRaw) as Record<string, unknown>;
      const migrated: Partial<Record<OnboardingQuestId, boolean>> = {};
      for (const [key, value] of Object.entries(parsed)) {
        const normalized = normalizeQuestId(key);
        if (normalized && value === true) {
          migrated[normalized] = true;
        }
      }
      window.localStorage.setItem(ONBOARDING_PROGRESS_KEY, JSON.stringify(migrated));
      return migrated;
    }
  } catch {
    // Ignore storage read errors
  }

  return {};
}

export function saveQuestProgress(
  completedMap: Partial<Record<OnboardingQuestId, boolean>>
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ONBOARDING_PROGRESS_KEY, JSON.stringify(completedMap));
  } catch {
    // Ignore storage quota errors
  }
}

export function emitCompleteOnboardingQuest(stepId: string): void {
  if (typeof window === "undefined") return;
  if (window.markOnboardingComplete) {
    window.markOnboardingComplete(stepId);
    return;
  }
  window.dispatchEvent(
    new CustomEvent("blendlines:complete-quest", { detail: { stepId } })
  );
}

export function openOnboardingQuestsPanel(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("blendlines:open-quests"));
}
