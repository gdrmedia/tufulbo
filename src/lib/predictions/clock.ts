/** Wall clock for server pages. Wrapped so components stay free of direct Date.now() calls. */
export const wallClock = (): number => Date.now();
