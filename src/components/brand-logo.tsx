import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-sky-400 via-blue-600 to-blue-800 shadow-[0_10px_28px_rgba(37,99,235,0.38)] ring-1 ring-white/25",
        className,
      )}
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(255,255,255,0.5),transparent_42%)]" />
      <svg viewBox="0 0 48 48" className="relative h-[72%] w-[72%]" fill="none">
        <path
          d="M14 9h13.2c6.1 0 9.8 3.1 9.8 8 0 3.4-1.8 5.9-4.8 7.1 4 .9 6.6 3.8 6.6 7.7 0 5.4-4.2 8.2-10.7 8.2H14V9Z"
          fill="white"
        />
        <path d="M20.5 15.2v7h6.1c2.2 0 3.6-1.3 3.6-3.5s-1.4-3.5-3.6-3.5h-6.1Z" fill="#1d4ed8" />
        <path d="M20.5 27.4v6.4h7c2.5 0 4-1.2 4-3.2s-1.5-3.2-4-3.2h-7Z" fill="#0f172a" />
        <path d="m35.5 7 1.2 3.1L39.8 11l-3.1 1.2L35.5 15l-1.2-2.8L31.2 11l3.1-.9L35.5 7Z" fill="#bae6fd" />
      </svg>
    </span>
  );
}

export function BrandLogo({
  dark = false,
  compact = false,
  className,
}: {
  dark?: boolean;
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <BrandMark className="h-11 w-11" />
      {!compact && (
        <span className="leading-none">
          <span
            className={cn(
              "block font-display text-xl font-bold tracking-[-0.04em]",
              dark ? "text-white" : "text-slate-950",
            )}
          >
            BRG <span className="text-blue-500">TECH</span>
          </span>
          <span
            className={cn(
              "mt-1 block text-[0.65rem] font-semibold uppercase tracking-[0.22em]",
              dark ? "text-sky-200/75" : "text-slate-500",
            )}
          >
            Computadores · Notebooks
          </span>
        </span>
      )}
    </span>
  );
}
