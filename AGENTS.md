# Architecture rules

- Keep the Vite 7 compatibility plugin translating Start-generated `rolldownOptions` into `rollupOptions` before Nitro initializes and for every environment, and disable HTML-template autodetection; publication must render through Start's SSR entry rather than the empty root HTML template.
- BRG Tech: acesso só do João (primeiro usuário aprovado; desativar cadastros no Supabase Auth depois). Ordem entregue nunca é apagada (sem policy de delete; cancelar). Formatação exige confirmação de backup (trava na UI e no banco). Lógica pura em `src/lib/brgtech.ts` com testes em `tests/`.
- Componentes por equipamento em `equipamento_componentes` (specs jsonb por tipo, quantidade); condição efetiva calculada em `condicaoComponente`: novo vira usado a partir de 30 dias da data_instalacao, sem ação manual. Checklist sempre visível no topo da tela da ordem, com botão de gerar itens padrão que faltam.
- Loader "Preparando a BRG Tech…" só na carga inicial: revalidação de sessão (SIGNED_IN ao voltar para a aba) nunca volta a loading nem desmonta a tela. Formulários usam useDraftState (src/lib/draft.ts, sessionStorage) para não perder rascunho ao trocar de aba/rota.
