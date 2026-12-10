// Client-safe shape of a match's live state (JSON from /api/matches/live).
import { isLocked, simulate, type MatchStatus, type Side, type SimMatch } from "./sim";

export type LiveGoal = { side: Side; label: string };

export type LiveState = {
  id: string;
  status: MatchStatus;
  minute: number;
  label: string;
  homeScore: number;
  awayScore: number;
  locked: boolean;
  events: LiveGoal[];
  /** ms timestamp the state was computed for. */
  asOf: number;
};

export function liveStateOf(m: SimMatch & { id: string }, now: number): LiveState {
  const s = simulate(m, now);
  return {
    id: m.id,
    status: s.status,
    minute: s.minute,
    label: s.label,
    homeScore: s.homeScore,
    awayScore: s.awayScore,
    locked: isLocked(s),
    events: s.events.map((g) => ({ side: g.side, label: g.label })),
    asOf: now,
  };
}
