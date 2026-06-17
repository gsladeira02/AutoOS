import { Suspense } from 'react';
import CadastroClient from './CadastroClient';

export default function CadastroPage() {
  return (
    <Suspense fallback={<main className="form-page"><div className="form-card panel">Carregando cadastro...</div></main>}>
      <CadastroClient />
    </Suspense>
  );
}
