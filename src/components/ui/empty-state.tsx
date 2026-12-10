import type { ReactNode } from "react";

export function EmptyState({
  title,
  text,
  icon,
  action,
}: {
  title: string;
  text?: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-gray-300 bg-white px-6 py-10 text-center">
      {icon ? <div className="text-gray-400 [&>svg]:size-8">{icon}</div> : null}
      <p className="font-semibold text-gray-900">{title}</p>
      {text ? <p className="max-w-sm text-sm text-gray-500">{text}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
