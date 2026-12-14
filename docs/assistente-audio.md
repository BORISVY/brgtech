# Assistente por áudio/texto — ativação e uso

Com isso ativo, o João manda um áudio ou texto no Muse ("cadastra o cliente
fulano, notebook tal, orçamento de limpeza por 150") e o Muse grava direto
no BRG Tech, sem preencher tela por tela. **O Muse sempre confirma os dados
com o João antes de gravar e nunca envia WhatsApp ao cliente sem aprovação.**
A função só lê e grava dados do sistema; ela não manda mensagem para ninguém.

## Como funciona (segurança)

```
João (áudio/texto) → Muse → Edge Function "assistente" → banco do BRG Tech
                     token no cofre   confere o token e usa
                     do Muse         a service role só no servidor
```

- A função exige o segredo `BRGTECH_ASSISTENTE_TOKEN` no header
  `x-brgtech-token`. Sem ele, ou errado: erro 401, nada é gravado.
- A chave poderosa do banco (service role) só existe dentro da função, no
  servidor. Ela nunca vai para o navegador, para o GitHub nem para o chat.
- O token também nunca vai para o GitHub nem para o chat: ele fica nos
  secrets do Supabase e no cofre seguro do Muse.
- Toda ação fica registrada na tabela `assistente_acoes` (auditoria), e
  gravações aceitam `idempotency_key` para a mesma requisição repetida não
  duplicar cadastro nem orçamento.
- Cliente com WhatsApp já cadastrado não duplica: a função devolve o
  cliente existente e avisa.

## Ativação (uma vez só)

1. **Rode o SQL** `supabase/migrations/20261214150000_brgtech_assistente.sql`
   no SQL Editor do Supabase/Lovable Cloud (idempotente, só cria a tabela de
   auditoria).
2. **Crie o token**: gere uma senha longa e aleatória (mínimo 32 caracteres;
   pode usar um gerador de senhas). Guarde só para os dois próximos passos —
   não mande no chat.
3. **Coloque o token nos secrets do Supabase**: no painel do projeto
   (Supabase ou Lovable Cloud) → Edge Functions → Secrets → adicione
   `BRGTECH_ASSISTENTE_TOKEN` com o valor criado.
4. **Publique o código** (GitHub → sincronizar no Lovable) para a função
   `supabase/functions/assistente` ser implantada. Se o Lovable não implantar
   a função sozinho, peça para ele fazer o deploy da Edge Function
   "assistente" (o `supabase/config.toml` já marca `verify_jwt = false`
   porque a autenticação é o token).
5. **Entregue o mesmo token ao Muse pelo cofre seguro**: o Muse vai te
   mandar um link de página segura (conexão `custom.brgtech`); cole o token
   lá. Nunca cole no chat.
6. **Teste com cliente fictício**: peça no Muse algo como "cadastra um
   cliente de teste, Zé Teste, WhatsApp 17 99999-0000, notebook Dell, e cria
   um orçamento de limpeza por 100 reais". Confira no sistema se apareceu,
   depois cancele a ordem de teste.

## Ações disponíveis (JSON `{ "acao": ..., "dados": {...} }`)

| Ação | O que faz | Dados principais |
| --- | --- | --- |
| `ping` | Testa token e função | — |
| `buscar_clientes` | Busca por nome/telefone, com equipamentos | `termo`, `limite` |
| `cadastrar_cliente` | Cadastra (não duplica pelo WhatsApp) | `nome`, `whatsapp`, `endereco`, `observacoes` |
| `cadastrar_equipamento` | Computador/notebook do cliente | `cliente_id`, `tipo`, `marca_modelo`, `numero_serie` |
| `cadastrar_componentes` | Peças em lote, com quantidade/condição/data | `equipamento_id`, `componentes[]` (tipo, marca, modelo, specs, quantidade, condicao novo/usado, data_instalacao) |
| `criar_orcamento` | Orçamento/ordem com itens e checklist automático | `cliente_id`, `equipamento_id`, `problema`, `itens[]` (tipo, descricao, quantidade, custo, valor_venda), `mao_obra`, `desconto`, `prazo_dias`, `urgente`, `tem_formatacao`, `backup_status`, `validade_orcamento` |
| `listar_ordens` | Ordens recentes, filtráveis por status | `status`, `limite` |
| `atualizar_status` | Muda o status (respeita a trava de backup) | `numero` ou `ordem_id`, `status` |
| `marcar_checklist` | Marca/desmarca item do checklist | `numero` ou `ordem_id`, `titulo_contem` ou `item_id`, `feito` |
| `lancar_financeiro` | Entrada/saída, ligada ou não a uma ordem | `tipo`, `descricao`, `valor`, `forma_pagamento`, `status`, `vencimento`, `numero` |
| `resumo` | Ordens abertas, prontos, a receber, recebido no mês | — |

Status da ordem: `orcamento_enviado`, `aprovado`, `aguardando_peca`,
`em_manutencao`, `pronto`, `entregue`, `cancelado`.
Backup: `pendente`, `precisa_backup`, `backup_feito`, `nao_precisa`,
`autorizou_apagar`.

Exemplo de gravação com idempotência:

```json
{
  "acao": "criar_orcamento",
  "idempotency_key": "audio-2026-12-14-cliente-x-limpeza",
  "dados": {
    "cliente_id": "uuid-do-cliente",
    "problema": "Notebook esquentando",
    "itens": [{ "tipo": "servico", "descricao": "Limpeza completa", "valor_venda": 120 }],
    "mao_obra": 0, "prazo_dias": 3, "urgente": false
  }
}
```

## Limites honestos

- Sem os passos de ativação (SQL, segredo, deploy da função e token no
  cofre), nada funciona — e nenhum deles foi feito automaticamente.
- Fotos de entrada/saída, PDF do orçamento e envio no WhatsApp continuam
  nas telas do sistema; o assistente não cobre isso.
- Não existe ação de apagar: ordem se cancela pelo status, como no sistema.
- Se o token vazar, troque o valor nos secrets do Supabase e reconecte no
  Muse; o antigo para de funcionar na hora.
