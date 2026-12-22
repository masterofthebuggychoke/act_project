"use client";

import { useState, useTransition } from "react";
import { Envelope } from "@/components/capsule/Envelope";
import { markLetterOpened } from "@/app/recovery/time-capsule/actions";

/** Shows the envelope first; the letter appears after it is opened. */
export function LetterOpener({
  id,
  alreadyOpened,
  title,
  children,
}: {
  id: string;
  alreadyOpened: boolean;
  title: string;
  children: React.ReactNode;
}) {
  const [stage, setStage] = useState<"closed" | "opening" | "open">(alreadyOpened ? "open" : "closed");
  const [, start] = useTransition();

  if (stage === "open") return <div className="anim-letter-out">{children}</div>;

  return (
    <div className="py-10 text-center">
      <Envelope flapClass={stage === "opening" ? "anim-flap-open" : ""} seal={stage === "closed"}
        label={<p className="font-hand text-2xl text-ink/80">{title}</p>}
      />
      <p className="mt-10 font-hand text-2xl text-sepia">과거의 내가 보낸 편지가 도착했어요.</p>
      <button
        className="btn mt-6 !border-wax !bg-wax px-8"
        disabled={stage !== "closed"}
        onClick={() => {
          setStage("opening");
          start(async () => {
            await markLetterOpened(id);
          });
          window.setTimeout(() => setStage("open"), 900);
        }}
      >
        {stage === "closed" ? "봉인 열기" : "여는 중…"}
      </button>
    </div>
  );
}
