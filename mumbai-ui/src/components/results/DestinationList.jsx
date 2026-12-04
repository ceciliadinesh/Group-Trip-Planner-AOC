import { useRef, useState } from "react";
import { MapPinned } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { titleCase, inr, getFeeLabel, getDestinationCost } from "@/lib/format";

const MAX_TILT = 10;
const SCALE = 1.05;

function TiltCard({ children }) {
  const cardRef = useRef(null);
  const glareRef = useRef(null);

  // Styles are set directly on the DOM to avoid a re-render on every mouse move
  const handleMove = (e) => {
    if (e.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Measure the outer wrapper, which never transforms, to prevent jitter
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;

    cardRef.current.style.transform = `perspective(1000px) rotateX(${
      (y - 0.5) * 2 * MAX_TILT
    }deg) rotateY(${(0.5 - x) * 2 * MAX_TILT}deg) scale3d(${SCALE}, ${SCALE}, ${SCALE})`;
    glareRef.current.style.background = `radial-gradient(circle at ${x * 100}% ${
      y * 100
    }%, rgba(255,255,255,0.35), transparent 60%)`;
    glareRef.current.style.opacity = "1";
  };

  const handleLeave = () => {
    cardRef.current.style.transform = "";
    glareRef.current.style.opacity = "0";
  };

  return (
    <div onPointerMove={handleMove} onPointerLeave={handleLeave} className="hover:z-10 relative">
      <div
        ref={cardRef}
        className={cn(
          "relative h-full overflow-hidden rounded-2xl border border-white/20 bg-[#0097b2] p-4 shadow-lg shadow-[#0097b2]/30 transition-transform duration-[400ms] ease-out will-change-transform"
        )}
      >
        {children}
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-[400ms]"
        />
      </div>
    </div>
  );
}

export default function DestinationList({ dests }) {
  const [cats, setCats] = useState([]);
  const categories = [
    ...new Set(dests.map((d) => titleCase(d.category || "Destination"))),
  ].sort();

  const toggle = (c) =>
    setCats((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]));

  const chip = (active) =>
    cn(
      "rounded-full border px-3 py-1 text-xs font-medium transition-all hover:-translate-y-0.5",
      active
        ? "border-[#f97316] bg-[#f97316] text-white shadow-md shadow-[#f97316]/30"
        : "border-[#0097b2]/25 bg-[#0097b2]/10 text-[#0097b2] hover:border-[#f97316] hover:text-[#f97316]"
    );

  return (
    <Card className="rounded-3xl border-[#0097b2]/15 !bg-white p-5 shadow-[0_8px_28px_rgba(0,151,178,0.08)]">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0097b2]/10 text-[#0097b2]">
          <MapPinned className="h-4 w-4" />
        </span>
        <div>
          <h3 className="font-serif text-lg font-bold text-gray-900">Selected destinations</h3>
          <p className="text-xs text-gray-500">Entry costs are per person.</p>
        </div>
      </div>

      {dests.length === 0 ? (
        <p className="mt-4 rounded-xl border border-[#0097b2]/25 bg-[#0097b2]/10 p-3 text-sm text-gray-600">
          No destinations fit this budget. Try a higher budget or fewer travellers.
        </p>
      ) : (
        <>
          <div className="my-4 flex flex-wrap gap-1.5">
            <button
              type="button"
              aria-pressed={cats.length === 0}
              onClick={() => setCats([])}
              className={chip(cats.length === 0)}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cats.includes(c)}
                onClick={() => toggle(c)}
                className={chip(cats.includes(c))}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dests.map((d, i) => {
              const category = titleCase(d.category || "Destination");
              if (cats.length && !cats.includes(category)) return null;
              const fee = getDestinationCost(d);
              return (
                <TiltCard key={d.osm_id || i}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="truncate rounded-full bg-black/20 px-2.5 py-0.5 text-[11px] text-white">
                      {category}
                    </span>
                  </div>
                  <p className="mt-4 truncate text-base font-semibold text-white" title={d.name}>
                    {d.name}
                  </p>
                  <div className="mt-3 flex items-end justify-between gap-2 border-t border-white/25 pt-3">
                    <span className="text-lg font-bold text-white">
                      {fee === null ? "Fee unavailable" : inr(fee)}
                    </span>
                    <span className="truncate text-[11px] text-white/85" title={getFeeLabel(d.fee_status)}>
                      {getFeeLabel(d.fee_status)}
                    </span>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </>
      )}
    </Card>
  );
}