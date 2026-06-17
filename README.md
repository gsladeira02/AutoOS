# AutoOS - Mobile First + Checkout real InfinitePay

Sistema SaaS para oficinas mecânicas, auto centers e pequenos centros automotivos.

## O que está pronto

- Página pública do AutoOS.
- Cadastro da oficina.
- Checkout real da InfinitePay com `INFINITEPAY_HANDLE=sistemasos`.
- Redirecionamento para checkout da InfinitePay, sem botão de pagamento aprovado.
- Retorno do pagamento com consulta `payment_check`.
- Webhook InfinitePay para ativar assinatura.
- Bloqueio preparado por assinatura: status, vencimento e 3 dias de tolerância.
- Painel mobile-first com navegação inferior.
- Clientes com múltiplos veículos.
- Ordem de serviço.
- Estoque.
- Entrada de NF-e por XML para alimentar estoque.
- Rota fiscal para emissão de NF-e/NFS-e via provedor real.
- SQL inicial para Supabase.

## Rodar localmente

```bash
npm install
npm run dev
```

Acesse:

```bash
http://localhost:3000
```

## Configurar variáveis no Vercel

Crie as variáveis abaixo no Vercel:

```env
NEXT_PUBLIC_APP_URL=https://seu-dominio.vercel.app
INFINITEPAY_HANDLE=sistemasos
NEXT_PUBLIC_SUPABASE_URL=sua_url_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_anon_key
SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key
```

Para emissão fiscal real:

```env
FISCAL_PROVIDER_API_URL=https://api-do-seu-provedor/emitir
FISCAL_PROVIDER_API_KEY=sua_chave
FISCAL_PROVIDER_COMPANY_ID=id_da_empresa_no_provedor
```

## InfinitePay

O checkout é criado em:

```txt
POST https://api.checkout.infinitepay.io/links
```

Payload enviado pelo AutoOS:

```json
{
  "handle": "sistemasos",
  "redirect_url": "https://seu-dominio.vercel.app/checkout/retorno",
  "webhook_url": "https://seu-dominio.vercel.app/api/infinitepay/webhook",
  "order_nsu": "AUTOOS-...",
  "customer": {
    "name": "Nome do cliente",
    "email": "cliente@email.com",
    "phone_number": "+5527999999999"
  },
  "items": [
    {
      "quantity": 1,
      "price": 6990,
      "description": "AutoOS - Plano Mensal"
    }
  ]
}
```

Depois do pagamento, o AutoOS consulta:

```txt
POST https://api.checkout.infinitepay.io/payment_check
```

E também recebe webhook em:

```txt
/api/infinitepay/webhook
```

## Supabase

1. Crie um projeto no Supabase.
2. Copie as chaves para o Vercel.
3. Rode `supabase/schema.sql` no SQL Editor.
4. Faça deploy no Vercel.

## Observação importante sobre nota fiscal

A entrada de NF-e por XML já funciona como leitura e lançamento no estoque.

Para emitir nota fiscal de verdade, o sistema precisa de um provedor fiscal real, dados tributários da oficina, certificado digital e configurações municipais/estaduais. A rota `/api/fiscal/emitir` já está preparada para enviar o payload ao provedor escolhido.
