import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <Card className="mx-auto max-w-lg p-8 text-center">
      <p className="text-5xl font-extrabold text-brand-dark">404</p>
      <h1 className="mt-2 text-xl font-bold text-gray-900">Offside. Page not found.</h1>
      <p className="mt-1 text-gray-600">That page does not exist or was moved.</p>
      <div className="mt-5 flex justify-center gap-2">
        <ButtonLink href="/">Back home</ButtonLink>
        <ButtonLink href="/games" variant="secondary">Find a game</ButtonLink>
      </div>
    </Card>
  );
}
