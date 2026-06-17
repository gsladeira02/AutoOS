import { NextResponse } from 'next/server';

function pick(xml: string, tag: string) {
  const match = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return match?.[1]?.trim() || '';
}

function pickAll(xml: string, tag: string) {
  return Array.from(xml.matchAll(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'gi')), (match) => match[1]);
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('xml');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Envie um arquivo XML de NF-e.' }, { status: 400 });
    }

    const xml = await file.text();
    const dets = pickAll(xml, 'det');
    const items = dets.map((det, index) => ({
      line: index + 1,
      sku: pick(det, 'cProd'),
      description: pick(det, 'xProd'),
      ncm: pick(det, 'NCM'),
      cfop: pick(det, 'CFOP'),
      unit: pick(det, 'uCom') || 'UN',
      quantity: Number(pick(det, 'qCom') || 0),
      cost: Number(pick(det, 'vUnCom') || 0),
      total: Number(pick(det, 'vProd') || 0)
    }));

    const invoice = {
      accessKey: pick(xml, 'chNFe') || pick(xml, 'Id')?.replace('NFe', ''),
      number: pick(xml, 'nNF'),
      series: pick(xml, 'serie'),
      issueDate: pick(xml, 'dhEmi') || pick(xml, 'dEmi'),
      supplier: {
        name: pick(xml, 'xNome'),
        cnpj: pick(xml, 'CNPJ')
      },
      total: Number(pick(xml, 'vNF') || 0),
      items
    };

    return NextResponse.json({ ok: true, invoice });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erro ao ler XML da NF-e.' },
      { status: 500 }
    );
  }
}
