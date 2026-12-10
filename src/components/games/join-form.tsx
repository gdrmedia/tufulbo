"use client";

import { useFormStatus } from "react-dom";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { joinGame, leaveGame } from "@/lib/games/actions";
import type { GameSummary } from "@/lib/games/queries";

function Submit({
  idle,
  busy,
  size,
  variant,
  className,
}: {
  idle: string;
  busy: string;
  size: "sm" | "md" | "lg";
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size={size} variant={variant} className={className} disabled={pending} aria-busy={pending}>
      {pending ? busy : idle}
    </Button>
  );
}

/** Join / Leave / Full state for a game. */
export function JoinForm({
  game,
  userId,
  size = "md",
  className,
  ended = false,
}: {
  game: Pick<GameSummary, "id" | "count" | "capacity" | "memberIds" | "hostId">;
  userId?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Set by the server for games that are over. */
  ended?: boolean;
}) {
  if (ended) return <span className="text-sm font-medium text-gray-600">This game has ended.</span>;
  const joined = !!userId && game.memberIds.includes(userId);
  const full = game.count >= game.capacity;
  if (joined) {
    const youreIn = (
      <span className="inline-flex h-8 items-center gap-1 rounded-full bg-green-100 px-3 text-sm font-semibold text-green-800">
        <Check className="size-4" aria-hidden="true" /> You&apos;re in
      </span>
    );
    if (game.hostId === userId) {
      return (
        <span className="inline-flex items-center gap-2">
          {youreIn}
          <span className="text-sm text-gray-600">You host this game</span>
        </span>
      );
    }
    return (
      <form action={leaveGame.bind(null, game.id)} className="inline-flex items-center gap-2">
        {youreIn}
        <Submit idle="Leave game" busy="Leaving..." size="sm" variant="ghost" className={className} />
      </form>
    );
  }
  if (full) {
    return (
      <Button size={size} variant="secondary" disabled className={className}>
        Game full
      </Button>
    );
  }
  return (
    <form action={joinGame.bind(null, game.id)}>
      <Submit idle="Join Game" busy="Joining..." size={size} className={className} />
    </form>
  );
}
