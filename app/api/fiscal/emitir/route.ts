import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const providerUrl = process.env.FISCAL_PROVIDER_API_URL;
    const providerKey = process.env.FISCAL_PROVIDER_API_KEY;
    const companyId = process.env.FISCAL_PROVIDER_COMPANY_ID;

    if (!providerUrl || !providerKey || !companyId) {
      return NextResponse.json(
        {
          error: 'Provedor fiscal não configurado.',
          message:
            'Configure FISCAL_PROVIDER_API_URL, FISCAL_PROVIDER_API_KEY e FISCAL_PROVIDER_COMPANY_ID para emitir NF real. O AutoOS já envia o payload pronto para integração.'
        },
        { status: 412 }
      );
    }

    const fiscalPayload = {
      company_id: companyId,
      type: body.type,
      customer: body.customer,
      vehicle: body.vehicle,
      items: body.items,
      services: body.services,
      totals: body.totals,
      observations: body.observations,
      external_id: body.workOrderNumber
    };

    const response = await fetch(providerUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${providerKey}`
      },
      body: JSON.stringify(fiscalPayload),
      cache: 'no-store'
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message || data?.error || 'Erro ao emitir documento fiscal.', details: data },
        { status: response.status }
      );
    }

    return NextResponse.json({ ok: true, fiscalDocument: data });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erro inesperado no módulo fiscal.' },
      { status: 500 }
    );
  }
}
