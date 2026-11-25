import { cn } from "@/lib/utils";

export function PageShell({
  children,
  className,
  fill = false,
}: {
  children: React.ReactNode;
  className?: string;
  fill?: boolean;
}) {
  return (
    <div
      className={cn(
        "w-full bg-[#f6f8f7] p-3 sm:p-4",
        fill ? "flex min-h-0 flex-1 flex-col" : "flex-1",
        className,
      )}
    >
      <div className={cn("flex w-full flex-col gap-3", fill && "min-h-0 flex-1")}>{children}</div>
    </div>
  );
}
