/** Relative luminance (WCAG) of a #rrggbb color. */
export function luminance(hex: string): number {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(full.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Text color (white or near-black) with the best contrast on `bg`. */
export function readableOn(bg: string): string {
  const L = luminance(bg);
  // contrast with white vs. with #111827 (L ~ 0.009)
  const white = 1.05 / (L + 0.05);
  const dark = (L + 0.05) / 0.059;
  return white >= dark ? "#ffffff" : "#111827";
}
