"use client";

import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Card className="mx-auto max-w-lg p-8 text-center">
      <p className="text-5xl font-extrabold text-brand-dark">Oops</p>
      <h1 className="mt-2 text-xl font-bold text-gray-900">Something went wrong.</h1>
      <p className="mt-1 text-gray-600">Try again. If it keeps happening, come back in a minute.</p>
      <div className="mt-5 flex justify-center gap-2">
        <Button onClick={reset}>Try again</Button>
        <ButtonLink href="/" variant="secondary">Back home</ButtonLink>
      </div>
    </Card>
  );
}
