import { Card, CardBody } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page";
import { requireUser } from "@/lib/session";
import { recentGames } from "@/lib/clips/queries";
import { UploadForm } from "@/components/clips/upload-form";

export const metadata = { title: "Upload a clip" };
export const dynamic = "force-dynamic";

export default async function NewClipPage() {
  await requireUser("/clips/new");
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Upload a clip" text="Share your best play." />
      <Card>
        <CardBody className="pt-4">
          <UploadForm games={recentGames()} />
        </CardBody>
      </Card>
    </div>
  );
}
