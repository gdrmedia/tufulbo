"use client";

import { useActionState } from "react";
import { signIn, type SignInState } from "@/lib/session-actions";
import { CITIES } from "@/lib/cities";
import { Card, CardBody } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import { BallIcon } from "@/components/ui/logo";

export function SignInForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, undefined);
  return (
    <Card>
      <CardBody className="space-y-5 pt-6">
        <div className="flex items-center gap-3">
          <BallIcon className="size-10" />
          <div>
            <h1 className="text-xl font-bold text-gray-900">Sign in to TuFulbo</h1>
            <p className="text-sm text-gray-600">Pick a name and a city. It takes 5 seconds.</p>
          </div>
        </div>
        <form action={action} className="space-y-4">
          <input type="hidden" name="next" value={next} />
          <Field label="Display name" htmlFor="displayName">
            <Input id="displayName" name="displayName" placeholder="FulboFan87" required minLength={2} maxLength={30} />
          </Field>
          <Field label="City" htmlFor="city">
            <Select id="city" name="city" defaultValue="austin">
              {CITIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          {state?.error ? (
            <p role="alert" className="text-sm text-red-600">
              {state.error}
            </p>
          ) : null}
          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending ? "Signing in..." : "Sign in"}
          </Button>
          <p className="text-sm text-gray-600">Demo sign-in. Each sign-in makes a new player.</p>
        </form>
      </CardBody>
    </Card>
  );
}
