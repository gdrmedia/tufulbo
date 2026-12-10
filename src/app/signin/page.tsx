import { ButtonLink, Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { BallIcon } from "@/components/ui/logo";
import { getCurrentUser } from "@/lib/session";
import { signOut } from "@/lib/session-actions";
import { safeNext } from "@/lib/safe-next";
import { SignInForm } from "./sign-in-form";

export const metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const user = await getCurrentUser();
  if (user) {
    return (
      <div className="mx-auto max-w-md pt-6">
        <Card>
          <CardBody className="space-y-5 pt-6">
            <div className="flex items-center gap-3">
              <BallIcon className="size-10" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">You are signed in</h1>
                <p className="text-sm text-gray-600">You are signed in as {user.displayName}.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/">Go home</ButtonLink>
              <form action={signOut}>
                <Button type="submit" variant="secondary">
                  Sign out
                </Button>
              </form>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-md pt-6">
      <SignInForm next={safeNext(next)} />
    </div>
  );
}
