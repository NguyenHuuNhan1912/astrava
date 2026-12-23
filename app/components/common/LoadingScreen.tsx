import { cn } from "~/lib/utils";

/** Language-neutral loader (shown before translations are available). */
export function LoadingScreen({ className, label }: { className?: string; label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("fixed inset-0 z-[60] grid place-items-center bg-space-950", className)}
    >
      <div className="flex flex-col items-center gap-6">
        <div className="relative size-20">
          <div className="absolute inset-0 rounded-full ring-1 ring-white/10" />
          <div className="absolute inset-3 rounded-full ring-1 ring-white/5" />
          <div className="absolute inset-[34%] rounded-full bg-gradient-to-br from-amber-200 to-orange-500 shadow-[0_0_30px_6px_rgb(251_146_60/0.45)]" />
          <div className="absolute inset-0 animate-orbit">
            <span className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-sky-400 shadow-[0_0_10px_2px_rgb(56_189_248/0.7)]" />
          </div>
        </div>
        <span className="font-display text-xs tracking-[0.5em] text-white/60 uppercase">Space Explorer</span>
        {label && <span className="text-xs text-muted-foreground">{label}</span>}
      </div>
    </div>
  );
}
