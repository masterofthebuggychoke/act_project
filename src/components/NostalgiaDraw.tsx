"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { MemoryCard } from "@/components/MemoryCard";
import type { MemoryView } from "@/app/recovery/nostalgia/data";

type Phase = "idle" | "opening" | "shown";
const LAST_KEY = "nostalgia:last";

export function NostalgiaDraw({ memories, owner }: { memories: MemoryView[]; owner: boolean }) {
  const categories = useMemo(() => [...new Set(memories.map((m) => m.category))], [memories]);
  const [category, setCategory] = useState<string>("all");
  const [onlyMarked, setOnlyMarked] = useState(false);
  const [current, setCurrent] = useState<MemoryView | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [last, setLast] = useState<string | null>(null);

  useEffect(() => setLast(sessionStorage.getItem(LAST_KEY)), []);

  const pool = memories.filter(
    (m) => (category === "all" || m.category === category) && (!onlyMarked || m.bookmarked),
  );

  function draw() {
    if (!pool.length) return;
    // Never the same memory twice in a row (when there is more than one to choose from).
    const candidates = pool.length > 1 ? pool.filter((m) => m.id !== (current?.id ?? last)) : pool;
    const next = candidates[Math.floor(Math.random() * candidates.length)];
    setPhase("opening");
    setCurrent(null);
    window.setTimeout(() => {
      setCurrent(next);
      setLast(next.id);
      sessionStorage.setItem(LAST_KEY, next.id);
      setPhase("shown");
      window.setTimeout(() => document.getElementById("drawn")?.scrollIntoView({ behavior: "smooth", block: "start" }), 650);
    }, 900);
  }

  return (
    <div>
      {/* Filters */}
      <div className="mb-10 flex flex-wrap items-center justify-center gap-2 text-sm">
        {["all", ...categories].map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full border px-3 py-1 transition ${
              category === c ? "border-ink bg-ink text-paper" : "border-tan/70 text-sepia hover:border-sepia"
            }`}
          >
            {c === "all" ? "모든 추억" : c}
          </button>
        ))}
        <button
          onClick={() => setOnlyMarked((v) => !v)}
          className={`rounded-full border px-3 py-1 transition ${
            onlyMarked ? "border-wax bg-wax text-paper" : "border-tan/70 text-sepia hover:border-sepia"
          }`}
        >
          ❦ 책갈피만
        </button>
      </div>

      {/* The memory box */}
      <div className="flex flex-col items-center">
        <div className={`relative h-52 w-72 sm:h-60 sm:w-80 ${phase === "opening" ? "anim-shake" : ""}`} aria-hidden>
          {current && phase === "shown" && (
            <div className="anim-rise absolute left-1/2 top-[-5.5rem] z-10 w-40 -translate-x-1/2">
              <div className="polaroid !pb-8">
                {current.photoUrls[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={current.photoUrls[0]} alt="" className="anim-develop aspect-square w-full object-cover" />
                ) : (
                  <div className="anim-develop aspect-square bg-parchment" />
                )}
                <p className="mt-2 truncate text-center font-hand text-lg text-sepia">{current.title}</p>
              </div>
            </div>
          )}
          {/* box body */}
          <div className="absolute inset-x-0 bottom-0 h-36 rounded-[4px] border border-[#a8916f] bg-[#cdb795] shadow-lift sm:h-40">
            <div className="absolute inset-x-6 top-1/2 h-px bg-[#a8916f]/60" />
            <p className="absolute inset-x-0 bottom-4 text-center font-serif text-sm italic tracking-[0.3em] text-[#6f5c45]">
              MEMORIES
            </p>
          </div>
          {/* lid */}
          <div
            className={`absolute inset-x-[-0.5rem] bottom-32 h-10 rounded-[4px] border border-[#a8916f] bg-[#d8c4a4] shadow-page sm:bottom-36 ${
              phase !== "idle" ? "anim-lid" : ""
            }`}
          />
        </div>

        <button onClick={draw} disabled={!pool.length || phase === "opening"} className="btn mt-10 px-8 py-3 text-base">
          {phase === "idle" ? "추억 뽑기" : phase === "opening" ? "상자를 여는 중…" : "다른 추억 뽑기"}
        </button>
        {!pool.length && <p className="mt-3 text-sm text-sepia">이 조건에 맞는 추억이 아직 없어요.</p>}
      </div>

      {current && phase === "shown" && (
        <div id="drawn" className="anim-fade mt-16 scroll-mt-6">
          <MemoryCard
            m={current}
            footer={
              <>
                <Link href={`/recovery/nostalgia/${current.id}`} className="btn-quiet">
                  이 추억 펼쳐두기
                </Link>
                {owner && (
                  <Link href={`/recovery/nostalgia/edit/${current.id}`} className="btn-quiet">
                    고쳐 쓰기
                  </Link>
                )}
              </>
            }
          />
        </div>
      )}
    </div>
  );
}
