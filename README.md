# BRG Tech

Sistema de gestão da manutenção de computadores e notebooks do João:
dashboard, clientes, equipamentos com componentes detalhados (todas as peças,
quantidade, novo que vira usado sozinho em 30 dias), orçamentos que viram ordem de serviço,
checklist por manutenção, pedidos de peças, financeiro, fotos de
entrada/saída, mensagens prontas de WhatsApp e PDF do orçamento.
Visual azul, preto e dourado, responsivo para celular.

A tela do orçamento abre em Resumo e mostra uma seção por vez pelos botões
(Checklist, Editar, Serviços e peças, Componentes, Fotos e Ações). Cliente e
itens do orçamento são editáveis; orçamento de teste/cancelado pode ser
excluído de vez, sem apagar ordem entregue.

Ativação: ver `docs/ativacao.md` (rodar o SQL base e os SQLs incrementais,
criar a conta do João e desativar novos cadastros no Supabase).
