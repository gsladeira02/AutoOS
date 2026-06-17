import { Suspense } from 'react';
import RetornoClient from './RetornoClient';

export default function CheckoutReturnPage() {
  return (
    <Suspense fallback={<main className="form-page"><div className="form-card panel">Conferindo pagamento...</div></main>}>
      <RetornoClient />
    </Suspense>
  );
}
