import { getPlan, PlanKey } from './plans';

export type InfinitePayCheckoutInput = {
  planKey: PlanKey;
  customer: {
    name: string;
    email: string;
    phone_number?: string;
  };
  company: {
    name: string;
    document?: string;
  };
  orderNsu?: string;
  origin: string;
};

export type InfinitePayCheckoutResponse = {
  url: string;
  order_nsu: string;
  payload: Record<string, unknown>;
};

const INFINITEPAY_LINK_ENDPOINT = 'https://api.checkout.infinitepay.io/links';
const INFINITEPAY_CHECK_ENDPOINT = 'https://api.checkout.infinitepay.io/payment_check';

function cleanPhone(phone?: string) {
  const digits = (phone ?? '').replace(/\D/g, '');
  if (!digits) return undefined;
  return digits.startsWith('55') ? `+${digits}` : `+55${digits}`;
}

export function makeOrderNsu(prefix = 'AUTOOS') {
  const randomPart = Math.random().toString(36).slice(2, 9).toUpperCase();
  return `${prefix}-${Date.now()}-${randomPart}`;
}

export async function createInfinitePayCheckout(input: InfinitePayCheckoutInput): Promise<InfinitePayCheckoutResponse> {
  const plan = getPlan(input.planKey);
  const handle = process.env.INFINITEPAY_HANDLE || 'sistemasos';
  const orderNsu = input.orderNsu || makeOrderNsu();
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || input.origin).replace(/\/$/, '');

  const payload = {
    handle,
    redirect_url: `${baseUrl}/checkout/retorno`,
    webhook_url: `${baseUrl}/api/infinitepay/webhook`,
    order_nsu: orderNsu,
    customer: {
      name: input.customer.name,
      email: input.customer.email,
      phone_number: cleanPhone(input.customer.phone_number)
    },
    items: [
      {
        quantity: 1,
        price: plan.amountCents,
        description: `AutoOS - Plano ${plan.name} (${plan.billingLabel})`
      }
    ]
  };

  const response = await fetch(INFINITEPAY_LINK_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    cache: 'no-store'
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data?.url) {
    throw new Error(data?.message || data?.error || 'Não foi possível criar o checkout InfinitePay.');
  }

  return {
    url: data.url,
    order_nsu: orderNsu,
    payload
  };
}

export async function checkInfinitePayPayment(input: {
  order_nsu: string;
  transaction_nsu?: string | null;
  slug?: string | null;
}) {
  const payload = {
    handle: process.env.INFINITEPAY_HANDLE || 'sistemasos',
    order_nsu: input.order_nsu,
    transaction_nsu: input.transaction_nsu,
    slug: input.slug
  };

  const response = await fetch(INFINITEPAY_CHECK_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    cache: 'no-store'
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.message || data?.error || 'Não foi possível consultar o pagamento InfinitePay.');
  }

  return data as {
    success?: boolean;
    paid?: boolean;
    amount?: number;
    paid_amount?: number;
    installments?: number;
    capture_method?: string;
  };
}
