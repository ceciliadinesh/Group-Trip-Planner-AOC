import { cn } from "@/lib/utils";

export default function Row({ icon: Icon, l, v, bold }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 text-sm">
      <span className="flex items-center gap-2 text-muted-foreground">
        {Icon && <Icon className="h-4 w-4 text-primary" />}
        {l}
      </span>
      <span className={cn("text-right text-foreground", bold ? "font-semibold" : "font-medium")}>
        {v}
      </span>
    </div>
  );
}
