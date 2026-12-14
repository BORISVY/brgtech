# Ativação da BRG Tech

1. No Lovable, confirme que o Lovable Cloud/Supabase está conectado (já estava ao criar o projeto).
2. Rode o SQL único `supabase/migrations/20261214120000_brgtech_base.sql` no SQL Editor.
3. Sincronize/publique pelo Lovable e abra o sistema.
4. Em "Primeiro acesso: criar minha conta", crie a conta do João (o primeiro usuário entra aprovado automaticamente). Se o Supabase pedir confirmação por e-mail, confirme e depois entre.
5. **Desative novos cadastros**: Supabase → Authentication → Providers → Email → desligar "Allow new users to sign up". Assim só o João acessa.
6. Cadastre o primeiro cliente/equipamento e crie um orçamento para testar o checklist, WhatsApp e PDF.

WhatsApp de atendimento exibido no sistema: 17 99673-6064.
As mensagens de WhatsApp apenas abrem a conversa com texto pronto — nada é enviado automaticamente.

## Componentes detalhados + checklist visível (atualização)

7. Rode também o SQL incremental `supabase/migrations/20261214130000_brgtech_componentes.sql`
   (idempotente; não mexe no SQL base já rodado).
8. Em **Clientes**, cada equipamento tem o botão **"Ver / adicionar componentes"**: cadastre
   todas as peças (processador, placa-mãe, memórias, armazenamento, placa de vídeo, fonte,
   gabinete, ventoinhas, cooler, bateria, tela e outros), com marca, modelo, campos próprios
   de cada tipo, quantidade (2 pentes de RAM, 3 ventoinhas…), nº de série, condição
   novo/usado e data de instalação/cadastro. Peça **nova vira "usado" automaticamente
   30 dias** após essa data — o sistema mostra "Novo · vira usado em X dias" até lá.
9. O **checklist** de cada orçamento fica no topo da tela da ordem (botão "✓ Checklist"
   no cabeçalho e selo de progresso na lista de ordens). Ele é gerado ao criar o orçamento;
   se algum orçamento antigo estiver sem, use o botão **"Gerar checklist padrão"** dentro dele.
