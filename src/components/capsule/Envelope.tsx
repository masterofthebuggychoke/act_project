/** A paper envelope. `flap`: how the top flap is drawn; `seal` shows the wax seal. */
export function Envelope({
  flap = "closed",
  seal = true,
  sealClass = "",
  flapClass = "",
  children,
  className = "",
  label,
}: {
  flap?: "open" | "closed";
  seal?: boolean;
  sealClass?: string;
  flapClass?: string;
  children?: React.ReactNode;
  className?: string;
  label?: React.ReactNode;
}) {
  return (
    <div className={`relative mx-auto aspect-[8/5] w-full max-w-[22rem] [perspective:900px] ${className}`}>
      {/* back */}
      <div className="absolute inset-0 rounded-[4px] border border-tan/80 bg-[#e9dcc6] shadow-lift" />
      {/* contents (letter paper), sits between back and front pocket */}
      {children}
      {/* front pocket */}
      <div
        className="absolute inset-0 rounded-[4px] bg-[#efe4d1]"
        style={{ clipPath: "polygon(0 0, 50% 55%, 100% 0, 100% 100%, 0 100%)" }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to top right, transparent 49.6%, rgba(137,118,98,.25) 50%, transparent 50.4%), linear-gradient(to top left, transparent 49.6%, rgba(137,118,98,.25) 50%, transparent 50.4%)",
        }}
      />
      {label && <div className="absolute inset-x-0 bottom-4 px-6 text-center">{label}</div>}
      {/* top flap */}
      <div
        className={`absolute inset-x-0 top-0 h-[58%] origin-top [backface-visibility:visible] ${flapClass}`}
        style={{ transform: flap === "open" ? "rotateX(180deg)" : undefined }}
      >
        <div
          className="h-full w-full bg-[#e3d4bb]"
          style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)", filter: "drop-shadow(0 2px 2px rgba(61,54,47,.15))" }}
        />
      </div>
      {seal && (
        <div
          className={`absolute left-1/2 top-[50%] grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-wax font-serif text-xl italic text-paper shadow-[inset_0_0_0_3px_rgba(255,255,255,.12),0_3px_6px_rgba(61,54,47,.35)] ${sealClass}`}
        >
          ✦
        </div>
      )}
    </div>
  );
}
