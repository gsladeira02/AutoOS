import { NextResponse } from 'next/server';
import { createInfinitePayCheckout } from '@/lib/infinitepay';
import { getPlan, PlanKey } from '@/lib/plans';
import { createSupabaseAdmin } from '@/lib/supabase-server';

function getOrigin(request: Request) {
  const url = new URL(request.url);
  return process.env.NEXT_PUBLIC_APP_URL || `${url.protocol}//${url.host}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const plan = getPlan(body.planKey);
    const origin = getOrigin(request);

    const required = [body.adminName, body.email, body.password, body.phone, body.workshopName, body.address];
    if (required.some((value) => !String(value || '').trim())) {
      return NextResponse.json({ error: 'Preencha os dados obrigatórios antes de assinar.' }, { status: 400 });
    }

    const supabase = createSupabaseAdmin();
    let userId: string | null = null;

    if (supabase) {
      const { data: createdUser, error: signUpError } = await supabase.auth.admin.createUser({
        email: body.email,
        password: body.password,
        email_confirm: true,
        user_metadata: {
          name: body.adminName,
          phone: body.phone,
          workshop_name: body.workshopName
        }
      });

      if (signUpError && !signUpError.message.toLowerCase().includes('already')) {
        return NextResponse.json({ error: signUpError.message }, { status: 400 });
      }

      userId = createdUser?.user?.id ?? null;

      if (!userId) {
        const { data: users } = await supabase.auth.admin.listUsers();
        userId = users.users.find((user) => user.email === body.email)?.id ?? null;
      }
    }

    const checkout = await createInfinitePayCheckout({
      planKey: plan.key as PlanKey,
      customer: {
        name: body.adminName,
        email: body.email,
        phone_number: body.phone
      },
      company: {
        name: body.workshopName,
        document: body.cnpj
      },
      origin
    });

    if (supabase && userId) {
      const { data: workshop, error: workshopError } = await supabase
        .from('workshops')
        .insert({
          owner_id: userId,
          admin_name: body.adminName,
          cpf: body.cpf || null,
          birth_date: body.birthDate || null,
          phone: body.phone,
          email: body.email,
          name: body.workshopName,
          cnpj: body.cnpj || null,
          address: body.address,
          commercial_phone: body.commercialPhone || body.phone,
          slug: String(body.workshopName).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
        })
        .select('id')
        .single();

      if (workshopError) {
        return NextResponse.json({ error: workshopError.message }, { status: 400 });
      }

      await supabase.from('subscriptions').insert({
        workshop_id: workshop.id,
        user_id: userId,
        plan_key: plan.key,
        status: 'pending',
        amount_cents: plan.amountCents,
        order_nsu: checkout.order_nsu,
        checkout_url: checkout.url,
        grace_days: 3
      });
    }

    return NextResponse.json({
      checkoutUrl: checkout.url,
      orderNsu: checkout.order_nsu,
      handle: process.env.INFINITEPAY_HANDLE || 'sistemasos'
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erro ao criar checkout InfinitePay.' },
      { status: 500 }
    );
  }
}
