export const FORMATS = ["5v5", "6v6", "7v7", "8v8", "11v11"] as const;

export const SKILLS = [
  { value: "all", label: "Any level" },
  { value: "beginner", label: "Casual" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Competitive" },
] as const;

export const DURATIONS = [60, 90, 120] as const;

export function skillLabel(v: string): string {
  return SKILLS.find((s) => s.value === v)?.label ?? v;
}

export const WHEN_FILTERS = [
  { value: "all", label: "All" },
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
] as const;

export type WhenFilter = (typeof WHEN_FILTERS)[number]["value"];
