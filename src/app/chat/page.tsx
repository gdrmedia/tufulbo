import Link from "next/link";
import { ArrowLeft, Globe, MapPin, MessageCircle, Trophy } from "lucide-react";
import clsx from "clsx";
import { getCurrentUser } from "@/lib/session";
import { ChatRoom } from "@/components/chat/chat-room";
import { EmptyState } from "@/components/ui/empty-state";
import { canRead, roomListing, canWrite, getMessages, getOrCreateRoom, listRooms, roomTitle, type RoomListItem } from "@/lib/chat/server";

export const dynamic = "force-dynamic";

const ICONS = { general: Globe, city: MapPin, game: Trophy, dm: MessageCircle } as const;

function RoomLink({ r, active }: { r: RoomListItem; active: boolean }) {
  const Icon = ICONS[r.kind];
  return (
    <Link
      href={`/chat?room=${encodeURIComponent(r.key)}`}
      aria-current={active ? "page" : undefined}
      className={clsx(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-brand",
        active ? "bg-green-50 font-semibold text-brand-dark" : "text-gray-700 hover:bg-gray-100",
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      <span className="truncate">{r.name}</span>
    </Link>
  );
}

function Group({ title, rooms, active }: { title: string; rooms: RoomListItem[]; active: string }) {
  if (!rooms.length) return null;
  return (
    <div className="mt-3">
      <h3 className="px-3 pb-1 text-xs font-semibold tracking-wide text-gray-500 uppercase">{title}</h3>
      {rooms.map((r) => (
        <RoomLink key={r.key} r={r} active={r.key === active} />
      ))}
    </div>
  );
}

export default async function ChatPage({ searchParams }: { searchParams: Promise<{ room?: string; draft?: string }> }) {
  const { room: roomParam, draft: draftParam } = await searchParams;
  const user = await getCurrentUser();
  const hasParam = typeof roomParam === "string" && roomParam.length > 0;
  const key = hasParam ? roomParam : "general";
  const room = getOrCreateRoom(key);
  const readable = room ? canRead(room, user) : false;
  const rooms = listRooms(user);
  const next = `/chat?room=${encodeURIComponent(key)}`;
  const signInHref = `/signin?next=${encodeURIComponent(next)}`;

  const writable = room ? canWrite(room, user) : false;
  const initial = room && readable ? getMessages(room.id) : [];
  const title = room ? roomTitle(room, user) : "Chat";
  const about = room && readable ? roomListing(room) : null;
  const draft = typeof draftParam === "string" ? draftParam.slice(0, 300) : "";

  let reason: string | undefined;
  if (user && room && readable && !writable) {
    reason = room.type === "game" ? "Join this game to post here. You can still read." : "You cannot post in this room.";
  }

  return (
    <div className="flex h-[calc(100dvh-8.5rem)] min-h-[28rem] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-card">
      <aside
        aria-label="Rooms"
        className={clsx("w-full shrink-0 overflow-y-auto border-gray-200 p-3 md:block md:w-72 md:border-r", hasParam ? "hidden" : "block")}
      >
        <h1 className="px-3 pb-1 text-xl font-bold text-gray-900">Chat</h1>
        <Group title="Rooms" rooms={rooms.filter((r) => r.kind === "general")} active={key} />
        <Group title="Cities" rooms={rooms.filter((r) => r.kind === "city")} active={key} />
        <Group title="My games" rooms={rooms.filter((r) => r.kind === "game")} active={key} />
        <Group title="Direct messages" rooms={rooms.filter((r) => r.kind === "dm")} active={key} />
        {!user ? (
          <p className="mt-4 px-3 text-sm text-gray-600">
            <Link href={signInHref} className="font-medium text-brand-dark underline">
              Sign in
            </Link>{" "}
            to see your games and messages.
          </p>
        ) : null}
      </aside>

      <section aria-label="Conversation" className={clsx("min-w-0 flex-1 flex-col md:flex", hasParam ? "flex" : "hidden")}>
        <header className="flex items-center gap-2 border-b border-gray-200 px-4 py-3">
          <Link href="/chat" aria-label="Back to rooms" className="-ml-2 rounded-lg p-2 text-gray-600 hover:bg-gray-100 md:hidden">
            <ArrowLeft className="size-5" />
          </Link>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-gray-900">{title}</h2>
            {about ? (
              <p className="truncate text-sm text-gray-600">
                About:{" "}
                <Link href={`/marketplace/${about.id}`} className="font-medium text-brand-dark underline">
                  {about.title}
                </Link>
              </p>
            ) : null}
          </div>
        </header>
        {!room ? (
          <div className="p-6">
            <EmptyState title="Room not found" text="Pick a room from the list." />
          </div>
        ) : !readable ? (
          <div className="p-6">
            <EmptyState
              title={user ? "You cannot open this room" : "Sign in to open this room"}
              text={user ? "Only the people in it can read it." : undefined}
              action={
                !user ? (
                  <Link href={signInHref} className="font-medium text-brand-dark underline">
                    Sign in
                  </Link>
                ) : undefined
              }
            />
          </div>
        ) : (
          <ChatRoom
            key={room.key}
            roomKey={room.key}
            initial={initial}
            me={user?.id ?? null}
            canPost={writable}
            signInHref={signInHref}
            readOnlyReason={reason}
            draft={writable ? draft : ""}
          />
        )}
      </section>
    </div>
  );
}
