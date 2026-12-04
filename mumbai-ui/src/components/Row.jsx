import { cn } from "@/lib/utils";

export default function Row({ icon: Icon, l, v, bold }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-gray-100 py-3 text-sm last:border-0">
      <span className="flex items-center gap-2.5 text-gray-500">
        {Icon && (
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
            <Icon className="h-4 w-4" />
          </span>
        )}
        {l}
      </span>
      <span
        className={cn(
          "text-right text-gray-900",
          bold ? "font-semibold" : "font-medium"
        )}
      >
        {v}
      </span>
    </div>
  );
}