"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export interface UploadedMedia {
  path: string;
  url: string;
}

const videoRe = /\.(mp4|mov|webm|m4v|ogg)$/i;

/**
 * Uploads straight from the browser to Supabase Storage with the owner's session
 * (storage policies decide what is allowed). The chosen paths are submitted with
 * the surrounding form as JSON in a hidden input.
 */
export function MediaUploader({
  name,
  bucket,
  folder,
  initial = [],
  accept = "image/*",
  multiple = true,
  label = "사진 추가",
  ensureFolder,
}: {
  name: string;
  bucket: "public-media" | "private-media" | "letters";
  folder?: string;
  initial?: UploadedMedia[];
  accept?: string;
  multiple?: boolean;
  label?: string;
  /** Called before the first upload when the folder depends on a record that may not exist yet. */
  ensureFolder?: () => Promise<string | null>;
}) {
  const [items, setItems] = useState<UploadedMedia[]>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError(null);
    try {
      const dir = folder ?? (await ensureFolder?.());
      if (!dir) throw new Error("업로드할 위치를 준비하지 못했습니다.");
      const supabase = createClient();
      const added: UploadedMedia[] = [];
      for (const file of Array.from(files)) {
        const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
        const path = `${dir}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from(bucket)
          .upload(path, file, { contentType: file.type, upsert: false });
        if (upErr) throw new Error(`${file.name}: ${upErr.message}`);
        added.push({ path, url: URL.createObjectURL(file) });
      }
      setItems((prev) => (multiple ? [...prev, ...added] : added.slice(-1)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "업로드에 실패했습니다.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(items.map((i) => i.path))} />
      {items.length > 0 && (
        <ul className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map((item) => (
            <li key={item.path} className="polaroid relative !p-2 !pb-2">
              {videoRe.test(item.path) ? (
                <video src={item.url} className="aspect-square w-full object-cover" muted />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.url} alt="" className="aspect-square w-full object-cover" />
              )}
              <button
                type="button"
                onClick={() => setItems((prev) => prev.filter((p) => p.path !== item.path))}
                className="absolute right-1 top-1 rounded-full bg-paper/90 px-2 text-xs text-sepia hover:text-wax"
                aria-label="빼기"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      <label className={`btn-ghost cursor-pointer ${busy ? "pointer-events-none opacity-60" : ""}`}>
        {busy ? "올리는 중…" : label}
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          className="sr-only"
          onChange={(e) => {
            onFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      {error && <p className="mt-2 text-sm text-wax">{error}</p>}
    </div>
  );
}
