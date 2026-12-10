"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { deleteListing, markSold } from "@/lib/marketplace/actions";

export function OwnerActions({ id, sold }: { id: string; sold: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" disabled={pending} onClick={() => start(() => markSold(id, !sold))}>
        {sold ? "Mark as available" : "Mark as sold"}
      </Button>
      <Button
        variant="danger"
        disabled={pending}
        onClick={() => {
          if (window.confirm("Delete this listing?")) start(() => deleteListing(id));
        }}
      >
        Delete
      </Button>
    </div>
  );
}
