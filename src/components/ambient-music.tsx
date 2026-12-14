import { useEffect, useRef, useState } from "react";
import { Music2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

// Música ambiente original, gerada no navegador com Web Audio: acordes suaves
// em loop, clima de shopping/loja, sem arquivo externo e sem direitos autorais.
const ACORDES = [
  [130.81, 196.0, 246.94, 329.63], // Cmaj7
  [110.0, 164.81, 196.0, 261.63], // Am7
  [87.31, 174.61, 220.0, 329.63], // Fmaj7
  [98.0, 196.0, 246.94, 329.63], // G6
] as const;
const DURACAO_ACORDE = 4.8;

type Estado = "parado" | "tocando" | "pausado";

export function AmbientMusic() {
  const [estado, setEstado] = useState<Estado>("parado");
  const [volume, setVolume] = useState(35);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const proximoAcordeRef = useRef(0);
  const indiceRef = useRef(0);
  const volumeRef = useRef(volume);

  useEffect(() => {
    const bruto = localStorage.getItem("brgtech-volume-musica");
    const salvo = bruto === null ? Number.NaN : Number(bruto);
    if (Number.isFinite(salvo) && salvo >= 0 && salvo <= 100) {
      setVolume(salvo);
      volumeRef.current = salvo;
    }
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      void ctxRef.current?.close();
    };
  }, []);

  const aplicarVolume = (valor: number) => {
    setVolume(valor);
    volumeRef.current = valor;
    localStorage.setItem("brgtech-volume-musica", String(valor));
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (ctx && master) {
      master.gain.setTargetAtTime(Math.pow(valor / 100, 1.6) * 0.55, ctx.currentTime, 0.08);
    }
  };

  const tocarNota = (
    ctx: AudioContext,
    destino: AudioNode,
    frequencia: number,
    inicio: number,
    duracao: number,
    ganhoMaximo: number,
    tipo: OscillatorType,
  ) => {
    const osc = ctx.createOscillator();
    const ganho = ctx.createGain();
    osc.type = tipo;
    osc.frequency.value = frequencia;
    ganho.gain.setValueAtTime(0.0001, inicio);
    ganho.gain.exponentialRampToValueAtTime(ganhoMaximo, inicio + Math.min(1.1, duracao * 0.3));
    ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
    osc.connect(ganho).connect(destino);
    osc.start(inicio);
    osc.stop(inicio + duracao + 0.1);
  };

  const agendarAcorde = (ctx: AudioContext, destino: AudioNode, inicio: number, indice: number) => {
    const acorde = ACORDES[indice % ACORDES.length];
    // Base grave e colchão harmônico.
    tocarNota(ctx, destino, acorde[0] / 2, inicio, DURACAO_ACORDE + 0.4, 0.11, "sine");
    acorde.forEach((frequencia, i) => {
      tocarNota(ctx, destino, frequencia, inicio + i * 0.08, DURACAO_ACORDE + 0.5, 0.045, "triangle");
      tocarNota(ctx, destino, frequencia * 2, inicio + i * 0.08, DURACAO_ACORDE + 0.3, 0.012, "sine");
    });
    // Arpejo leve, como piano elétrico de loja.
    [2, 3, 1, 3].forEach((nota, i) => {
      tocarNota(
        ctx,
        destino,
        acorde[nota] * 2,
        inicio + 0.55 + i * 1.08,
        1.55,
        0.052,
        "sine",
      );
    });
  };

  const iniciar = async () => {
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || (window as typeof window & {
        webkitAudioContext?: typeof AudioContext;
      }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = Math.pow(volumeRef.current / 100, 1.6) * 0.55;
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -24;
      compressor.ratio.value = 4;
      master.connect(compressor).connect(ctx.destination);

      // Eco curto para dar sensação de ambiente amplo.
      const delay = ctx.createDelay(1);
      delay.delayTime.value = 0.34;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.24;
      const ecoGain = ctx.createGain();
      ecoGain.gain.value = 0.18;
      master.connect(delay);
      delay.connect(feedback).connect(delay);
      delay.connect(ecoGain).connect(compressor);

      ctxRef.current = ctx;
      masterRef.current = master;
      proximoAcordeRef.current = ctx.currentTime + 0.08;
      indiceRef.current = 0;
      timerRef.current = window.setInterval(() => {
        if (!ctxRef.current || !masterRef.current) return;
        while (proximoAcordeRef.current < ctxRef.current.currentTime + 1.4) {
          agendarAcorde(ctxRef.current, masterRef.current, proximoAcordeRef.current, indiceRef.current);
          indiceRef.current += 1;
          proximoAcordeRef.current += DURACAO_ACORDE;
        }
      }, 300);
    }
    await ctxRef.current.resume();
    setEstado("tocando");
  };

  const pausar = async () => {
    await ctxRef.current?.suspend();
    setEstado("pausado");
  };

  const alternar = () => {
    if (estado === "tocando") void pausar();
    else void iniciar();
  };

  const tocando = estado === "tocando";
  const rotuloBotao = tocando ? "Pausar música ambiente" : estado === "pausado" ? "Continuar música ambiente" : "Tocar música ambiente";

  return (
    <div className="fixed bottom-5 left-5 z-50 max-w-[calc(100vw-7.5rem)] rounded-[1.65rem] border border-white/15 bg-slate-950/88 p-3 text-white shadow-[0_22px_58px_rgba(2,6,23,0.42)] backdrop-blur-xl sm:bottom-7 sm:left-7 sm:p-3.5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={alternar}
          aria-label={rotuloBotao}
          title={rotuloBotao}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-sky-400 to-blue-700 shadow-[0_12px_30px_rgba(37,99,235,0.48)] transition hover:scale-105 hover:brightness-110 active:scale-95"
        >
          {tocando ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Music2 className="h-4 w-4 shrink-0 text-sky-300" />
            <p className="truncate text-sm font-bold leading-none">Clima BRG Tech</p>
            <span className="flex h-4 items-end gap-0.5" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={cn(
                    "w-1 rounded-full bg-sky-300 transition-all",
                    tocando ? "animate-pulse" : "opacity-35",
                  )}
                  style={{ height: `${7 + i * 4}px`, animationDelay: `${i * 180}ms` }}
                />
              ))}
            </span>
          </div>
          <p className="mt-1.5 truncate text-xs text-slate-300">
            {tocando ? "Música ambiente tocando" : estado === "pausado" ? "Pausada — toque para continuar" : "Toque para ouvir a música ambiente"}
          </p>

          <label className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-slate-300">
            {volume === 0 ? <VolumeX className="h-4 w-4 shrink-0" /> : <Volume2 className="h-4 w-4 shrink-0" />}
            <span className="sr-only">Volume da música ambiente</span>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={volume}
              onChange={(event) => aplicarVolume(Number(event.target.value))}
              aria-label="Volume da música ambiente"
              className="h-2 w-28 cursor-pointer accent-sky-400 sm:w-36"
            />
            <span className="w-9 tabular-nums">{volume}%</span>
          </label>
        </div>
      </div>
    </div>
  );
}
