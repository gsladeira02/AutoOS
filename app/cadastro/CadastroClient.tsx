'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { plans, PlanKey } from '@/lib/plans';

type FormState = {
  adminName: string;
  cpf: string;
  birthDate: string;
  phone: string;
  email: string;
  password: string;
  workshopName: string;
  cnpj: string;
  address: string;
  commercialPhone: string;
  planKey: PlanKey;
};

const initialForm: FormState = {
  adminName: '',
  cpf: '',
  birthDate: '',
  phone: '',
  email: '',
  password: '',
  workshopName: '',
  cnpj: '',
  address: '',
  commercialPhone: '',
  planKey: 'mensal'
};

export default function CadastroPage() {
  const searchParams = useSearchParams();
  const requestedPlan = searchParams.get('plano') as PlanKey | null;
  const [form, setForm] = useState<FormState>({
    ...initialForm,
    planKey: plans.some((plan) => plan.key === requestedPlan) ? requestedPlan! : 'mensal'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedPlan = useMemo(() => plans.find((plan) => plan.key === form.planKey) ?? plans[0], [form.planKey]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit() {
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/infinitepay/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível abrir o checkout.');
      }

      localStorage.setItem(
        'autoos_pending_checkout',
        JSON.stringify({ ...form, orderNsu: data.orderNsu, checkoutUrl: data.checkoutUrl, createdAt: new Date().toISOString() })
      );

      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar checkout.');
      setLoading(false);
    }
  }

  return (
    <main className="form-page">
      <div className="form-card panel">
        <Link href="/" className="logo" aria-label="AutoOS">
          <span className="logo-mark">A</span>
          <span>AutoOS</span>
        </Link>

        <h1 style={{ fontSize: 34, marginBottom: 8 }}>Assinar AutoOS</h1>
        <p>
          Preencha os dados da oficina. Ao tocar em assinar, o sistema abre o checkout real da InfinitePay com a handle
          <strong> sistemasos</strong>.
        </p>

        <div className="alert success">
          Checkout verdadeiro: sem botão de pagamento aprovado e sem simulação interna.
        </div>

        <div className="form-grid" style={{ marginTop: 16 }}>
          <div className="field">
            <label>Plano escolhido</label>
            <div className="plan-select">
              {plans.map((plan) => (
                <button
                  key={plan.key}
                  type="button"
                  className={`plan-option ${form.planKey === plan.key ? 'active' : ''}`}
                  onClick={() => update('planKey', plan.key)}
                >
                  <strong>{plan.name}</strong>
                  <span>{plan.priceLabel}</span>
                  <small>{plan.billingLabel}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <strong>Resumo do checkout</strong>
            <p>{selectedPlan.name} • {selectedPlan.priceLabel} • {selectedPlan.billingLabel}</p>
          </div>

          <div className="field">
            <label>Nome completo do administrador</label>
            <input value={form.adminName} onChange={(event) => update('adminName', event.target.value)} placeholder="Ex: Gabriel de Sousa" />
          </div>
          <div className="field">
            <label>CPF</label>
            <input value={form.cpf} onChange={(event) => update('cpf', event.target.value)} placeholder="000.000.000-00" inputMode="numeric" />
          </div>
          <div className="field">
            <label>Data de nascimento</label>
            <input type="date" value={form.birthDate} onChange={(event) => update('birthDate', event.target.value)} />
          </div>
          <div className="field">
            <label>Celular</label>
            <input value={form.phone} onChange={(event) => update('phone', event.target.value)} placeholder="(27) 99999-9999" inputMode="tel" />
          </div>
          <div className="field">
            <label>E-mail</label>
            <input type="email" value={form.email} onChange={(event) => update('email', event.target.value)} placeholder="voce@email.com" />
          </div>
          <div className="field">
            <label>Senha</label>
            <input type="password" value={form.password} onChange={(event) => update('password', event.target.value)} placeholder="Crie uma senha" />
          </div>
          <div className="field">
            <label>Nome da oficina</label>
            <input value={form.workshopName} onChange={(event) => update('workshopName', event.target.value)} placeholder="Ex: Centro Automotivo Vitória" />
          </div>
          <div className="field">
            <label>CNPJ opcional</label>
            <input value={form.cnpj} onChange={(event) => update('cnpj', event.target.value)} placeholder="00.000.000/0000-00" inputMode="numeric" />
          </div>
          <div className="field">
            <label>Endereço da oficina</label>
            <input value={form.address} onChange={(event) => update('address', event.target.value)} placeholder="Rua, número, bairro e cidade" />
          </div>
          <div className="field">
            <label>Telefone comercial</label>
            <input value={form.commercialPhone} onChange={(event) => update('commercialPhone', event.target.value)} placeholder="Opcional" inputMode="tel" />
          </div>

          {error ? <div className="alert error">{error}</div> : null}

          <button className={`btn primary full ${loading ? 'loading' : ''}`} onClick={submit} type="button">
            {loading ? 'Abrindo checkout...' : 'Assinar agora'}
          </button>
          <Link className="btn full" href="/login">Já sou cliente</Link>
        </div>
      </div>
    </main>
  );
}
