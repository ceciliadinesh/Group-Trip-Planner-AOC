import { useEffect, useRef, useState } from "react";
import { MapPinned } from "lucide-react";
import { cn } from "@/lib/utils";
import { titleCase, inr, getDestinationCost } from "@/lib/format";

const ACCENT = "#0097b2";
const START = "#e53935";
const END = "#43a047";

/* route geometry (horizontal) */
const COL = 112; // width of each stop column
const WAVE_H = 70; // height of the line area (pins sit above the line)
const YS = [30, 52]; // line swings between these y positions

const PIN = "M0 0 C-5 -6 -8 -9 -8 -13 A8 8 0 0 1 8 -13 C8 -9 5 -6 0 0 Z";

function Pin({ x, y, color }) {
  return (
    <g transform={`translate(${x} ${y + 8})`}>
      <path d={PIN} fill={color} />
      <circle cx="0" cy="-13" r="3" fill="#fff" />
    </g>
  );
}

/* One SVG draws the winding line left → right. Every column has the same
   width, so each dot lines up exactly with its label underneath. */
function RouteLine({ count }) {
  const pts = Array.from({ length: count }, (_, i) => ({
    x: i * COL + COL / 2,
    y: YS[i % 2],
  }));

  let d = "";
  pts.forEach((p, i) => {
    if (i === 0) {
      d += `M ${p.x} ${p.y}`;
    } else {
      const prev = pts[i - 1];
      const mid = (prev.x + p.x) / 2;
      d += ` C ${mid} ${prev.y}, ${mid} ${p.y}, ${p.x} ${p.y}`;
    }
  });

  return (
    <svg
      width={count * COL}
      height={WAVE_H}
      viewBox={`0 0 ${count * COL} ${WAVE_H}`}
      className="block"
      aria-hidden="true"
    >
      {count > 1 && (
        <path
          d={d}
          fill="none"
          stroke="#1f2937"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}

      {pts.map((p, i) => {
        if (i === 0) return <Pin key={i} x={p.x} y={p.y} color={START} />;
        if (i === count - 1) return <Pin key={i} x={p.x} y={p.y} color={END} />;
        return (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="4.5"
            fill="#fff"
            stroke={ACCENT}
            strokeWidth="2"
          />
        );
      })}
    </svg>
  );
}


/* Scroll area with the native bar hidden and a slim 3px indicator instead,
   so it looks the same in every browser / OS setting. */
function ThinScroll({ children, deps }) {
  const ref = useRef(null);
  const [thumb, setThumb] = useState({ width: 100, left: 0, show: false });

  const update = () => {
    const el = ref.current;
    if (!el) return;
    const { scrollWidth, clientWidth, scrollLeft } = el;
    if (scrollWidth <= clientWidth + 1) {
      setThumb({ width: 100, left: 0, show: false });
      return;
    }
    setThumb({
      width: (clientWidth / scrollWidth) * 100,
      left: (scrollLeft / scrollWidth) * 100,
      show: true,
    });
  };

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [deps]);

  return (
    <div className="border-t border-gray-100 px-3 pb-2 pt-2">
      <div
        ref={ref}
        onScroll={update}
        className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>

      {thumb.show && (
        <div className="relative mt-1.5 h-[3px] rounded-full bg-gray-100">
          <div
            className="absolute top-0 h-full rounded-full bg-gray-300"
            style={{ width: `${thumb.width}%`, left: `${thumb.left}%` }}
          />
        </div>
      )}
    </div>
  );
}

export default function DestinationList({ dests = [] }) {
  const [cats, setCats] = useState([]);

  const categories = [
    ...new Set(dests.map((d) => titleCase(d.category || "Attraction"))),
  ].sort();

  const filtered = dests.filter((d) => {
    const category = titleCase(d.category || "Attraction");
    return !cats.length || cats.includes(category);
  });

  const toggle = (category) =>
    setCats((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );

  // footer stats
  const fees = filtered.map(getDestinationCost);
  const paid = fees.filter((f) => f !== null && f > 0);
  const freeCount = filtered.length - paid.length;
  const total = paid.reduce((sum, f) => sum + f, 0);

  const chip = (active) =>
    cn(
      "rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
      active ? "text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
    );

  return (
    <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-1">
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {/* header */}
        <div className="flex items-center justify-between gap-2 px-3 pt-3">
          <div className="flex items-center gap-2">
            <MapPinned className="h-4 w-4" style={{ color: ACCENT }} />
            <h3 className="text-sm font-semibold text-gray-900">
              Selected destinations
            </h3>
          </div>
          <span className="text-[11px] text-gray-400">
            {filtered.length} {filtered.length === 1 ? "place" : "places"}
          </span>
        </div>

        {dests.length === 0 ? (
          <p className="px-3 py-4 text-xs text-gray-500">
            No destinations found.
          </p>
        ) : (
          <>
            {/* category filter (the only place categories are shown) */}
            <div className="flex flex-wrap gap-1.5 px-3 pb-2 pt-2">
              <button
                onClick={() => setCats([])}
                className={chip(!cats.length)}
                style={!cats.length ? { backgroundColor: ACCENT } : undefined}
              >
                All
              </button>

              {categories.map((category) => {
                const active = cats.includes(category);
                return (
                  <button
                    key={category}
                    onClick={() => toggle(category)}
                    className={chip(active)}
                    style={active ? { backgroundColor: ACCENT } : undefined}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* horizontal route: start pin → stops → end pin (scrolls sideways) */}
            <ThinScroll deps={filtered.length}>
                <div style={{ width: filtered.length * COL }}>
                <RouteLine count={filtered.length} />

                <div className="flex">
                  {filtered.map((d, i) => {
                    const fee = getDestinationCost(d);
                    const free = fee === null;

                    return (
                      <div
                        key={d.osm_id || i}
                        className="flex flex-col items-center px-2 text-center"
                        style={{ width: COL }}
                      >
                        <p
                          className="line-clamp-2 text-[12px] font-semibold leading-snug text-gray-900"
                          title={d.name}
                        >
                          {d.name}
                        </p>

                        <span
                          className={cn(
                            "mt-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                            free
                              ? "bg-gray-100 text-gray-500"
                              : "bg-cyan-50 text-[#0097b2]"
                          )}
                        >
                          {free ? "No ticket" : inr(fee)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </ThinScroll>

            <p className="px-3 pb-2 text-[10px] text-gray-400">
              Prices shown are entry ticket fees.
            </p>

            {/* stats footer */}
            <div className="grid grid-cols-3 gap-px border-t border-gray-100 bg-gray-100">
              {[
                { value: filtered.length, label: "Places" },
                { value: freeCount, label: "No ticket" },
                { value: inr(total), label: "Tickets total" },
              ].map((s) => (
                <div key={s.label} className="bg-white px-2 py-2 text-center">
                  <p className="text-sm font-bold text-gray-900">{s.value}</p>
                  <p className="text-[10px] text-gray-500">{s.label}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}