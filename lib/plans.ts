export type PlanKey = 'mensal' | 'trimestral' | 'semestral' | 'anual';

export type Plan = {
  key: PlanKey;
  name: string;
  subtitle: string;
  priceLabel: string;
  billingLabel: string;
  amountCents: number;
  months: number;
  featured?: boolean;
};

export const plans: Plan[] = [
  {
    key: 'mensal',
    name: 'Mensal',
    subtitle: 'Comece com baixo compromisso',
    priceLabel: 'R$ 69,90',
    billingLabel: 'cobrança mensal',
    amountCents: 6990,
    months: 1
  },
  {
    key: 'trimestral',
    name: 'Trimestral',
    subtitle: 'Melhor para testar com economia',
    priceLabel: '3x de R$ 64,90',
    billingLabel: '3 meses de acesso',
    amountCents: 19470,
    months: 3
  },
  {
    key: 'semestral',
    name: 'Semestral',
    subtitle: 'Boa escolha para oficina em crescimento',
    priceLabel: '6x de R$ 59,90',
    billingLabel: '6 meses de acesso',
    amountCents: 35940,
    months: 6,
    featured: true
  },
  {
    key: 'anual',
    name: 'Anual',
    subtitle: 'Menor custo mensal',
    priceLabel: '12x de R$ 39,90',
    billingLabel: '12 meses de acesso',
    amountCents: 47880,
    months: 12
  }
];

export function getPlan(planKey: string | null | undefined): Plan {
  return plans.find((plan) => plan.key === planKey) ?? plans[0];
}
