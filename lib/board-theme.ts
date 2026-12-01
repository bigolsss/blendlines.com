import type { TagConfigMap } from "@/types/task";

const BRAND_TAG_COLORS = {
  personal: "#8b5cf6",
  job1: "#0ea5e9",
  job2: "#10b981",
  job3: "#f59e0b",
  other: "#64748b",
} as const;

const CSS_VARIABLE_COLOR_MAP: Record<string, string> = {
  "var(--chart-1)": BRAND_TAG_COLORS.personal,
  "var(--chart-2)": BRAND_TAG_COLORS.job1,
  "var(--chart-3)": BRAND_TAG_COLORS.job2,
  "var(--chart-4)": BRAND_TAG_COLORS.job3,
  "var(--chart-5)": BRAND_TAG_COLORS.other,
};

export function buildDefaultTagConfig(): TagConfigMap {
  return {
    personal: {
      label: "Personal",
      color: BRAND_TAG_COLORS.personal,
      textColor: "text-white",
      bgColor: BRAND_TAG_COLORS.personal,
    },
    job1: {
      label: "Job 1",
      color: BRAND_TAG_COLORS.job1,
      textColor: "text-white",
      bgColor: BRAND_TAG_COLORS.job1,
    },
    job2: {
      label: "Job 2",
      color: BRAND_TAG_COLORS.job2,
      textColor: "text-white",
      bgColor: BRAND_TAG_COLORS.job2,
    },
    job3: {
      label: "Job 3",
      color: BRAND_TAG_COLORS.job3,
      textColor: "text-white",
      bgColor: BRAND_TAG_COLORS.job3,
    },
  };
}

export function normalizeTagConfig(tagConfig: TagConfigMap): TagConfigMap {
  const normalized: TagConfigMap = {};

  for (const [key, config] of Object.entries(tagConfig)) {
    const color = config?.color || BRAND_TAG_COLORS.other;
    const normalizedColor = color.startsWith("#")
      ? color
      : CSS_VARIABLE_COLOR_MAP[color] || BRAND_TAG_COLORS.other;

    normalized[key] = {
      ...config,
      color: normalizedColor,
      bgColor: normalizedColor,
    };
  }

  return normalized;
}

export function resolveTagColor(tagKey?: string | null, tagConfig?: TagConfigMap) {
  if (tagKey && tagConfig?.[tagKey]?.color) {
    const color = tagConfig[tagKey].color;
    return color.startsWith("#")
      ? color
      : CSS_VARIABLE_COLOR_MAP[color] || color;
  }

  if (!tagKey) return BRAND_TAG_COLORS.other;

  return BRAND_TAG_COLORS[tagKey as keyof typeof BRAND_TAG_COLORS] || BRAND_TAG_COLORS.other;
}

export function getColumnAccent(columnId: "tasks" | "waiting" | "doing" | "done") {
  switch (columnId) {
    case "tasks":
      return "var(--brand)";
    case "waiting":
      return "var(--chart-1)";
    case "doing":
      return "var(--chart-5)";
    case "done":
      return "var(--chart-3)";
    default:
      return "var(--border)";
  }
}
