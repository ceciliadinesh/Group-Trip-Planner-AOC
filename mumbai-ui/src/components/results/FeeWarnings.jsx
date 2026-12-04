import { Info } from "lucide-react";

export default function FeeWarnings({ warnings }) {
  if (!warnings?.length) return null;

  return (
    <section
      aria-label="Fee notes"
      className="glass overflow-hidden rounded-2xl border-l-4 !border-l-[#f97316]"
    >
      <header className="flex items-center gap-3 px-5 pt-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f97316]/10 text-[#f97316]">
          <Info className="h-5 w-5" />
        </span>
        <div className="mr-auto">
          <h3 className="font-serif text-lg font-bold leading-tight text-gray-900">
            Fee notes
          </h3>
          <p className="text-xs text-gray-500">Check these before you go.</p>
        </div>
        <span className="rounded-full bg-[#0097b2]/10 px-2.5 py-0.5 text-xs font-semibold text-[#0097b2]">
          {warnings.length} {warnings.length === 1 ? "note" : "notes"}
        </span>
      </header>

      <ul className="mt-3 divide-y divide-white/70 px-5 pb-3 text-sm text-gray-700">
        {warnings.map((w, i) => (
          <li key={i} className="flex gap-3 py-2.5 leading-relaxed">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f97316]" />
            <span>{w}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}