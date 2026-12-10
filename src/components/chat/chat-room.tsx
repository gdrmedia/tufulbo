"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import clsx from "clsx";
import { Avatar } from "@/components/ui/avatar";
import { timeOfDay } from "@/lib/format";
import { MAX_BODY, type ChatMessage } from "@/lib/chat/types";

const GROUP_MS = 5 * 60_000;

function Linkified({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s<>"]+)/g);
  return (
    <>
      {parts.map((p, i) =>
        /^https?:\/\//.test(p) ? (
          <a key={i} href={p} target="_blank" rel="noopener noreferrer nofollow" className="underline break-all">
            {p}
          </a>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

export function ChatRoom({
  roomKey,
  initial,
  me,
  canPost,
  signInHref,
  readOnlyReason,
  draft,
}: {
  roomKey: string;
  initial: ChatMessage[];
  me: string | null;
  canPost: boolean;
  signInHref: string;
  readOnlyReason?: string;
  draft?: string;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(initial);
  const [text, setText] = useState(draft ?? "");
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const nearBottom = useRef(true);
  const cursor = useRef(initial.length ? initial[initial.length - 1].cursor : 0);
  const endpoint = `/api/chat/${encodeURIComponent(roomKey)}/messages`;

  const append = useCallback((incoming: ChatMessage[], advance = true) => {
    if (!incoming.length) return;
    setMessages((prev) => {
      const seen = new Set(prev.map((m) => m.id));
      const fresh = incoming.filter((m) => !seen.has(m.id));
      return fresh.length ? [...prev, ...fresh] : prev;
    });
    // Own sent messages do not move the cursor, so we never skip messages from others.
    if (advance) cursor.current = Math.max(cursor.current, ...incoming.map((m) => m.cursor));
  }, []);

  // A draft in the URL prefills the empty composer once. Then drop draft and listing from the URL.
  useEffect(() => {
    if (!search.has("draft") && !search.has("listing")) return;
    const q = new URLSearchParams(search.toString());
    q.delete("draft");
    q.delete("listing");
    const qs = q.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [search, router, pathname]);

  // Poll every 3s while the tab is visible.
  useEffect(() => {
    let stop = false;
    async function poll() {
      if (stop || document.hidden) return;
      try {
        const res = await fetch(`${endpoint}?after=${cursor.current}`, { cache: "no-store" });
        if (res.ok) append(((await res.json()) as { messages: ChatMessage[] }).messages);
      } catch {
        /* try again next tick */
      }
    }
    const id = setInterval(poll, 3000);
    const onVis = () => !document.hidden && poll();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [endpoint, append]);

  // Scroll to bottom on first paint and when new messages arrive near the bottom.
  useLayoutEffect(() => {
    const el = listRef.current;
    if (el && nearBottom.current) el.scrollTop = el.scrollHeight;
  }, [messages]);

  async function send() {
    const body = text.trim();
    if (!body || sending) return;
    if (body.length > MAX_BODY) {
      setError(`Keep it under ${MAX_BODY} characters.`);
      return;
    }
    setSending(true);
    setError("");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const data = (await res.json()) as { message?: ChatMessage; error?: string };
      if (!res.ok || !data.message) {
        setError(data.error ?? "Could not send. Try again.");
      } else {
        setText("");
        nearBottom.current = true;
        append([data.message], false);
      }
    } catch {
      setError("Could not send. Check your connection.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={listRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          nearBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        role="log"
        aria-live="polite"
        aria-label="Messages"
        tabIndex={0}
        className="min-h-0 flex-1 space-y-0.5 overflow-y-auto bg-gray-50 px-4 py-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
      >
        {messages.length === 0 ? (
          <p className="py-10 text-center text-sm text-gray-500">No messages yet. Say hello.</p>
        ) : null}
        {messages.map((m, i) => {
          const prev = messages[i - 1];
          const grouped = prev && prev.userId === m.userId && m.createdAt - prev.createdAt < GROUP_MS;
          const mine = m.userId === me;
          return (
            <div key={m.id} className={clsx("flex gap-2", mine && "flex-row-reverse", grouped ? "mt-0.5" : "mt-3")}>
              <div className="w-8 shrink-0">
                {!grouped ? <Avatar user={{ displayName: m.name, avatarColor: m.color }} size="sm" /> : null}
              </div>
              <div className={clsx("flex max-w-[78%] flex-col", mine ? "items-end" : "items-start")}>
                {!grouped ? (
                  <p className="mb-0.5 text-xs text-gray-500">
                    <span className="font-semibold text-gray-800">{mine ? "You" : m.name}</span>{" "}
                    <time dateTime={new Date(m.createdAt).toISOString()}>{timeOfDay(m.createdAt)}</time>
                  </p>
                ) : null}
                <p
                  className={clsx(
                    "rounded-2xl px-3 py-1.5 text-sm break-words whitespace-pre-wrap",
                    mine ? "bg-brand-dark text-white" : "border border-gray-200 bg-white text-gray-900",
                  )}
                >
                  <Linkified text={m.body} />
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {canPost ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
          className="border-t border-gray-200 bg-white p-3"
        >
          <div className="flex items-end gap-2">
            <label htmlFor="chat-input" className="sr-only">
              Message
            </label>
            <textarea
              id="chat-input"
              value={text}
              maxLength={MAX_BODY}
              rows={1}
              placeholder="Write a message"
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void send();
                }
              }}
              className="max-h-32 min-h-10 flex-1 resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand focus:outline-2 focus:outline-brand/30"
            />
            <button
              type="submit"
              disabled={sending || !text.trim()}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-dark px-4 text-sm font-medium text-white hover:bg-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50"
            >
              <Send className="size-4" aria-hidden /> Send
            </button>
          </div>
          <p role="alert" className="mt-1 min-h-4 text-xs text-red-600">
            {error}
          </p>
        </form>
      ) : (
        <div className="border-t border-gray-200 bg-white p-4 text-center text-sm text-gray-600">
          {readOnlyReason ? (
            readOnlyReason
          ) : (
            <a href={signInHref} className="font-medium text-brand-dark underline">
              Sign in to chat
            </a>
          )}
        </div>
      )}
    </div>
  );
}
