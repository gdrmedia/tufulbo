export const CATEGORIES = [
  { value: "cleats", label: "Cleats" },
  { value: "jerseys", label: "Jerseys" },
  { value: "balls", label: "Balls" },
  { value: "gloves", label: "Gloves" },
  { value: "other", label: "Other" },
] as const;

export const CONDITIONS = [
  { value: "new", label: "New" },
  { value: "like_new", label: "Like new" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
] as const;

export type Category = (typeof CATEGORIES)[number]["value"];

export const categoryLabel = (v: string) => CATEGORIES.find((c) => c.value === v)?.label ?? v;
export const conditionLabel = (v: string) => CONDITIONS.find((c) => c.value === v)?.label ?? v;

export const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
] as const;
