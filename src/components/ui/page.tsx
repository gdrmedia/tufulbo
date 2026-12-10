import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

export function PageHeader({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h1>
        {text ? <p className="mt-1 text-gray-600">{text}</p> : null}
      </div>
      {action}
    </div>
  );
}

/** Temporary page body. Feature agents replace it. */
export function Placeholder({ title, text, route }: { title: string; text: string; route: string }) {
  return (
    <>
      <PageHeader title={title} text={text} />
      <Card className="p-6">
        <p className="text-sm text-gray-500">
          Placeholder for <code className="rounded bg-gray-100 px-1.5 py-0.5">{route}</code>. A feature agent builds
          this page.
        </p>
      </Card>
    </>
  );
}
