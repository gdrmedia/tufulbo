"use client";

import { useRef, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

async function copyText(text: string, input: HTMLInputElement | null): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    if (input) {
      input.select();
      try {
        return document.execCommand("copy");
      } catch {
        return false;
      }
    }
    return false;
  }
}

/** Read-only link field with Share (Web Share API, copy fallback) and optional Copy button. */
export function ShareLink({
  url,
  display,
  showCopy = false,
  compact = false,
}: {
  url: string;
  display?: string;
  showCopy?: boolean;
  compact?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState("");
  const copied = toast === "Copied";

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2000);
  }

  async function copy() {
    flash((await copyText(url, ref.current)) ? "Copied" : "Press Ctrl+C to copy");
  }

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Win Match Tickets on TuFulbo", text: "Join me on TuFulbo and win match tickets.", url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    await copy();
  }

  return (
    <div className="space-y-3">
      <div className="flex max-w-[260px] gap-2 lg:max-w-[260px]">
        <label htmlFor={`link-${compact ? "w" : "p"}`} className="sr-only">
          Your invite link
        </label>
        <input
          id={`link-${compact ? "w" : "p"}`}
          ref={ref}
          readOnly
          value={display ?? url}
          onFocus={(e) => e.currentTarget.select()}
          className="h-10 min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 focus:outline-2 focus:outline-gold/50"
        />
        {showCopy ? (
          <Button variant="secondary" onClick={copy}>
            {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            {copied ? "Copied" : "Copy"}
          </Button>
        ) : null}
      </div>
      <Button variant="gold" size={compact ? "md" : "lg"} onClick={share}>
        {copied ? "Copied" : "Share Link"}
        {copied ? <Check className="size-4" aria-hidden /> : <Share2 className="size-4" aria-hidden />}
      </Button>
      <p role="status" aria-live="polite" className="sr-only">
        {toast}
      </p>
    </div>
  );
}
