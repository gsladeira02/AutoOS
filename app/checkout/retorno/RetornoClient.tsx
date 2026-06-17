'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';

export default function CheckoutReturnPage() {
  const params = useSearchParams();
  const [status, setStatus] = useState<'checking' | 'paid' | 'pending' | 'error'>('checking');
  const [message, setMessage] = useState('Conferindo pagamento na InfinitePay...');

  const paymentParams = useMemo(() => ({
    order_nsu: params.get('order_nsu') || '',
    slug: params.get('slug'),
    transaction_nsu: params.get('transaction_nsu'),
    receipt_url: params.get('receipt_url'),
    capture_method: params.get('capture_method')
  }), [params]);

  useEffect(() => {
    async function checkPayment() {
      const pending = localStorage.getItem('autoos_pending_checkout');
      const parsed = pending ? JSON.parse(pending) : null;
      const orderNsu = paymentParams.order_nsu || parsed?.orderNsu;

      if (!orderNsu) {
        setStatus('error');
        setMessage('Não encontrei o número do pedido para consultar o pagamento.');
        return;
      }

      try {
        const response = await fetch('/api/infinitepay/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...paymentParams, order_nsu: orderNsu })
        });
        const data = await response.json();

        if (!response.ok) throw new Error(data.error || 'Falha ao consultar pagamento.');

        if (data.paid) {
          localStorage.setItem('autoos_subscription', JSON.stringify({ status: 'active', paidAt: new Date().toISOString(), orderNsu, ...data }));
          setStatus('paid');
          setMessage('Pagamento aprovado. A assinatura foi liberada.');
        } else {
          setStatus('pending');
          setMessage('Pagamento ainda não confirmado. Assim que a InfinitePay confirmar, o webhook libera o acesso.');
        }
      } catch (error) {
        setStatus('error');
        setMessage(error instanceof Error ? error.message : 'Erro ao confirmar pagamento.');
      }
    }

    checkPayment();
  }, [paymentParams]);

  return (
    <main className="form-page">
      <div className="form-card panel">
        <Link href="/" className="logo"><span className="logo-mark">A</span><span>AutoOS</span></Link>
        <h1 style={{ fontSize: 34, marginBottom: 8 }}>Retorno do pagamento</h1>
        <div className={`alert ${status === 'paid' ? 'success' : status === 'error' ? 'error' : ''}`}>{message}</div>
        <div className="form-grid" style={{ marginTop: 16 }}>
          {paymentParams.receipt_url ? <a className="btn full" href={paymentParams.receipt_url} target="_blank" rel="noreferrer">Ver comprovante</a> : null}
          <Link className="btn primary full" href="/painel">Ir para o painel</Link>
          <Link className="btn full" href="/cadastro">Refazer assinatura</Link>
        </div>
      </div>
    </main>
  );
}
