import { Card, CardBody } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page";
import { requireUser } from "@/lib/session";
import { ListingForm } from "@/components/marketplace/listing-form";

export const metadata = { title: "Sell gear" };

export default async function NewListingPage() {
  const user = await requireUser("/marketplace/new");
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Sell gear" text="Post a listing in one minute." />
      <Card>
        <CardBody className="pt-4">
          <ListingForm defaultCity={user.city} />
        </CardBody>
      </Card>
    </div>
  );
}
