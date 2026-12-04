import { cn } from "@/lib/utils";

export const Badge = ({ className, ...p }) => (
  <span className={cn("inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary", className)} {...p} />
);
