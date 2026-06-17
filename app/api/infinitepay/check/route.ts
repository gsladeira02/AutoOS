import { NextResponse } from 'next/server';
import { checkInfinitePayPayment } from '@/lib/infinitepay';
import { createSupabaseAdmin } from '@/lib/supabase-server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const orderNsu = body.order_nsu || body.orderNsu;

    if (!orderNsu) {
      return NextResponse.json({ error: 'order_nsu é obrigatório.' }, { status: 400 });
    }

    const result = await checkInfinitePayPayment({
      order_nsu: orderNsu,
      transaction_nsu: body.transaction_nsu,
      slug: body.slug
    });

    if (result.paid) {
      const supabase = createSupabaseAdmin();
      if (supabase) {
        const { data: subscription } = await supabase
          .from('subscriptions')
          .select('id, plan_key, workshop_id')
          .eq('order_nsu', orderNsu)
          .maybeSingle();

        if (subscription) {
          const monthsByPlan: Record<string, number> = { mensal: 1, trimestral: 3, semestral: 6, anual: 12 };
          const expiresAt = new Date();
          expiresAt.setMonth(expiresAt.getMonth() + (monthsByPlan[subscription.plan_key] || 1));
          const graceExpiresAt = new Date(expiresAt);
          graceExpiresAt.setDate(graceExpiresAt.getDate() + 3);

          await supabase
            .from('subscriptions')
            .update({
              status: 'active',
              paid_at: new Date().toISOString(),
              expires_at: expiresAt.toISOString(),
              grace_expires_at: graceExpiresAt.toISOString(),
              transaction_nsu: body.transaction_nsu || null,
              invoice_slug: body.slug || null,
              receipt_url: body.receipt_url || null,
              payment_method: result.capture_method || null,
              paid_amount_cents: result.paid_amount || null
            })
            .eq('id', subscription.id);
        }
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erro ao consultar pagamento.' },
      { status: 500 }
    );
  }
}
