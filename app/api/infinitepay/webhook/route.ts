import { NextResponse } from 'next/server';
import { createSupabaseAdmin } from '@/lib/supabase-server';

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const orderNsu = payload.order_nsu;

    if (!orderNsu) {
      return NextResponse.json({ error: 'order_nsu ausente.' }, { status: 400 });
    }

    const supabase = createSupabaseAdmin();
    if (supabase) {
      const { data: subscription } = await supabase
        .from('subscriptions')
        .select('id, plan_key')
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
            transaction_nsu: payload.transaction_nsu || null,
            invoice_slug: payload.invoice_slug || null,
            receipt_url: payload.receipt_url || null,
            payment_method: payload.capture_method || null,
            paid_amount_cents: payload.paid_amount || payload.amount || null,
            webhook_payload: payload
          })
          .eq('id', subscription.id);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: 'Webhook inválido.' }, { status: 400 });
  }
}
