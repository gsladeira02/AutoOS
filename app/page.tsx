import Link from 'next/link';
import { plans } from '@/lib/plans';

const features = [
  ['Clientes e veículos', 'Cadastre clientes com mais de um veículo, histórico, placa, KM, modelo e observações.'],
  ['Ordem de serviço', 'Abra OS com diagnóstico, peças, mão de obra, status, previsão de entrega e garantia.'],
  ['Entrada de NF-e', 'Importe XML de compra para lançar peças no estoque com quantidade, custo, NCM e fornecedor.'],
  ['Emissão fiscal', 'Módulo pronto para NF-e, NFS-e ou nota combinada usando provedor fiscal real.'],
  ['Estoque automático', 'Peça usada na OS baixa do estoque e entrada por NF aumenta o saldo.'],
  ['Financeiro', 'Controle recebimentos, pendências, formas de pagamento e faturamento mensal.']
];

const faq = [
  ['O checkout é simulado?', 'Não. O cadastro chama a API de Checkout da InfinitePay e redireciona para o link real de pagamento usando a InfiniteTag sistemasos.'],
  ['O AutoOS emite nota fiscal de verdade?', 'O painel já possui o fluxo e a rota de emissão. Para emitir de verdade, configure um provedor fiscal, certificado e dados tributários da oficina.'],
  ['Funciona bem no celular?', 'Sim. O sistema foi pensado primeiro para tela pequena, com navegação inferior e telas simples para uso dentro da oficina.'],
  ['Dá para controlar vários veículos por cliente?', 'Sim. Cada cliente pode ter vários veículos, e cada veículo mantém histórico de OS e serviços.']
];

export default function HomePage() {
  return (
    <main className="page">
      <header className="header">
        <div className="container header-inner">
          <Link href="/" className="logo" aria-label="AutoOS">
            <span className="logo-mark">A</span>
            <span>AutoOS</span>
          </Link>
          <div className="nav-actions">
            <Link className="btn ghost" href="/login">Entrar</Link>
            <Link className="btn primary" href="/cadastro">Assinar agora</Link>
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="badge">SistemasOS para oficinas</span>
            <h1>Gestão completa para oficina mecânica no celular.</h1>
            <p className="lead">
              Clientes, veículos, ordem de serviço, estoque por NF-e, financeiro e emissão fiscal em um sistema simples,
              rápido e pronto para oficinas pequenas, auto centers e mecânicos independentes.
            </p>
            <div className="hero-actions">
              <Link className="btn primary" href="/cadastro">Assinar agora</Link>
              <Link className="btn" href="#funcionalidades">Ver funcionalidades</Link>
            </div>
          </div>

          <div className="mock-phone" aria-hidden="true">
            <div className="mock-screen">
              <div className="mock-top">
                <div className="logo"><span className="logo-mark">A</span><span>AutoOS</span></div>
                <p>Oficina aberta • 8 OS ativas</p>
              </div>
              <div className="metric-row">
                <div className="metric"><strong>12</strong><span>Veículos</span></div>
                <div className="metric"><strong>R$ 8,4k</strong><span>Mês</span></div>
                <div className="metric"><strong>34</strong><span>Peças</span></div>
              </div>
              <div className="list">
                <div className="item"><div><strong>OS #1042</strong><br /><small>HB20 • revisão</small></div><span className="status">Em execução</span></div>
                <div className="item"><div><strong>NF-e entrada</strong><br /><small>Filtro, óleo e pastilhas</small></div><span className="status">Estoque OK</span></div>
                <div className="item"><div><strong>Nota fiscal</strong><br /><small>Peças + serviço</small></div><span className="status">Pronta</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="funcionalidades">
        <div className="container">
          <h2>O que o AutoOS entrega</h2>
          <p>Um painel direto, sem tela pesada, para o dono da oficina controlar a operação sem depender de computador.</p>
          <div className="grid cols-3">
            {features.map(([title, description]) => (
              <div className="card" key={title}>
                <strong>{title}</strong>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>Planos</h2>
          <p>O pagamento é criado no checkout real da InfinitePay. A liberação acontece por retorno do checkout ou webhook.</p>
          <div className="pricing">
            {plans.map((plan) => (
              <div className={`card price-card ${plan.featured ? 'featured' : ''}`} key={plan.key}>
                {plan.featured ? <span className="badge">Mais escolhido</span> : null}
                <h3>{plan.name}</h3>
                <p>{plan.subtitle}</p>
                <div className="price">{plan.priceLabel}</div>
                <p>{plan.billingLabel}</p>
                <Link className="btn primary full" href={`/cadastro?plano=${plan.key}`}>Assinar agora</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>Perguntas frequentes</h2>
          <div className="grid cols-2">
            {faq.map(([question, answer]) => (
              <div className="card" key={question}>
                <strong>{question}</strong>
                <p>{answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <div className="logo"><span className="logo-mark">A</span><span>AutoOS</span></div>
          <p>AutoOS por SistemasOS. Sistema mobile-first para oficinas.</p>
        </div>
      </footer>
    </main>
  );
}
