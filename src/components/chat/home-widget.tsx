import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { getMessages, getOrCreateRoom } from "@/lib/chat/server";

export async function ChatHomeWidget() {
  const room = getOrCreateRoom("general");
  const msgs = room ? getMessages(room.id, null, 3) : [];
  return (
    <Card>
      <CardHeader icon={<MessageCircle />} title="Chat" href="/chat" linkLabel="Open chat" />
      <CardBody>
        {msgs.length === 0 ? (
          <p className="text-sm text-gray-600">No messages yet.</p>
        ) : (
          <ul className="space-y-2">
            {msgs.map((m) => (
              <li key={m.id} className="flex items-start gap-2">
                <Avatar user={{ displayName: m.name, avatarColor: m.color }} size="sm" />
                <p className="min-w-0 text-sm text-gray-700">
                  <span className="font-semibold text-gray-900">{m.name}</span> <span className="line-clamp-2">{m.body}</span>
                </p>
              </li>
            ))}
          </ul>
        )}
        <Link href="/chat" className="mt-3 inline-block text-sm font-medium text-brand-dark hover:underline">
          Join the chat
        </Link>
      </CardBody>
    </Card>
  );
}
