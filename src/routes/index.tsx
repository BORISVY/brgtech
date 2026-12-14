import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  Check,
  ChevronDown,
  ClipboardCheck,
  Cpu,
  FileText,
  HardDrive,
  Laptop,
  LockKeyhole,
  MemoryStick,
  MessageCircle,
  Monitor,
  MousePointerClick,
  PackageCheck,
  RefreshCcw,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Thermometer,
  Wrench,
  Zap,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ExampleVisual, HeroTechVisual } from "@/components/tech-visuals";
import { AmbientMusic } from "@/components/ambient-music";
import { WHATSAPP_JOAO, linkWhatsApp, linkWhatsAppAdaptativo } from "@/lib/brgtech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BRG Tech — Manutenção de computadores e notebooks" },
      {
        name: "description",
        content:
          "Limpeza, pasta térmica, upgrades, montagem, formatação e diagnóstico de computadores e notebooks com o João. Peça um orçamento pelo WhatsApp.",
      },
    ],
  }),
  component: Home,
});

const whatsapp = (texto: string) => linkWhatsApp(WHATSAPP_JOAO, texto);
const abrirWhatsApp = (texto: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
  event.preventDefault();
  window.open(
    linkWhatsAppAdaptativo(WHATSAPP_JOAO, texto, navigator.userAgent),
    "_blank",
    "noopener,noreferrer",
  );
};

const SERVICOS = [
  {
    icon: Thermometer,
    titulo: "Limpeza + pasta térmica",
    texto: "Para notebook ou PC esquentando, fazendo barulho ou perdendo desempenho.",
    itens: ["Limpeza interna completa", "Troca da pasta térmica", "Teste de temperatura"],
  },
  {
    icon: Zap,
    titulo: "Upgrade de performance",
    texto: "Avaliação para deixar o equipamento mais rápido sem trocar tudo de uma vez.",
    itens: ["SSD e armazenamento", "Memória RAM", "Compatibilidade conferida"],
  },
  {
    icon: RefreshCcw,
    titulo: "Formatação com backup",
    texto: "Sistema limpo e organizado, com atenção aos seus arquivos antes de apagar qualquer coisa.",
    itens: ["Backup confirmado", "Instalação do sistema", "Configuração inicial"],
  },
  {
    icon: Cpu,
    titulo: "Montagem e componentes",
    texto: "Montagem, organização interna e instalação de peças novas ou substituídas.",
    itens: ["PCs e notebooks", "Cabos organizados", "Testes finais"],
  },
  {
    icon: SearchCheck,
    titulo: "Diagnóstico",
    texto: "Investigação do problema antes do orçamento, para você saber o que realmente precisa ser feito.",
    itens: ["Causa identificada", "Orçamento detalhado", "Sem troca desnecessária"],
  },
  {
    icon: ShieldCheck,
    titulo: "Manutenção preventiva",
    texto: "Revisão para evitar superaquecimento, travamentos e paradas inesperadas.",
    itens: ["Checklist do serviço", "Fotos de entrada e saída", "Orientações de uso"],
  },
] as const;

const SINTOMAS = [
  {
    id: "quente",
    rotulo: "Está esquentando",
    titulo: "Comece pela limpeza e pela pasta térmica",
    texto:
      "Poeira acumulada e pasta térmica ressecada fazem a ventoinha trabalhar mais e o equipamento perder desempenho. A revisão interna costuma ser o primeiro passo.",
    servico: "limpeza interna e troca de pasta térmica",
  },
  {
    id: "lento",
    rotulo: "Está muito lento",
    titulo: "Pode ser hora de um upgrade",
    texto:
      "Um SSD e mais memória RAM podem mudar completamente a experiência. Antes, avalio o equipamento para indicar somente o que faz sentido para o seu uso.",
    servico: "avaliação para upgrade de SSD e memória RAM",
  },
  {
    id: "travando",
    rotulo: "Trava ou desliga",
    titulo: "O diagnóstico vem antes da troca de peças",
    texto:
      "Travamento e desligamento podem ter causas diferentes. O caminho seguro é testar, identificar a origem e só então montar o orçamento.",
    servico: "diagnóstico de travamentos e desligamentos",
  },
  {
    id: "formatar",
    rotulo: "Quero formatar",
    titulo: "Backup primeiro, sistema limpo depois",
    texto:
      "Antes da formatação, confirmamos fotos, documentos e arquivos importantes. Depois, o sistema é instalado e organizado para começar do zero com segurança.",
    servico: "formatação com backup",
  },
  {
    id: "montar",
    rotulo: "Quero montar ou melhorar",
    titulo: "Montagem pensada para o seu uso",
    texto:
      "Para trabalho, estudo ou jogos, a escolha e a instalação dos componentes precisam conversar entre si. Eu ajudo a montar ou evoluir o equipamento com organização e testes.",
    servico: "montagem ou melhoria de computador",
  },
] as const;

const EXEMPLOS = [
  {
    tipo: "desktop" as const,
    selo: "Exemplo de serviço",
    titulo: "PC gamer revisado por dentro",
    texto: "Limpeza, organização dos cabos, conferência das ventoinhas e testes para o gabinete respirar melhor.",
    tags: ["Limpeza interna", "Fluxo de ar", "Testes finais"],
  },
  {
    tipo: "notebook" as const,
    selo: "Exemplo de serviço",
    titulo: "Notebook pronto para voltar à rotina",
    texto: "Manutenção preventiva, sistema organizado e atenção ao backup para trabalhar e estudar sem dor de cabeça.",
    tags: ["Preventiva", "Backup", "Sistema limpo"],
  },
  {
    tipo: "upgrade" as const,
    selo: "Exemplo de serviço",
    titulo: "Upgrade certo, sem desperdício",
    texto: "SSD e memória RAM avaliados conforme o equipamento e o uso, para investir onde o ganho aparece.",
    tags: ["SSD", "Memória RAM", "Compatibilidade"],
  },
] as const;

const PROCESSO = [
  {
    icon: MessageCircle,
    titulo: "Você chama no WhatsApp",
    texto: "Conta o que está acontecendo e qual é o equipamento. Se tiver fotos ou modelo, já ajuda.",
  },
  {
    icon: SearchCheck,
    titulo: "Diagnóstico e orçamento",
    texto: "Eu avalio a causa e preparo um orçamento detalhado, com serviços, peças, prazo e validade.",
  },
  {
    icon: ClipboardCheck,
    titulo: "Você aprova antes",
    texto: "Nenhum serviço começa sem a sua confirmação. Backup, prazo e urgência ficam combinados.",
  },
  {
    icon: Wrench,
    titulo: "Serviço com checklist",
    texto: "O trabalho segue etapas registradas, com fotos de entrada e saída do equipamento.",
  },
  {
    icon: PackageCheck,
    titulo: "Teste e retirada",
    texto: "Antes de entregar, faço os testes finais e aviso você pelo WhatsApp.",
  },
] as const;

const DIFERENCIAIS = [
  {
    icon: FileText,
    titulo: "Orçamento em PDF",
    texto: "Serviços, peças, valores, prazo e validade organizados em um documento claro.",
  },
  {
    icon: Camera,
    titulo: "Fotos de entrada e saída",
    texto: "Registro visual do equipamento para acompanhar o antes e o depois do serviço.",
  },
  {
    icon: ClipboardCheck,
    titulo: "Checklist por manutenção",
    texto: "Backup, acessórios, diagnóstico, testes e entrega conferidos etapa por etapa.",
  },
  {
    icon: MessageCircle,
    titulo: "Atendimento direto com o João",
    texto: "Você fala com quem avalia e executa o serviço, sem intermediários.",
  },
] as const;

const FAQ = [
  {
    pergunta: "Preciso saber exatamente qual é o problema?",
    resposta:
      "Não. Você pode me contar os sintomas — lentidão, barulho, aquecimento, travamento ou erro — e eu faço a avaliação para identificar a causa antes do orçamento.",
  },
  {
    pergunta: "Você formata sem perder meus arquivos?",
    resposta:
      "Antes de formatar, confirmamos o que precisa de backup: fotos, documentos e arquivos importantes. A formatação só avança depois dessa confirmação.",
  },
  {
    pergunta: "Vale a pena colocar SSD ou mais memória no meu notebook?",
    resposta:
      "Depende do equipamento e do seu uso. Eu avalio compatibilidade e necessidade para indicar o upgrade que realmente traz ganho, sem trocar peças à toa.",
  },
  {
    pergunta: "Como recebo o orçamento?",
    resposta:
      "O orçamento pode ser enviado em PDF pelo WhatsApp, com serviços, peças, valores, prazo estimado e validade organizados.",
  },
  {
    pergunta: "O serviço começa sem minha aprovação?",
    resposta:
      "Não. Primeiro você recebe o diagnóstico e o orçamento. O serviço só começa depois da sua confirmação.",
  },
] as const;

function useReveal() {
  useEffect(() => {
    const elementos = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      elementos.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px" },
    );
    elementos.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

function BotaoWhatsApp({
  texto,
  children,
  className,
}: {
  texto: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={whatsapp(texto)}
      onClick={abrirWhatsApp(texto)}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-[0_14px_34px_rgba(37,99,235,0.38)] transition hover:-translate-y-0.5 hover:bg-blue-500 hover:shadow-[0_18px_42px_rgba(37,99,235,0.48)] active:translate-y-0 active:scale-[0.98]",
        className,
      )}
    >
      <MessageCircle className="h-5 w-5 transition group-hover:scale-110" />
      {children}
      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
    </a>
  );
}

function TituloSecao({
  selo,
  titulo,
  texto,
  escuro = false,
}: {
  selo: string;
  titulo: React.ReactNode;
  texto: string;
  escuro?: boolean;
}) {
  return (
    <div className="reveal mx-auto max-w-3xl text-center">
      <span
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.2em]",
          escuro
            ? "border-sky-300/25 bg-sky-400/10 text-sky-200"
            : "border-blue-200 bg-blue-50 text-blue-700",
        )}
      >
        <Sparkles className="h-3.5 w-3.5" />
        {selo}
      </span>
      <h2
        className={cn(
          "mt-5 font-display text-3xl font-bold leading-[1.05] tracking-[-0.04em] sm:text-5xl",
          escuro ? "text-white" : "text-slate-950",
        )}
      >
        {titulo}
      </h2>
      <p className={cn("mx-auto mt-4 max-w-2xl text-base leading-relaxed sm:text-lg", escuro ? "text-slate-300" : "text-slate-600")}>
        {texto}
      </p>
    </div>
  );
}

function Home() {
  useReveal();
  const [sintomaId, setSintomaId] = useState<(typeof SINTOMAS)[number]["id"]>("quente");
  const [faqAberta, setFaqAberta] = useState(0);
  const [rolou, setRolou] = useState(false);

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 24);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  const sintoma = useMemo(
    () => SINTOMAS.find((item) => item.id === sintomaId) ?? SINTOMAS[0],
    [sintomaId],
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-slate-950">
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-300",
          rolou
            ? "border-b border-white/10 bg-slate-950/88 shadow-[0_12px_40px_rgba(2,6,23,0.35)] backdrop-blur-xl"
            : "bg-transparent",
        )}
      >
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <a href="#inicio" aria-label="BRG Tech — início">
            <BrandLogo dark />
          </a>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-300 lg:flex" aria-label="Navegação principal">
            <a className="transition hover:text-white" href="#servicos">Serviços</a>
            <a className="transition hover:text-white" href="#diagnostico">Diagnóstico</a>
            <a className="transition hover:text-white" href="#exemplos">Exemplos</a>
            <a className="transition hover:text-white" href="#processo">Como funciona</a>
            <a className="transition hover:text-white" href="#faq">Dúvidas</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              to="/app"
              className="hidden min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-sm font-bold text-white transition hover:border-sky-300/50 hover:bg-white/10 sm:inline-flex"
            >
              <LockKeyhole className="h-4 w-4 text-sky-300" />
              Área do técnico
            </Link>
            <a
              href={whatsapp("Olá, João! Quero um orçamento de manutenção para meu computador ou notebook.")}
              onClick={abrirWhatsApp("Olá, João! Quero um orçamento de manutenção para meu computador ou notebook.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-blue-600 px-4 text-sm font-bold text-white shadow-[0_10px_28px_rgba(37,99,235,0.42)] transition hover:-translate-y-0.5 hover:bg-blue-500"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Pedir orçamento</span>
              <span className="sm:hidden">WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section id="inicio" className="relative isolate overflow-hidden bg-slate-950 pb-20 pt-32 text-white sm:pb-28 sm:pt-40">
          <div className="tech-grid-dark absolute inset-0 -z-10" />
          <div className="absolute -left-40 top-24 -z-10 h-96 w-96 rounded-full bg-blue-600/28 blur-3xl" />
          <div className="absolute -right-32 top-64 -z-10 h-[28rem] w-[28rem] rounded-full bg-sky-400/18 blur-3xl" />
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:px-8">
            <div className="anim-rise">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-sky-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-sky-200">
                <span className="h-2 w-2 rounded-full bg-sky-300 anim-pulse-dot" />
                Página oficial do técnico
              </span>
              <h1 className="mt-6 max-w-3xl font-display text-[2.75rem] font-bold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
                Seu computador rápido, frio e{" "}
                <span className="text-brand-gradient">pronto para trabalhar.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl">
                Manutenção de computadores e notebooks com diagnóstico claro, orçamento detalhado e
                atendimento direto com o João — da limpeza e pasta térmica ao upgrade que realmente vale a pena.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <BotaoWhatsApp texto="Olá, João! Quero um orçamento de manutenção para meu computador ou notebook.">
                  Pedir orçamento no WhatsApp
                </BotaoWhatsApp>
                <a
                  href="#diagnostico"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:-translate-y-0.5 hover:border-sky-300/50 hover:bg-white/10"
                >
                  <MousePointerClick className="h-5 w-5 text-sky-300" />
                  Descobrir o que meu PC precisa
                </a>
              </div>
              <div className="mt-9 grid max-w-2xl grid-cols-1 gap-3 text-sm text-slate-300 sm:grid-cols-3">
                {[
                  [BadgeCheck, "Orçamento antes do serviço"],
                  [Camera, "Fotos de entrada e saída"],
                  [ClipboardCheck, "Checklist em cada ordem"],
                ].map(([Icon, texto]) => {
                  const ItemIcon = Icon as typeof BadgeCheck;
                  return (
                    <div key={texto as string} className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.045] px-3.5 py-3">
                      <ItemIcon className="h-5 w-5 shrink-0 text-sky-300" />
                      <span className="font-semibold leading-snug">{texto as string}</span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-6 text-sm font-semibold text-slate-400">
                João · WhatsApp <span className="text-white">{WHATSAPP_JOAO}</span>
              </p>
            </div>
            <HeroTechVisual className="anim-pop lg:pl-4" />
          </div>
        </section>

        {/* SERVIÇOS */}
        <section id="servicos" className="relative scroll-mt-24 overflow-hidden bg-white py-20 sm:py-28">
          <div className="tech-grid-light absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,black,transparent)]" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <TituloSecao
              selo="Serviços"
              titulo={<>Manutenção completa, <span className="text-blue-600">sem complicação</span></>}
              texto="Do problema mais simples ao upgrade completo: primeiro entendo o equipamento e o seu uso, depois indico o serviço certo."
            />
            <div className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {SERVICOS.map((servico, index) => {
                const Icon = servico.icon;
                return (
                  <article
                    key={servico.titulo}
                    className="reveal group relative overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-[0_16px_44px_rgba(15,23,42,0.07)] transition duration-300 hover:-translate-y-1.5 hover:border-blue-300 hover:shadow-[0_24px_58px_rgba(37,99,235,0.16)] sm:p-7"
                    style={{ transitionDelay: `${index * 35}ms` }}
                  >
                    <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-blue-500/10 blur-2xl transition group-hover:bg-blue-500/20" />
                    <div className="relative">
                      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-950 text-sky-300 shadow-[0_12px_28px_rgba(2,6,23,0.25)] transition group-hover:scale-105 group-hover:bg-blue-600 group-hover:text-white">
                        <Icon className="h-7 w-7" />
                      </span>
                      <h3 className="mt-6 font-display text-2xl font-bold tracking-[-0.035em] text-slate-950">
                        {servico.titulo}
                      </h3>
                      <p className="mt-3 leading-relaxed text-slate-600">{servico.texto}</p>
                      <ul className="mt-5 space-y-2.5">
                        {servico.itens.map((item) => (
                          <li key={item} className="flex items-center gap-2.5 text-sm font-semibold text-slate-700">
                            <span className="grid h-5 w-5 place-items-center rounded-full bg-blue-50 text-blue-600">
                              <Check className="h-3.5 w-3.5" />
                            </span>
                            {item}
                          </li>
                        ))}
                      </ul>
                      <a
                        href={whatsapp(`Olá, João! Quero saber mais sobre ${servico.titulo.toLowerCase()} para meu equipamento.`)}
                        onClick={abrirWhatsApp(`Olá, João! Quero saber mais sobre ${servico.titulo.toLowerCase()} para meu equipamento.`)}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-blue-700 transition hover:gap-3 hover:text-blue-500"
                      >
                        Perguntar sobre este serviço <ArrowRight className="h-4 w-4" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* DIAGNÓSTICO INTERATIVO */}
        <section id="diagnostico" className="relative scroll-mt-24 overflow-hidden bg-slate-950 py-20 text-white sm:py-28">
          <div className="tech-grid-dark absolute inset-0 opacity-80" />
          <div className="absolute left-1/2 top-0 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-blue-600/20 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <TituloSecao
              escuro
              selo="Diagnóstico rápido"
              titulo={<>O que seu equipamento está <span className="text-brand-gradient">tentando dizer?</span></>}
              texto="Escolha o sintoma mais parecido com o seu caso. Eu mostro o caminho provável e já preparo a mensagem para o WhatsApp."
            />

            <div className="reveal mt-14 grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1" role="tablist" aria-label="Sintomas do equipamento">
                {SINTOMAS.map((item) => {
                  const ativo = item.id === sintomaId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={ativo}
                      onClick={() => setSintomaId(item.id)}
                      className={cn(
                        "group flex min-h-16 items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition duration-300 active:scale-[0.99]",
                        ativo
                          ? "border-sky-300/60 bg-blue-600 text-white shadow-[0_18px_42px_rgba(37,99,235,0.42)]"
                          : "border-white/10 bg-white/[0.045] text-slate-200 hover:border-sky-300/35 hover:bg-white/[0.08]",
                      )}
                    >
                      <span className="font-display text-lg font-bold tracking-[-0.025em]">{item.rotulo}</span>
                      <span
                        className={cn(
                          "grid h-9 w-9 shrink-0 place-items-center rounded-full transition",
                          ativo ? "bg-white text-blue-700" : "bg-white/8 text-sky-300 group-hover:bg-sky-400/15",
                        )}
                      >
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div key={sintoma.id} className="glass-dark anim-pop relative overflow-hidden rounded-[2rem] p-6 sm:p-9">
                <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-blue-500/25 blur-3xl" />
                <div className="relative">
                  <span className="inline-flex items-center gap-2 rounded-full bg-sky-400/12 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-sky-200">
                    <SearchCheck className="h-4 w-4" /> Recomendação inicial
                  </span>
                  <h3 className="mt-6 max-w-xl font-display text-3xl font-bold leading-tight tracking-[-0.04em] sm:text-4xl">
                    {sintoma.titulo}
                  </h3>
                  <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-300">{sintoma.texto}</p>
                  <div className="mt-7 grid gap-3 sm:grid-cols-3">
                    {["Avaliação do equipamento", "Orçamento detalhado", "Aprovação antes do serviço"].map((item) => (
                      <div key={item} className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/[0.05] p-3.5 text-sm font-semibold text-slate-200">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                        {item}
                      </div>
                    ))}
                  </div>
                  <BotaoWhatsApp
                    className="mt-8"
                    texto={`Olá, João! Meu equipamento apresenta este sintoma: ${sintoma.rotulo.toLowerCase()}. Quero uma avaliação para ${sintoma.servico}.`}
                  >
                    Enviar este caso para o João
                  </BotaoWhatsApp>
                  <p className="mt-4 text-sm text-slate-400">
                    Isto é uma orientação inicial. O diagnóstico final é feito com o equipamento em mãos.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* EXEMPLOS */}
        <section id="exemplos" className="scroll-mt-24 bg-slate-50 py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <TituloSecao
              selo="Exemplos de serviços"
              titulo={<>Computadores e notebooks <span className="text-blue-600">bem cuidados</span></>}
              texto="Exemplos visuais dos tipos de trabalho realizados na BRG Tech. Cada equipamento recebe avaliação própria antes do orçamento."
            />
            <div className="mt-14 grid gap-6 lg:grid-cols-3">
              {EXEMPLOS.map((exemplo, index) => (
                <article
                  key={exemplo.titulo}
                  className="reveal group overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_18px_48px_rgba(15,23,42,0.08)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_64px_rgba(37,99,235,0.18)]"
                  style={{ transitionDelay: `${index * 45}ms` }}
                >
                  <div className="relative overflow-hidden">
                    <ExampleVisual type={exemplo.tipo} className="aspect-[32/21] object-cover transition duration-500 group-hover:scale-[1.035]" />
                    <span className="absolute left-4 top-4 rounded-full bg-white/92 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-blue-700 shadow backdrop-blur">
                      {exemplo.selo}
                    </span>
                  </div>
                  <div className="p-6 sm:p-7">
                    <h3 className="font-display text-2xl font-bold tracking-[-0.035em] text-slate-950">{exemplo.titulo}</h3>
                    <p className="mt-3 leading-relaxed text-slate-600">{exemplo.texto}</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {exemplo.tags.map((tag) => (
                        <span key={tag} className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="reveal mt-8 grid gap-4 rounded-[2rem] bg-slate-950 p-6 text-white shadow-[0_24px_64px_rgba(2,6,23,0.28)] sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-blue-600 text-white shadow-[0_12px_30px_rgba(37,99,235,0.45)]">
                  <Laptop className="h-7 w-7" />
                </span>
                <div>
                  <h3 className="font-display text-2xl font-bold tracking-[-0.035em]">Não sabe se o seu equipamento tem solução?</h3>
                  <p className="mt-1 text-slate-300">Manda o modelo e o sintoma no WhatsApp. Eu te digo o próximo passo.</p>
                </div>
              </div>
              <BotaoWhatsApp texto="Olá, João! Quero saber se meu computador ou notebook tem solução. Posso te passar o modelo e o problema?">
                Perguntar agora
              </BotaoWhatsApp>
            </div>
          </div>
        </section>

        {/* PROCESSO + DIFERENCIAIS */}
        <section id="processo" className="relative scroll-mt-24 overflow-hidden bg-white py-20 sm:py-28">
          <div className="absolute right-0 top-20 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <TituloSecao
              selo="Como funciona"
              titulo={<>Você acompanha tudo, <span className="text-blue-600">do diagnóstico à entrega</span></>}
              texto="Um processo simples e transparente para você saber o que será feito, quanto custa e em que etapa o equipamento está."
            />

            <div className="relative mt-16 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
              <div className="absolute left-0 right-0 top-8 hidden h-px bg-gradient-to-r from-transparent via-blue-300 to-transparent xl:block" />
              {PROCESSO.map((passo, index) => {
                const Icon = passo.icon;
                return (
                  <article key={passo.titulo} className="reveal relative rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-[0_16px_42px_rgba(15,23,42,0.06)] transition hover:-translate-y-1 hover:border-blue-300" style={{ transitionDelay: `${index * 40}ms` }}>
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-slate-950 text-sky-300 shadow-[0_14px_32px_rgba(2,6,23,0.24)]">
                        <Icon className="h-8 w-8" />
                      </span>
                      <span className="font-display text-4xl font-bold text-blue-100">0{index + 1}</span>
                    </div>
                    <h3 className="mt-6 font-display text-xl font-bold tracking-[-0.03em] text-slate-950">{passo.titulo}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{passo.texto}</p>
                  </article>
                );
              })}
            </div>

            <div className="mt-16 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {DIFERENCIAIS.map((item, index) => {
                const Icon = item.icon;
                return (
                  <article key={item.titulo} className="reveal rounded-[1.75rem] bg-blue-50/80 p-6 ring-1 ring-blue-100 transition hover:bg-blue-50 hover:ring-blue-200" style={{ transitionDelay: `${index * 40}ms` }}>
                    <Icon className="h-8 w-8 text-blue-600" />
                    <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.03em] text-slate-950">{item.titulo}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.texto}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SOBRE / CONFIANÇA */}
        <section className="bg-slate-950 py-20 text-white sm:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
            <div className="reveal relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-blue-700 via-blue-900 to-slate-950 p-7 shadow-[0_28px_72px_rgba(37,99,235,0.28)] sm:p-9">
              <div className="tech-grid-dark absolute inset-0 opacity-70" />
              <div className="relative">
                <BrandLogo dark />
                <p className="mt-10 font-display text-4xl font-bold leading-tight tracking-[-0.045em] sm:text-5xl">
                  Tecnologia com atendimento humano.
                </p>
                <p className="mt-5 max-w-lg text-lg leading-relaxed text-blue-100">
                  Na BRG Tech, você não entrega seu equipamento para um balcão sem rosto. Você fala direto
                  com o João, entende o diagnóstico e aprova o serviço antes de começar.
                </p>
                <div className="mt-8 flex flex-wrap gap-2">
                  {["Computadores", "Notebooks", "Upgrades", "Montagem"].map((item) => (
                    <span key={item} className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="reveal">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-sky-300">Por que a BRG Tech?</span>
              <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-[-0.04em] sm:text-5xl">
                Clareza antes, durante e depois do serviço.
              </h2>
              <div className="mt-9 space-y-4">
                {[
                  [Monitor, "Equipamento identificado", "Cliente, modelo, componentes e problema ficam registrados na ordem de serviço."],
                  [HardDrive, "Backup tratado com seriedade", "Formatação só avança depois da confirmação sobre os arquivos importantes."],
                  [MemoryStick, "Upgrade com critério", "A peça indicada precisa ser compatível e fazer sentido para o seu uso."],
                  [ShieldCheck, "Testes antes da entrega", "O serviço termina com conferência e testes finais, não apenas com a montagem."],
                ].map(([Icon, titulo, texto]) => {
                  const ItemIcon = Icon as typeof Monitor;
                  return (
                    <div key={titulo as string} className="flex gap-4 rounded-3xl border border-white/10 bg-white/[0.045] p-5 transition hover:border-sky-300/35 hover:bg-white/[0.07]">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blue-600/20 text-sky-300 ring-1 ring-sky-300/20">
                        <ItemIcon className="h-6 w-6" />
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-bold">{titulo as string}</h3>
                        <p className="mt-1 leading-relaxed text-slate-400">{texto as string}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <TituloSecao
              selo="Dúvidas frequentes"
              titulo={<>Antes de chamar, <span className="text-blue-600">talvez isto ajude</span></>}
              texto="Respostas diretas para as perguntas mais comuns. Se a sua dúvida for outra, chama no WhatsApp."
            />
            <div className="mt-12 space-y-3">
              {FAQ.map((item, index) => {
                const aberta = faqAberta === index;
                return (
                  <div key={item.pergunta} className={cn("reveal overflow-hidden rounded-3xl border transition", aberta ? "border-blue-300 bg-blue-50/70 shadow-[0_18px_44px_rgba(37,99,235,0.12)]" : "border-slate-200 bg-white hover:border-blue-200")}>
                    <button
                      type="button"
                      aria-expanded={aberta}
                      onClick={() => setFaqAberta(aberta ? -1 : index)}
                      className="flex min-h-16 w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-7"
                    >
                      <span className="font-display text-lg font-bold tracking-[-0.025em] text-slate-950">{item.pergunta}</span>
                      <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full transition", aberta ? "rotate-180 bg-blue-600 text-white" : "bg-slate-100 text-slate-600")}>
                        <ChevronDown className="h-5 w-5" />
                      </span>
                    </button>
                    <div className={cn("grid transition-all duration-300", aberta ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                      <div className="overflow-hidden">
                        <p className="px-5 pb-6 leading-relaxed text-slate-600 sm:px-7">{item.resposta}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section id="contato" className="relative scroll-mt-24 overflow-hidden bg-slate-950 py-20 text-white sm:py-28">
          <div className="tech-grid-dark absolute inset-0" />
          <div className="absolute left-1/2 top-1/2 h-96 w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/24 blur-3xl" />
          <div className="reveal relative mx-auto max-w-4xl px-4 text-center sm:px-6">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-blue-600 shadow-[0_18px_44px_rgba(37,99,235,0.48)]">
              <Wrench className="h-8 w-8" />
            </span>
            <h2 className="mt-7 font-display text-4xl font-bold leading-[1.02] tracking-[-0.05em] sm:text-6xl">
              Pronto para deixar seu equipamento <span className="text-brand-gradient">como novo?</span>
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">
              Chama o João no WhatsApp, conta o problema e receba o próximo passo com clareza.
            </p>
            <BotaoWhatsApp
              className="anim-glow mt-9 px-8"
              texto="Olá, João! Quero um orçamento de manutenção para meu computador ou notebook."
            >
              Chamar no WhatsApp · {WHATSAPP_JOAO}
            </BotaoWhatsApp>
            <p className="mt-5 text-sm text-slate-400">Atendimento direto com o técnico · Orçamento antes do serviço</p>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-black py-10 text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
          <BrandLogo dark />
          <p className="max-w-md text-sm leading-relaxed">
            Manutenção de computadores e notebooks com diagnóstico, checklist e orçamento detalhado.
          </p>
          <div className="flex flex-wrap justify-center gap-2 text-sm font-bold">
            <a href="#servicos" className="rounded-full border border-white/10 px-4 py-2 transition hover:border-sky-300/40 hover:text-white">Serviços</a>
            <a href="#exemplos" className="rounded-full border border-white/10 px-4 py-2 transition hover:border-sky-300/40 hover:text-white">Exemplos</a>
            <Link to="/app" className="rounded-full border border-white/10 px-4 py-2 transition hover:border-sky-300/40 hover:text-white">Área do técnico</Link>
          </div>
        </div>
        <p className="mx-auto mt-8 max-w-7xl px-4 text-center text-xs text-slate-600 sm:px-6 lg:px-8">
          BRG Tech · João · WhatsApp {WHATSAPP_JOAO}
        </p>
      </footer>

      <AmbientMusic />

      <a
        href={whatsapp("Olá, João! Quero um orçamento de manutenção para meu computador ou notebook.")}
        onClick={abrirWhatsApp("Olá, João! Quero um orçamento de manutenção para meu computador ou notebook.")}
        target="_blank"
        rel="noreferrer"
        aria-label="Pedir orçamento pelo WhatsApp"
        className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-blue-600 text-white shadow-[0_18px_42px_rgba(37,99,235,0.48)] transition hover:-translate-y-1 hover:bg-blue-500 active:scale-95 sm:bottom-7 sm:right-7"
      >
        <MessageCircle className="h-7 w-7" />
        <span className="absolute right-1 top-1 h-3 w-3 rounded-full border-2 border-white bg-sky-300 anim-pulse-dot" />
      </a>
    </div>
  );
}
