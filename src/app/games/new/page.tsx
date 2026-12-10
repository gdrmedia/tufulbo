import { PageHeader } from "@/components/ui/page";
import { NewGameForm } from "@/components/games/new-game-form";
import { requireUser } from "@/lib/session";
import { texasDayKey } from "@/lib/games/time";
import { isCitySlug } from "@/lib/cities";

export const metadata = { title: "Armar un Fulbo" };
export const dynamic = "force-dynamic";

export default async function NewGamePage() {
  const user = await requireUser("/games/new");
  return (
    <>
      <PageHeader title="Armar un Fulbo" text="Set up a pickup game. Players can join right away." />
      <NewGameForm defaultCity={isCitySlug(user.city) ? user.city : "austin"} minDate={texasDayKey(new Date())} />
    </>
  );
}
