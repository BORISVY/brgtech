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

## Orçamento profissional, WhatsApp com PDF e checklist enxuto (atualização)

10. Rode o SQL `supabase/migrations/20261214140000_brgtech_checklist_enxuto.sql`
    (idempotente): orçamentos **novos** passam a nascer com o checklist enxuto de
    **8 itens** (backup, prazo/urgência, senha/acessórios, fotos de entrada,
    diagnóstico/aprovação, serviço/testes, fotos de saída, cliente avisado/pagamento).
    Ordens antigas mantêm o checklist que já têm, inclusive as de 15 itens.
11. O **PDF do orçamento** agora é um documento profissional azul/preto/dourado:
    cabeçalho BRG Tech com WhatsApp, cliente, equipamento com ilustração de
    computador ou notebook (conforme o tipo), problema/diagnóstico, listagem das
    peças cadastradas do equipamento, tabela de serviços/peças, mão de obra,
    desconto, total destacado, prazo, validade e observações.
12. **Enviar orçamento no WhatsApp (PDF)**: no celular abre o compartilhamento
    nativo com o PDF já anexado — é só escolher a conversa do cliente. No
    computador, baixa o PDF e abre a conversa com a mensagem pronta; anexe o
    arquivo baixado e envie. Envio 100% automático, sem tocar em nada, exigiria
    a API oficial do WhatsApp (conta Meta) ou um servidor com GOWA.

## Assistente por áudio/texto (atualização)

13. Para o Muse gravar cadastros/orçamentos a partir de áudio ou texto, siga
    o passo a passo em `docs/assistente-audio.md`: rodar o SQL
    `20261214150000_brgtech_assistente.sql`, criar o segredo
    `BRGTECH_ASSISTENTE_TOKEN` nos secrets do Supabase, publicar para a Edge
    Function "assistente" ser implantada e entregar o mesmo token ao Muse
    pela página segura do cofre (nunca no chat).

## Interface por botões, edição e exclusão de testes (atualização)

14. Rode o SQL `supabase/migrations/20261214160000_brgtech_exclusoes.sql`
    (idempotente). Ele libera excluir de vez somente orçamento ainda não
    aprovado ou já cancelado — útil para testes. Ordem em andamento precisa
    ser cancelada antes; ordem entregue continua no histórico e não apaga.
15. Ao abrir um orçamento, a tela começa no **Resumo** e os botões mostram uma
    parte por vez: **Checklist**, **Editar orçamento**, **Serviços e peças**,
    **Componentes**, **Fotos** e **Ações**. Em Serviços e peças dá para editar
    ou excluir cada item; em Ações ficam cancelar e excluir o orçamento.
16. Em **Clientes**, cada cadastro abre um painel por vez pelos botões
    **Equipamentos**, **Ordens** e **Editar cliente**. Também dá para excluir
    cliente cadastrado errado, desde que ele não tenha ordens/orçamentos;
    se tiver, exclua primeiro os orçamentos de teste ou mantenha o histórico.
