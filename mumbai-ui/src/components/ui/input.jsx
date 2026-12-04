import { cn } from "@/lib/utils";

const field = "flex h-11 w-full rounded-md border bg-muted/50 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const Input = ({ className, ...p }) => <input className={cn(field, className)} {...p} />;
export const Select = ({ className, ...p }) => <select className={cn(field, className)} {...p} />;
export const Label = ({ className, ...p }) => <label className={cn("mb-1.5 block text-sm font-medium text-foreground/80", className)} {...p} />;
