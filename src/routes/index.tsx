import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sistema" },
      { name: "description", content: "Tela inicial do Sistema." },
      { property: "og:title", content: "Sistema" },
      { property: "og:description", content: "Tela inicial do Sistema." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background">
      <h1 className="text-2xl font-medium uppercase tracking-[0.35em] text-foreground">
        sistema
      </h1>
    </main>
  );
}
