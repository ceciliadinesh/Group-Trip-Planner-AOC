import { TriangleAlert } from "lucide-react";

export default function FeeWarnings({ warnings }) {
  if (!warnings.length) return null;
  return (
    <div className="flex gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
        <TriangleAlert className="h-5 w-5" />
      </span>
      <div className="text-sm text-amber-900">
        <p className="font-semibold">Fee notes</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-amber-800">
          {warnings.map((w, i) => (
            <li key={i}>{w}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}