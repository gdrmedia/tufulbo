import clsx from "clsx";
import { initials } from "@/lib/format";
import { readableOn } from "./color";

const sizes = {
  xs: "size-6 text-[10px]",
  stack: "size-7 text-[11px]",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-14 text-lg",
} as const;

export type AvatarUser = { displayName: string; avatarColor: string };

/** Avatar: initials on the user's color. */
export function Avatar({
  user,
  size = "sm",
  className,
  ring,
  style,
}: {
  user: AvatarUser;
  size?: keyof typeof sizes;
  className?: string;
  ring?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <span
      title={user.displayName}
      aria-label={user.displayName}
      className={clsx(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none",
        sizes[size],
        ring && "ring-2 ring-white",
        className,
      )}
      style={{ backgroundColor: user.avatarColor, color: readableOn(user.avatarColor), ...style }}
    >
      {initials(user.displayName)}
    </span>
  );
}

/** Overlapping avatars with a "+N" count when there are more than `max`. */
export function AvatarStack({
  users,
  max = 3,
  total,
  size = "stack",
}: {
  users: AvatarUser[];
  max?: number;
  /** Total people, if the list is shorter than the real count. */
  total?: number;
  size?: keyof typeof sizes;
}) {
  const shown = users.slice(0, max);
  const extra = (total ?? users.length) - shown.length;
  return (
    <div className="flex items-center">
      <div className="flex -space-x-1">
        {shown.map((u, i) => (
          <Avatar key={`${u.displayName}-${i}`} user={u} size={size} ring className="relative" style={{ zIndex: shown.length - i }} />
        ))}
      </div>
      {extra > 0 ? <span className="ml-2 text-sm font-medium text-gray-600">+{extra}</span> : null}
    </div>
  );
}
