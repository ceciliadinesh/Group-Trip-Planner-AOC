import { cn } from "@/lib/utils";

export const Card = ({ className, ...p }) => <div className={cn("rounded-xl border bg-card shadow-sm", className)} {...p} />;
export const CardHeader = ({ className, ...p }) => <div className={cn("p-6 pb-3", className)} {...p} />;
export const CardTitle = ({ className, ...p }) => <h3 className={cn("text-base font-semibold leading-none", className)} {...p} />;
export const CardContent = ({ className, ...p }) => <div className={cn("p-6 pt-3", className)} {...p} />;
export const CardDescription = ({ className, ...p }) => (
  <p className={cn("text-sm text-muted-foreground", className)} {...p} />
);
