import { TriangleAlert } from "lucide-react";

export default function FeeWarnings({ warnings }) {
  if (!warnings.length) return null;
  return (
    <div className="rounded-lg border-l-4 border-yellow-400 bg-yellow-50 p-4 text-sm text-yellow-800">
      <p className="flex items-center gap-2 font-semibold">
        <TriangleAlert className="h-4 w-4" />
        Fee notes
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {warnings.map((w, i) => <li key={i}>{w}</li>)}
      </ul>
    </div>
  );
}
