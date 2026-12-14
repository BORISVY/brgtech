# Architecture rules

- Keep the Vite 7 compatibility plugin translating Start-generated `rolldownOptions` into `rollupOptions` before Nitro initializes and for every environment, and disable HTML-template autodetection; publication must render through Start's SSR entry rather than the empty root HTML template.
- BRG Tech: acesso só do João (primeiro usuário aprovado; desativar cadastros no Supabase Auth depois). Ordem entregue nunca é apagada (sem policy de delete; cancelar). Formatação exige confirmação de backup (trava na UI e no banco). Lógica pura em `src/lib/brgtech.ts` com testes em `tests/`.
