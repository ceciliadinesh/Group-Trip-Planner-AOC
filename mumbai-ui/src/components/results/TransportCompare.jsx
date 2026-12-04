import { useState } from "react";
import {
  Car,
  Scale,
  Route as RouteIcon,
  Train,
  Clock3,
  Check,
  MapPin,
  Flag,
  Wallet,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { cn } from "@/lib/utils";
import { TRANSPORT } from "@/lib/constants";
import { inr, titleCase } from "@/lib/format";

const CARD = "rounded-xl border-gray-200 bg-white shadow-sm";

const short = (s) => (s ? s.split(",")[0] : "");

function formatDuration(minutes) {
  if (minutes == null) return null;
  const value = Math.round(minutes);
  if (value < 60) return `${value}m`;
  const hours = Math.floor(value / 60);
  const remaining = value % 60;
  return remaining ? `${hours}h ${remaining}m` : `${hours}h`;
}

/* Look & feel per mode. Auto = dashed orange road, Train = solid blue rail */

const MODE = {
  auto: {
    label: "Auto",
    icon: Car,
    text: "text-orange-600",
    soft: "bg-orange-50",
    line: "border-orange-300 border-dashed",
    chip: "border-orange-200 text-orange-700",
    chipOn: "border-orange-500 bg-orange-500 text-white",
  },
  train: {
    label: "Train",
    icon: Train,
    text: "text-blue-600",
    soft: "bg-blue-50",
    line: "border-blue-400 border-solid",
    chip: "border-blue-200 text-blue-700",
    chipOn: "border-blue-600 bg-blue-600 text-white",
  },
};

/* ------------------------------------------------------------------ */
/* Snake flow (used only by "Your journey")                            */
/* Row 1 goes left → right, then turns down and row 2 goes right →    */
/* left, row 3 left → right again ... like a zig-zag path.             */
/*                                                                     */
/* nodes: [{ label, sub, kind: "start" | "mid" | "end" | "station" }]  */
/* edges: [{ mode: "auto" | "train", fare, duration }]  (nodes - 1)    */
/* ------------------------------------------------------------------ */

function EdgeChip({ edge, active, onClick, className }) {
  const m = MODE[edge.mode] || MODE.auto;
  const Icon = m.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={`${m.label} ${edge.fare != null ? inr(edge.fare) : ""}`}
      className={cn(
        "absolute z-20 flex items-center gap-1 rounded-full border px-2 py-0.5",
        "text-[10px] font-semibold leading-4 ring-4 ring-white transition-colors",
        "focus:outline-none focus-visible:ring-orange-300",
        active ? m.chipOn : cn("bg-[#ffffff] hover:bg-[#f9fafb]", m.chip),
        className
      )}
    >
      <Icon className="h-3 w-3" />
      {edge.fare != null && inr(edge.fare)}
    </button>
  );
}

function NodeIcon({ node, index }) {
  if (node.kind === "start") return <MapPin className="h-4 w-4" />;
  if (node.kind === "end") return <Flag className="h-4 w-4" />;
  if (node.kind === "station") return <Train className="h-4 w-4" />;
  return <span className="text-xs font-semibold">{index + 1}</span>;
}

/* circle = 32px (h-8). Lines stop GAP px away from every circle. */
const GAP = 24; // radius 16 + 8px breathing room

function SnakeFlow({ nodes, edges, cols = 3, active, onSelect }) {
  const place = (i) => {
    const row = Math.floor(i / cols);
    const c = i % cols;
    return { row, col: row % 2 === 0 ? c : cols - 1 - c };
  };

  return (
    <div
      className="grid px-10"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {nodes.map((node, i) => {
        const { row, col } = place(i);
        const edge = edges[i];
        const goesRight = row % 2 === 0;
        const turns = edge && place(i + 1).row !== row;
        const m = edge ? MODE[edge.mode] || MODE.auto : null;

        const lit = active === i || active === i - 1;

        const circleTone =
          node.kind === "start"
            ? "border-emerald-500 bg-emerald-500 text-white"
            : node.kind === "end"
            ? "border-gray-800 bg-gray-800 text-white"
            : node.kind === "station"
            ? "border-blue-500 bg-[#ffffff] text-blue-600"
            : "border-orange-400 bg-[#ffffff] text-orange-600";

        // straight line: starts after this circle, ends before the next one
        const lineStyle = goesRight
          ? { left: `calc(50% + ${GAP}px)`, width: `calc(100% - ${GAP * 2}px)` }
          : { right: `calc(50% + ${GAP}px)`, width: `calc(100% - ${GAP * 2}px)` };

        // U-turn: leaves this circle, goes round the edge, stops before next circle
        const bracketStyle = goesRight
          ? { left: `calc(50% + ${GAP}px)`, right: "-1rem" }
          : { right: `calc(50% + ${GAP}px)`, left: "-1rem" };

        return (
          <div
            key={i}
            style={{ gridRow: row + 1, gridColumn: col + 1 }}
            className="relative flex flex-col items-center px-1.5 pb-7 text-center"
          >
            {edge && !turns && (
              <>
                <span
                  style={lineStyle}
                  className={cn("absolute top-4 z-0 border-t-2", m.line)}
                />
                <EdgeChip
                  edge={edge}
                  active={active === i}
                  onClick={() => onSelect(i)}
                  className={cn(
                    "top-4 -translate-y-1/2",
                    goesRight
                      ? "left-full -translate-x-1/2"
                      : "right-full translate-x-1/2"
                  )}
                />
              </>
            )}

            {edge && turns && (
              <>
                <span
                  style={bracketStyle}
                  className={cn(
                    "absolute -bottom-4 top-4 z-0 border-y-2",
                    goesRight
                      ? "rounded-r-3xl border-r-2"
                      : "rounded-l-3xl border-l-2",
                    m.line
                  )}
                />
                <EdgeChip
                  edge={edge}
                  active={active === i}
                  onClick={() => onSelect(i)}
                  className={cn(
                    "top-1/2 -translate-y-1/2",
                    goesRight
                      ? "-right-4 translate-x-1/2"
                      : "-left-4 -translate-x-1/2"
                  )}
                />
              </>
            )}

            {/* node: solid white base so no line can ever show through */}
            <span className="relative z-10 rounded-full bg-[#ffffff]">
              <button
                type="button"
                onClick={() => onSelect(i < edges.length ? i : i - 1)}
                aria-label={node.label}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2",
                  "transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400",
                  circleTone,
                  lit && "ring-4 ring-orange-100"
                )}
              >
                <NodeIcon node={node} index={i} />
              </button>
            </span>

            {/* label: wraps to max 2 lines, then ellipsis */}
            <p
              title={node.label}
              className="mt-2 w-full max-w-[9.5rem] break-words text-xs font-semibold leading-tight text-gray-900"
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {node.label}
            </p>
            {node.sub && (
              <p className="mt-0.5 text-[10px] text-gray-400">{node.sub}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* Small stat tile used in detail panels */

function Stat({ icon: Icon, label, value, tone = "text-gray-800" }) {
  return (
    <div className="rounded-lg bg-white/80 px-2 py-1.5">
      <p className="flex items-center gap-1 text-[9px] text-gray-400">
        <Icon className="h-2.5 w-2.5" />
        {label}
      </p>
      <p className={cn("mt-0.5 text-xs font-bold", tone)}>{value}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Train route: simple straight stepper in its own card                */
/* Start → Board station → Get-off station → Arrive                    */
/* Each connector is  line | chip | line  so nothing overlaps.         */
/* ------------------------------------------------------------------ */

const STEP_GAP = 20; // line stops this many px from circle centre + radius

const NODE_TONE = {
  start: "border-emerald-500 bg-emerald-500 text-white",
  end: "border-gray-800 bg-gray-800 text-white",
  station: "border-blue-500 bg-[#ffffff] text-blue-600",
};

function TrainRoute({ train }) {
  const first = train.first_mile || {};
  const last = train.last_mile || {};

  const steps = [
    { label: short(train.origin), sub: "Start", kind: "start" },
    {
      label: short(train.origin_station || "Station"),
      sub: "Board train",
      kind: "station",
    },
    {
      label: short(train.destination_station || "Station"),
      sub: "Get off",
      kind: "station",
    },
    { label: short(train.destination), sub: "Arrive", kind: "end" },
  ];

  const links = [
    { mode: "auto", fare: first.group_cost },
    { mode: "train", fare: train.railway_group_cost },
    { mode: "auto", fare: last.group_cost },
  ];

  return (
    <div className="mt-3 rounded-xl border border-gray-200 bg-[#ffffff] px-3 pb-3 pt-3 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <span className="flex items-center gap-1 text-[10px] font-semibold text-blue-700">
          <RouteIcon className="h-3 w-3" />
          Train route
        </span>
        {train.total_group_cost != null && (
          <span className="text-[10px] font-bold text-gray-700">
            Total {inr(train.total_group_cost)}
          </span>
        )}
      </div>

      <div className="grid grid-cols-4">
        {steps.map((s, i) => {
          const link = links[i];
          const m = link ? MODE[link.mode] : null;
          const Icon = m?.icon;

          return (
            <div
              key={i}
              className="relative flex flex-col items-center px-1 text-center"
            >
              {/* connector: line | chip | line (no overlap) */}
              {link && (
                <div
                  className="absolute top-4 z-0 flex -translate-y-1/2 items-center gap-1"
                  style={{
                    left: `calc(50% + ${STEP_GAP}px)`,
                    width: `calc(100% - ${STEP_GAP * 2}px)`,
                  }}
                >
                  <span className={cn("h-0 min-w-0 flex-1 border-t-2", m.line)} />
                  <span
                    className={cn(
                      "flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full border bg-[#ffffff] px-1.5 py-0.5",
                      "text-[10px] font-semibold leading-4",
                      m.chip
                    )}
                  >
                    <Icon className="h-3 w-3" />
                    {link.fare != null && inr(link.fare)}
                  </span>
                  <span className={cn("h-0 min-w-0 flex-1 border-t-2", m.line)} />
                </div>
              )}

              <span
                className={cn(
                  "relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2",
                  NODE_TONE[s.kind]
                )}
              >
                <NodeIcon node={s} index={i} />
              </span>

              <p
                title={s.label}
                className="mt-2 w-full max-w-[8rem] break-words text-xs font-semibold leading-tight text-gray-900"
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {s.label}
              </p>
              <p className="mt-0.5 text-[10px] text-gray-400">{s.sub}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Single-line fare comparison */

function FareComparison({ direct, train, usedTrain }) {
  if (!train || direct?.group_cost == null) return null;

  const directCost = direct.group_cost;
  const trainCost = train.total_group_cost;

  if (trainCost == null) return null;

  const saving = Math.abs(directCost - trainCost);
  const cheaper = directCost <= trainCost ? "Auto" : "Train";

  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px]">
      <span className="text-gray-500">
        Auto <b className="text-gray-800">{inr(directCost)}</b>
      </span>

      <span className="text-gray-300">|</span>

      <span className="text-gray-500">
        Train <b className="text-gray-800">{inr(trainCost)}</b>
      </span>

      {saving > 0 && (
        <>
          <span className="text-gray-300">|</span>
          <span className="font-semibold text-green-700">
            {cheaper === (usedTrain ? "Train" : "Auto")
              ? `Save ${inr(saving)}`
              : `${cheaper} cheaper ${inr(saving)}`}
          </span>
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Whole trip: every stop is a node, every leg is a clickable edge     */
/* ------------------------------------------------------------------ */

function trainTotalMinutes(train) {
  if (!train) return null;
  const parts = [
    train.first_mile?.duration_minutes,
    train.rail_duration_minutes,
    train.last_mile?.duration_minutes,
  ];
  if (parts.every((p) => p == null)) return null;
  return parts.reduce((a, b) => a + (b || 0), 0);
}

function JourneyFlow({ legs }) {
  const firstTrain = legs.findIndex((l) => l.selected_mode === "train_auto");
  const [active, setActive] = useState(firstTrain >= 0 ? firstTrain : null);

  if (!legs.length) return null;

  const nodes = [
    { label: short(legs[0].from), sub: "Start", kind: "start" },
    ...legs.map((leg, i) => ({
      label: short(leg.to),
      sub: i === legs.length - 1 ? "End" : `Stop ${i + 1}`,
      kind: i === legs.length - 1 ? "end" : "mid",
    })),
  ];

  const edges = legs.map((leg) => {
    const usedTrain = leg.selected_mode === "train_auto";
    return {
      mode: usedTrain ? "train" : "auto",
      fare: leg.selected_group_cost,
      duration: usedTrain
        ? trainTotalMinutes(leg.train_auto)
        : leg.direct_auto?.duration_minutes,
    };
  });

  const total = legs.reduce((s, l) => s + (l.selected_group_cost || 0), 0);
  const leg = active != null ? legs[active] : null;
  const usedTrain = leg?.selected_mode === "train_auto";
  const edge = active != null ? edges[active] : null;
  const m = edge ? MODE[edge.mode] : null;

  return (
    <>
      <div className="mb-2 flex items-center justify-between px-3">
        <span className="text-[10px] text-gray-500">
          {legs.length} {legs.length === 1 ? "leg" : "legs"}
        </span>
        <span className="text-[11px] font-bold text-gray-900">
          Total {inr(total)}
        </span>
      </div>

      <SnakeFlow
        nodes={nodes}
        edges={edges}
        cols={3}
        active={active}
        onSelect={setActive}
      />

      {/* Detail panel: only for legs that use the train */}
      {usedTrain && leg.train_auto && (
        <div key={active} className="animate-in fade-in slide-in-from-top-1 duration-200">
        {/* Big heading sits above the "8 Joggers' Park → ..." panel */}
        <h3 className="mx-3 mt-4 flex items-center gap-2 text-lg font-bold leading-tight text-gray-900">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50">
            <Train className="h-5 w-5 text-blue-600" />
          </span>
          Hop on the local train
        </h3>
        <div
          className="mx-3 mt-2 rounded-lg border border-gray-100 bg-white p-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="min-w-0 truncate text-[11px] font-semibold text-gray-800">
              <span className="mr-1.5 inline-flex h-4 w-4 items-center justify-center rounded bg-orange-100 text-[9px] font-bold text-orange-700">
                {leg.leg_number ?? active + 1}
              </span>
              {short(leg.from)} → {short(leg.to)}
            </p>
            <span className={cn("shrink-0 text-[10px] font-semibold", m.text)}>
              Train + Auto
            </span>
          </div>

          <div className="mt-2 grid grid-cols-3 gap-1.5">
            <Stat
              icon={Wallet}
              label="Fare"
              value={inr(leg.selected_group_cost ?? 0)}
            />
            <Stat
              icon={Clock3}
              label="Time"
              value={formatDuration(edge.duration) || "—"}
            />
            <Stat icon={m.icon} label="Mode" value="Train" tone={m.text} />
          </div>

          <FareComparison
            direct={leg.direct_auto}
            train={leg.train_auto}
            usedTrain={usedTrain}
          />

          <TrainRoute train={leg.train_auto} />
        </div>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export default function TransportCompare({
  costs,
  selectedMode,
  hybridTransport,
}) {
  const legs = hybridTransport?.legs || [];

  return (
    <div className="space-y-3">
      {/* Overall transport comparison */}

      <Card className={CARD}>
        <CardHeader className="px-3 pb-1 pt-3">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-orange-600" />
            <CardTitle className="text-sm font-semibold">
              Compare transport
            </CardTitle>
          </div>
        </CardHeader>

        <CardContent className="grid grid-cols-2 gap-2 px-3 pb-3 sm:grid-cols-3">
          {Object.entries(costs || {}).map(([mode, data]) => {
            const available =
              data?.available !== false && data?.group_cost != null;

            const Icon = TRANSPORT[mode]?.icon || Car;
            const label = TRANSPORT[mode]?.label || titleCase(mode);
            const selected = mode === selectedMode;

            return (
              <div
                key={mode}
                className={cn(
                  "rounded-lg border p-2.5",
                  selected
                    ? "border-orange-300 bg-orange-50"
                    : "border-gray-100 bg-gray-50"
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-700">
                    <Icon className="h-3.5 w-3.5 text-orange-600" />
                    {label}
                  </span>
                  {selected && <Check className="h-3.5 w-3.5 text-orange-600" />}
                </div>

                <p className="mt-1.5 text-base font-bold text-gray-900">
                  {available ? inr(data.group_cost) : "—"}
                </p>

                {data?.per_person_cost != null && (
                  <p className="text-[9px] text-gray-400">
                    {inr(data.per_person_cost)}/person
                  </p>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Journey */}

      {hybridTransport && legs.length > 0 && (
        <Card className={CARD}>
          <CardHeader className="px-3 pb-1 pt-3">
            <div className="flex items-center gap-2">
              <RouteIcon className="h-4 w-4 text-orange-600" />
              <CardTitle className="text-sm font-semibold">
                Your journey
              </CardTitle>
            </div>
          </CardHeader>

          <CardContent className="px-0 pb-3">
            <JourneyFlow legs={legs} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}