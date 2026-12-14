import { cn } from "@/lib/utils";

function Fan({ cx, cy, r, fast = false }: { cx: number; cy: number; r: number; fast?: boolean }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#071426" stroke="#38bdf8" strokeWidth="3" />
      <circle cx={cx} cy={cy} r={r * 0.78} fill="none" stroke="#2563eb" strokeWidth="2" opacity="0.75" />
      <g className={fast ? "anim-fan-fast" : "anim-fan"} style={{ transformOrigin: `${cx}px ${cy}px` }}>
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <path
            key={angle}
            d={`M ${cx} ${cy} q ${r * 0.42} ${-r * 0.52} ${r * 0.08} ${-r * 0.78} q ${-r * 0.48} ${r * 0.2} ${-r * 0.08} ${r * 0.78}`}
            fill="#7dd3fc"
            opacity="0.9"
            transform={`rotate(${angle} ${cx} ${cy})`}
          />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={r * 0.2} fill="#eff6ff" />
      <circle cx={cx} cy={cy} r={r * 0.09} fill="#2563eb" />
    </g>
  );
}

export function HeroTechVisual({ className }: { className?: string }) {
  return (
    <div className={cn("relative", className)} aria-hidden="true">
      <div className="absolute -inset-8 rounded-[3rem] bg-blue-500/20 blur-3xl" />
      <div className="glass-dark scanline relative overflow-hidden rounded-[2rem] p-3 sm:p-5">
        <div className="mb-4 flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-300 anim-pulse-dot" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-100/80">
              Diagnóstico BRG
            </span>
          </div>
          <span className="rounded-full border border-sky-300/25 bg-sky-400/10 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-wider text-sky-200">
            Sistema ativo
          </span>
        </div>

        <svg viewBox="0 0 720 500" className="w-full" role="img" aria-label="Computador e notebook em manutenção">
          <defs>
            <linearGradient id="hero-screen" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#0ea5e9" />
              <stop offset="0.55" stopColor="#2563eb" />
              <stop offset="1" stopColor="#020617" />
            </linearGradient>
            <linearGradient id="hero-case" x1="0" x2="1">
              <stop offset="0" stopColor="#111827" />
              <stop offset="0.55" stopColor="#020617" />
              <stop offset="1" stopColor="#172554" />
            </linearGradient>
            <linearGradient id="hero-metal" x1="0" x2="1">
              <stop offset="0" stopColor="#f8fafc" />
              <stop offset="0.5" stopColor="#94a3b8" />
              <stop offset="1" stopColor="#e2e8f0" />
            </linearGradient>
          </defs>

          <ellipse cx="365" cy="455" rx="305" ry="28" fill="#000" opacity="0.42" />

          {/* Monitor */}
          <rect x="58" y="62" width="390" height="248" rx="22" fill="#020617" stroke="#38bdf8" strokeWidth="3" />
          <rect x="74" y="78" width="358" height="216" rx="14" fill="url(#hero-screen)" />
          <path d="M74 294 230 78h88L158 294Z" fill="#fff" opacity="0.09" />
          <rect x="102" y="108" width="118" height="18" rx="9" fill="#eff6ff" opacity="0.92" />
          <rect x="102" y="142" width="198" height="12" rx="6" fill="#bfdbfe" opacity="0.72" />
          <rect x="102" y="166" width="156" height="12" rx="6" fill="#bfdbfe" opacity="0.5" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={102 + i * 96} y="210" width="78" height="54" rx="12" fill="#020617" opacity="0.48" stroke="#7dd3fc" strokeOpacity="0.45" />
              <circle cx={126 + i * 96} cy="232" r="10" fill={i === 1 ? "#38bdf8" : "#eff6ff"} />
              <rect x={144 + i * 96} y="226" width="24" height="7" rx="3.5" fill="#eff6ff" opacity="0.85" />
              <rect x={114 + i * 96} y="248" width="54" height="6" rx="3" fill="#93c5fd" opacity="0.75" />
            </g>
          ))}
          <path d="M238 310h34l10 62h-54Z" fill="#0f172a" />
          <rect x="178" y="370" width="154" height="16" rx="8" fill="url(#hero-metal)" />

          {/* Gabinete */}
          <rect x="478" y="38" width="184" height="390" rx="28" fill="url(#hero-case)" stroke="#38bdf8" strokeWidth="3" />
          <rect x="498" y="60" width="116" height="344" rx="18" fill="#061426" stroke="#1d4ed8" strokeWidth="2" />
          <path d="M518 404 612 60h20L542 404Z" fill="#fff" opacity="0.045" />
          <Fan cx={556} cy={126} r={42} />
          <Fan cx={556} cy={232} r={42} fast />
          <Fan cx={556} cy={338} r={42} />
          <rect x="628" y="72" width="14" height="310" rx="7" fill="#0f172a" stroke="#1e40af" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx="635" cy={102 + i * 48} r="4" fill={i % 2 ? "#38bdf8" : "#eff6ff"} className="anim-pulse-dot" />
          ))}

          {/* Notebook */}
          <g transform="translate(92 338)">
            <rect x="36" y="0" width="250" height="82" rx="14" fill="#020617" stroke="#38bdf8" strokeWidth="3" />
            <rect x="48" y="11" width="226" height="60" rx="8" fill="#123a7a" />
            <path d="M48 71 142 11h54L104 71Z" fill="#fff" opacity="0.1" />
            <circle cx="161" cy="41" r="17" fill="none" stroke="#7dd3fc" strokeWidth="4" />
            <path d="m153 41 6 6 12-14" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M16 82h290l24 34H-8Z" fill="#0f172a" stroke="#2563eb" strokeWidth="2" />
            {[0, 1, 2].map((row) =>
              [0, 1, 2, 3, 4, 5, 6, 7].map((col) => (
                <rect key={`${row}-${col}`} x={42 + col * 29 - row * 4} y={91 + row * 8} width="20" height="4" rx="2" fill="#38bdf8" opacity={0.35 + row * 0.16} />
              )),
            )}
          </g>

          {/* Circuito */}
          <g stroke="#38bdf8" strokeWidth="2" fill="none" opacity="0.72">
            <path d="M448 150h30M448 250h30M448 350h30" />
            <circle cx="448" cy="150" r="4" fill="#eff6ff" stroke="none" />
            <circle cx="448" cy="250" r="4" fill="#eff6ff" stroke="none" />
            <circle cx="448" cy="350" r="4" fill="#eff6ff" stroke="none" />
          </g>
        </svg>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {[
            ["Temperatura", "Controlada"],
            ["Upgrade", "SSD + RAM"],
            ["Checklist", "8 etapas"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-3 text-center">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-sky-200/70">{label}</p>
              <p className="mt-1 truncate font-display text-sm font-bold text-white sm:text-base">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="anim-float absolute -left-2 top-16 hidden rounded-2xl border border-sky-300/25 bg-slate-950/90 px-4 py-3 shadow-2xl backdrop-blur sm:block">
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-sky-300">Limpeza + pasta térmica</p>
        <p className="mt-1 font-display text-lg font-bold text-white">Performance renovada</p>
      </div>
      <div className="anim-float absolute -right-2 bottom-20 hidden rounded-2xl border border-sky-300/25 bg-white px-4 py-3 shadow-2xl [animation-delay:1.2s] sm:block">
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-blue-600">Orçamento detalhado</p>
        <p className="mt-1 font-display text-lg font-bold text-slate-950">Sem surpresa</p>
      </div>
    </div>
  );
}

export function ExampleVisual({
  type,
  className,
}: {
  type: "desktop" | "notebook" | "upgrade";
  className?: string;
}) {
  if (type === "notebook") {
    return (
      <svg viewBox="0 0 640 420" className={cn("w-full", className)} aria-hidden="true">
        <defs>
          <linearGradient id="ex-note-screen" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#38bdf8" />
            <stop offset="0.55" stopColor="#2563eb" />
            <stop offset="1" stopColor="#020617" />
          </linearGradient>
        </defs>
        <rect width="640" height="420" fill="#071426" />
        <path d="M0 350 640 210v210H0Z" fill="#0b2447" />
        <ellipse cx="320" cy="356" rx="245" ry="28" fill="#000" opacity="0.45" />
        <rect x="118" y="48" width="404" height="252" rx="24" fill="#020617" stroke="#38bdf8" strokeWidth="4" />
        <rect x="138" y="68" width="364" height="212" rx="15" fill="url(#ex-note-screen)" />
        <path d="M138 280 318 68h96L238 280Z" fill="#fff" opacity="0.1" />
        <circle cx="320" cy="158" r="48" fill="#020617" opacity="0.42" stroke="#bae6fd" strokeWidth="4" />
        <path d="m296 158 17 17 34-40" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="226" y="228" width="188" height="14" rx="7" fill="#eff6ff" opacity="0.9" />
        <path d="M82 300h476l42 58H40Z" fill="#0f172a" stroke="#2563eb" strokeWidth="3" />
        {[0, 1, 2].map((row) =>
          [0, 1, 2, 3, 4, 5, 6, 7, 8].map((col) => (
            <rect key={`${row}-${col}`} x={118 + col * 45 - row * 7} y={314 + row * 13} width="32" height="6" rx="3" fill="#38bdf8" opacity={0.32 + row * 0.18} />
          )),
        )}
        <g transform="translate(486 270)">
          <rect width="92" height="92" rx="20" fill="#eff6ff" />
          <path d="M28 58c13-24 25-34 38-34M28 58h38" stroke="#2563eb" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="28" cy="58" r="8" fill="#0f172a" />
        </g>
      </svg>
    );
  }

  if (type === "upgrade") {
    return (
      <svg viewBox="0 0 640 420" className={cn("w-full", className)} aria-hidden="true">
        <defs>
          <linearGradient id="ex-chip" x1="0" x2="1">
            <stop offset="0" stopColor="#1e40af" />
            <stop offset="0.55" stopColor="#2563eb" />
            <stop offset="1" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <rect width="640" height="420" fill="#071426" />
        <g stroke="#2563eb" strokeWidth="2" opacity="0.5">
          <path d="M42 72h150v74h118M598 66H452v82H338M58 356h170v-68h104M582 356H430v-76H342" fill="none" />
          {[42, 192, 310, 598, 452, 338, 58, 228, 332, 582, 430, 342].map((x, i) => (
            <circle key={i} cx={x} cy={[72, 146, 146, 66, 148, 148, 356, 288, 288, 356, 280, 280][i]} r="5" fill="#7dd3fc" stroke="none" />
          ))}
        </g>
        {/* SSD */}
        <g transform="rotate(-8 210 190)">
          <rect x="76" y="142" width="270" height="92" rx="16" fill="#0f172a" stroke="#38bdf8" strokeWidth="4" />
          <rect x="98" y="164" width="132" height="48" rx="8" fill="url(#ex-chip)" />
          <text x="116" y="196" fill="white" fontFamily="Space Grotesk, sans-serif" fontSize="30" fontWeight="700">SSD</text>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={292 + i * 8} y="158" width="5" height="60" rx="2" fill="#bae6fd" />
          ))}
        </g>
        {/* RAM */}
        {[0, 1].map((stick) => (
          <g key={stick} transform={`translate(${stick * 34} ${stick * 54}) rotate(7 390 285)`}>
            <rect x="238" y="252" width="330" height="58" rx="10" fill="#123a7a" stroke="#38bdf8" strokeWidth="3" />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <rect key={i} x={258 + i * 37} y="264" width="27" height="28" rx="4" fill="#020617" stroke="#2563eb" />
            ))}
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
              <rect key={i} x={252 + i * 25} y="306" width="14" height="10" fill="#bae6fd" />
            ))}
          </g>
        ))}
        <circle cx="512" cy="112" r="52" fill="#eff6ff" />
        <path d="m512 78-24 42h20l-8 34 34-48h-21Z" fill="#2563eb" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 640 420" className={cn("w-full", className)} aria-hidden="true">
      <defs>
        <linearGradient id="ex-case" x1="0" x2="1">
          <stop offset="0" stopColor="#111827" />
          <stop offset="0.55" stopColor="#020617" />
          <stop offset="1" stopColor="#172554" />
        </linearGradient>
      </defs>
      <rect width="640" height="420" fill="#071426" />
      <path d="M0 342 640 238v182H0Z" fill="#0b2447" />
      <ellipse cx="320" cy="366" rx="230" ry="26" fill="#000" opacity="0.48" />
      <rect x="190" y="34" width="260" height="330" rx="30" fill="url(#ex-case)" stroke="#38bdf8" strokeWidth="4" />
      <rect x="216" y="58" width="166" height="282" rx="20" fill="#061426" stroke="#1d4ed8" strokeWidth="3" />
      <path d="M244 340 380 58h18L268 340Z" fill="#fff" opacity="0.05" />
      <Fan cx={299} cy={118} r={46} />
      <Fan cx={299} cy={216} r={46} fast />
      <Fan cx={299} cy={314} r={40} />
      <rect x="398" y="62" width="26" height="274" rx="13" fill="#0f172a" stroke="#1e40af" strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} cx="411" cy={94 + i * 42} r="5" fill={i % 2 ? "#38bdf8" : "#eff6ff"} className="anim-pulse-dot" />
      ))}
      <g transform="translate(76 250)">
        <rect width="118" height="76" rx="16" fill="#eff6ff" />
        <path d="M24 50c16-26 32-36 50-36M24 50h50" stroke="#2563eb" strokeWidth="7" strokeLinecap="round" fill="none" />
        <circle cx="24" cy="50" r="8" fill="#0f172a" />
      </g>
      <g transform="translate(452 250)">
        <rect width="118" height="76" rx="16" fill="#2563eb" />
        <path d="m38 52 18-34 18 34M46 40h20" stroke="white" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
    </svg>
  );
}
