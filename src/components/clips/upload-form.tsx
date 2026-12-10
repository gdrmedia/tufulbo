"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";

const MAX = 100 * 1024 * 1024;

type Meta = { duration: number; poster: Blob | null; previewUrl: string };

/** Reads duration and a poster frame in the browser. */
function readVideo(file: File): Promise<Meta> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.preload = "metadata";
    let duration = 0;
    const done = (poster: Blob | null) => resolve({ duration, poster, previewUrl: url });
    v.onloadedmetadata = () => {
      duration = Number.isFinite(v.duration) ? Math.round(v.duration) : 0;
      v.currentTime = Math.min(1, Math.max(0, v.duration / 2));
    };
    v.onseeked = () => {
      try {
        const c = document.createElement("canvas");
        const w = Math.min(v.videoWidth || 640, 640);
        c.width = w;
        c.height = Math.round((w * (v.videoHeight || 360)) / (v.videoWidth || 640));
        c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height);
        c.toBlob((b) => done(b), "image/jpeg", 0.8);
      } catch {
        done(null);
      }
    };
    v.onerror = () => done(null);
    v.src = url;
  });
}

function put(file: File, onProgress: (p: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open("PUT", "/api/clips/upload");
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    x.onload = () => {
      let data: { file?: string; error?: string } = {};
      try {
        data = JSON.parse(x.responseText);
      } catch {}
      if (x.status === 200 && data.file) resolve(data.file);
      else reject(new Error(data.error ?? "Upload failed. Try again."));
    };
    x.onerror = () => reject(new Error("Upload failed. Check your connection."));
    x.send(file);
  });
}

export function UploadForm({ games }: { games: { id: string; title: string }[] }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [fileError, setFileError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function pick(f: File | undefined) {
    setFileError("");
    setMeta(null);
    setFile(null);
    if (!f) return;
    if (!/^video\/(mp4|webm)$/.test(f.type) && !/\.(mp4|webm)$/i.test(f.name)) {
      setFileError("Use an MP4 or WebM video.");
      return;
    }
    if (f.size > MAX) {
      setFileError("The video is over 100 MB.");
      return;
    }
    setFile(f);
    setMeta(await readVideo(f));
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file) {
      setFileError("Choose a video.");
      return;
    }
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setErrors({});
    setProgress(0);
    try {
      const name = await put(file, setProgress);
      const body = new FormData();
      for (const k of ["title", "description", "gameId"]) body.set(k, String(form.get(k) ?? ""));
      body.set("duration", String(meta?.duration ?? 0));
      body.set("video", name);
      if (meta?.poster) body.set("poster", meta.poster, "poster.jpg");
      const res = await fetch("/api/clips", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.errors ?? { title: data.error ?? "Could not save the clip." });
        setBusy(false);
        setProgress(null);
        return;
      }
      router.push(`/clips/${data.id}`);
    } catch (err) {
      setFileError(err instanceof Error ? err.message : "Upload failed.");
      setBusy(false);
      setProgress(null);
    }
  }

  return (
    <form ref={formRef} onSubmit={submit} className="space-y-4" noValidate>
      <Field label="Video" htmlFor="video" error={fileError} hint="MP4 or WebM. Up to 100 MB.">
        <input
          id="video"
          type="file"
          accept="video/mp4,video/webm"
          disabled={busy}
          onChange={(e) => pick(e.target.files?.[0])}
          className="block w-full text-sm text-gray-700 file:mr-3 file:h-10 file:cursor-pointer file:rounded-lg file:border file:border-gray-300 file:bg-white file:px-4 file:text-sm file:font-medium hover:file:bg-gray-50"
        />
      </Field>
      {meta ? (
        <video src={meta.previewUrl} controls playsInline muted className="aspect-video w-full max-w-md rounded-lg bg-black" />
      ) : null}
      <Field label="Title" htmlFor="title" error={errors.title}>
        <Input id="title" name="title" required maxLength={80} placeholder="Top corner from outside the box" />
      </Field>
      <Field label="Game (optional)" htmlFor="gameId" error={errors.gameId}>
        <Select id="gameId" name="gameId" defaultValue="">
          <option value="">No game</option>
          {games.map((g) => (
            <option key={g.id} value={g.id}>
              {g.title}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Description (optional)" htmlFor="description" error={errors.description}>
        <Textarea id="description" name="description" maxLength={500} />
      </Field>
      {errors.video ? <p className="text-sm text-red-600">{errors.video}</p> : null}
      {progress !== null ? (
        <div>
          <div
            role="progressbar"
            aria-valuenow={Math.round(progress * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Upload progress"
            className="h-2 overflow-hidden rounded-full bg-gray-200"
          >
            <div className="h-full bg-brand transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <p className="mt-1 text-xs text-gray-500" aria-live="polite">
            {progress < 1 ? `Uploading ${Math.round(progress * 100)}%` : "Saving..."}
          </p>
        </div>
      ) : null}
      <Button type="submit" size="lg" disabled={busy}>
        {busy ? "Uploading..." : "Upload clip"}
      </Button>
    </form>
  );
}
