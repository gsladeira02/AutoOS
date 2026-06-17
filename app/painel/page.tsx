'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

type Tab = 'inicio' | 'os' | 'clientes' | 'estoque' | 'mais';

type Customer = {
  id: string;
  name: string;
  phone: string;
  email: string;
};

type Vehicle = {
  id: string;
  customerId: string;
  plate: string;
  model: string;
  year: string;
  km: string;
};

type WorkOrder = {
  id: string;
  number: string;
  customerId: string;
  vehicleId: string;
  status: string;
  problem: string;
  diagnosis: string;
  labor: number;
  parts: number;
  dueDate: string;
};

type StockItem = {
  id: string;
  description: string;
  sku: string;
  ncm: string;
  unit: string;
  quantity: number;
  cost: number;
  price: number;
};

const initialCustomers: Customer[] = [
  { id: 'c1', name: 'João Almeida', phone: '(27) 99999-1000', email: 'joao@email.com' },
  { id: 'c2', name: 'Marina Costa', phone: '(27) 98888-2000', email: 'marina@email.com' }
];

const initialVehicles: Vehicle[] = [
  { id: 'v1', customerId: 'c1', plate: 'ABC1D23', model: 'HB20 1.0', year: '2021', km: '48.500' },
  { id: 'v2', customerId: 'c1', plate: 'XYZ9A87', model: 'CG 160', year: '2020', km: '29.100' },
  { id: 'v3', customerId: 'c2', plate: 'BRA2E26', model: 'Corolla XEI', year: '2022', km: '36.900' }
];

const initialOrders: WorkOrder[] = [
  { id: 'o1', number: 'OS-1042', customerId: 'c1', vehicleId: 'v1', status: 'Em execução', problem: 'Barulho na suspensão dianteira', diagnosis: 'Bieleta com folga', labor: 180, parts: 240, dueDate: 'Hoje 16:00' },
  { id: 'o2', number: 'OS-1043', customerId: 'c2', vehicleId: 'v3', status: 'Aguardando aprovação', problem: 'Revisão e troca de óleo', diagnosis: 'Orçamento enviado', labor: 220, parts: 360, dueDate: 'Amanhã 10:00' }
];

const initialStock: StockItem[] = [
  { id: 'p1', description: 'Óleo 5W30 sintético', sku: 'OLEO-5W30', ncm: '27101932', unit: 'UN', quantity: 12, cost: 32, price: 55 },
  { id: 'p2', description: 'Filtro de óleo', sku: 'FILT-OLEO', ncm: '84212300', unit: 'UN', quantity: 8, cost: 18, price: 35 },
  { id: 'p3', description: 'Pastilha de freio dianteira', sku: 'PAST-FREIO-D', ncm: '87083019', unit: 'JG', quantity: 4, cost: 95, price: 165 }
];

function money(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function PainelPage() {
  const [tab, setTab] = useState<Tab>('inicio');
  const [customers, setCustomers] = useState(initialCustomers);
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [orders, setOrders] = useState(initialOrders);
  const [stock, setStock] = useState(initialStock);
  const [message, setMessage] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState('c1');
  const [osProblem, setOsProblem] = useState('');
  const [fiscalType, setFiscalType] = useState('nfe_nfse');

  const revenue = orders.reduce((sum, order) => sum + order.labor + order.parts, 0);
  const stockValue = stock.reduce((sum, item) => sum + item.quantity * item.cost, 0);

  const vehiclesByCustomer = useMemo(() => {
    return customers.map((customer) => ({
      ...customer,
      vehicles: vehicles.filter((vehicle) => vehicle.customerId === customer.id)
    }));
  }, [customers, vehicles]);

  function addCustomer() {
    if (!customerName.trim()) return;
    const id = `c${Date.now()}`;
    setCustomers((current) => [...current, { id, name: customerName, phone: '', email: '' }]);
    setSelectedCustomer(id);
    setCustomerName('');
    setMessage('Cliente cadastrado. Agora você pode adicionar veículos para ele.');
  }

  function addVehicle() {
    if (!vehiclePlate.trim() || !vehicleModel.trim()) return;
    setVehicles((current) => [
      ...current,
      { id: `v${Date.now()}`, customerId: selectedCustomer, plate: vehiclePlate.toUpperCase(), model: vehicleModel, year: '', km: '' }
    ]);
    setVehiclePlate('');
    setVehicleModel('');
    setMessage('Veículo vinculado ao cliente.');
  }

  function createOrder() {
    const customerVehicles = vehicles.filter((vehicle) => vehicle.customerId === selectedCustomer);
    if (!osProblem.trim() || !customerVehicles[0]) return;
    const number = `OS-${1044 + orders.length}`;
    setOrders((current) => [
      {
        id: `o${Date.now()}`,
        number,
        customerId: selectedCustomer,
        vehicleId: customerVehicles[0].id,
        status: 'Aguardando diagnóstico',
        problem: osProblem,
        diagnosis: '',
        labor: 0,
        parts: 0,
        dueDate: 'Sem previsão'
      },
      ...current
    ]);
    setOsProblem('');
    setMessage(`${number} criada.`);
  }

  async function importNfe(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('xml', file);

    const response = await fetch('/api/fiscal/entrada-nfe', { method: 'POST', body: formData });
    const data = await response.json();

    if (!response.ok) {
      setMessage(data.error || 'Erro ao importar NF-e.');
      return;
    }

    const importedItems: StockItem[] = data.invoice.items.map((item: any) => ({
      id: `nf-${Date.now()}-${item.line}`,
      description: item.description || 'Produto sem descrição',
      sku: item.sku || '',
      ncm: item.ncm || '',
      unit: item.unit || 'UN',
      quantity: Number(item.quantity || 0),
      cost: Number(item.cost || 0),
      price: Number(item.cost || 0) * 1.45
    }));

    setStock((current) => {
      const next = [...current];
      importedItems.forEach((item) => {
        const existing = next.find((stockItem) => stockItem.sku && stockItem.sku === item.sku);
        if (existing) existing.quantity += item.quantity;
        else next.push(item);
      });
      return next;
    });

    setMessage(`NF-e ${data.invoice.number || ''} importada. ${importedItems.length} itens lançados no estoque.`);
  }

  async function emitFiscalDocument() {
    const firstOrder = orders[0];
    const customer = customers.find((item) => item.id === firstOrder.customerId);
    const vehicle = vehicles.find((item) => item.id === firstOrder.vehicleId);

    const response = await fetch('/api/fiscal/emitir', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: fiscalType,
        workOrderNumber: firstOrder.number,
        customer,
        vehicle,
        items: stock.slice(0, 2).map((item) => ({ description: item.description, quantity: 1, unit_price: item.price, ncm: item.ncm })),
        services: [{ description: firstOrder.problem, quantity: 1, unit_price: firstOrder.labor || 180 }],
        totals: { products: firstOrder.parts || 120, services: firstOrder.labor || 180, total: firstOrder.parts + firstOrder.labor || 300 },
        observations: 'Documento fiscal gerado a partir do AutoOS.'
      })
    });
    const data = await response.json();

    if (!response.ok) {
      setMessage(data.message || data.error || 'Não foi possível emitir a nota fiscal.');
      return;
    }

    setMessage('Documento fiscal emitido com sucesso.');
  }

  function customerNameById(id: string) {
    return customers.find((customer) => customer.id === id)?.name || 'Cliente';
  }

  function vehicleLabelById(id: string) {
    const vehicle = vehicles.find((item) => item.id === id);
    return vehicle ? `${vehicle.model} • ${vehicle.plate}` : 'Veículo';
  }

  return (
    <main className="mobile-shell">
      <div className="app-top">
        <div className="app-title">
          <div className="logo"><span className="logo-mark">A</span><span>AutoOS</span></div>
          <Link className="btn small" href="/">Sair</Link>
        </div>
        <p className="muted" style={{ margin: '8px 0 0' }}>Centro Automotivo • acesso ativo</p>
      </div>

      <section className="app-content">
        {message ? <div className="alert success">{message}</div> : null}

        {tab === 'inicio' ? (
          <>
            <div className="kpi-grid">
              <div className="kpi"><span>OS ativas</span><strong>{orders.length}</strong></div>
              <div className="kpi"><span>Clientes</span><strong>{customers.length}</strong></div>
              <div className="kpi"><span>Faturamento</span><strong>{money(revenue)}</strong></div>
              <div className="kpi"><span>Estoque custo</span><strong>{money(stockValue)}</strong></div>
            </div>
            <div className="card">
              <h3>Atalhos rápidos</h3>
              <div className="action-grid">
                <button className="btn" onClick={() => setTab('os')} type="button">Nova OS</button>
                <button className="btn" onClick={() => setTab('clientes')} type="button">Cliente</button>
                <button className="btn" onClick={() => setTab('estoque')} type="button">Entrada NF-e</button>
                <button className="btn" onClick={() => setTab('mais')} type="button">Emitir NF</button>
              </div>
            </div>
            <div className="card table-card">
              <h3 style={{ padding: '0 12px' }}>Hoje</h3>
              {orders.map((order) => (
                <div className="table-row" key={order.id}>
                  <div>
                    <strong>{order.number}</strong>
                    <small>{vehicleLabelById(order.vehicleId)} • {customerNameById(order.customerId)}</small>
                  </div>
                  <span className="status">{order.status}</span>
                </div>
              ))}
            </div>
          </>
        ) : null}

        {tab === 'os' ? (
          <>
            <div className="card">
              <h3>Nova ordem de serviço</h3>
              <div className="form-grid">
                <div className="field">
                  <label>Cliente</label>
                  <select value={selectedCustomer} onChange={(event) => setSelectedCustomer(event.target.value)}>
                    {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Problema relatado</label>
                  <textarea value={osProblem} onChange={(event) => setOsProblem(event.target.value)} placeholder="Ex: carro falhando ao acelerar" />
                </div>
                <button className="btn primary full" type="button" onClick={createOrder}>Criar OS</button>
              </div>
            </div>
            <div className="card table-card">
              <h3 style={{ padding: '0 12px' }}>Ordens de serviço</h3>
              {orders.map((order) => (
                <div className="table-row" key={order.id}>
                  <div>
                    <strong>{order.number} • {money(order.labor + order.parts)}</strong>
                    <small>{order.problem}<br />{vehicleLabelById(order.vehicleId)}</small>
                  </div>
                  <span className="status">{order.status}</span>
                </div>
              ))}
            </div>
          </>
        ) : null}

        {tab === 'clientes' ? (
          <>
            <div className="card">
              <h3>Cliente e veículos</h3>
              <div className="form-grid">
                <div className="field">
                  <label>Novo cliente</label>
                  <input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Nome do cliente" />
                </div>
                <button className="btn full" type="button" onClick={addCustomer}>Cadastrar cliente</button>
                <div className="field">
                  <label>Selecionar cliente</label>
                  <select value={selectedCustomer} onChange={(event) => setSelectedCustomer(event.target.value)}>
                    {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Placa</label>
                  <input value={vehiclePlate} onChange={(event) => setVehiclePlate(event.target.value)} placeholder="ABC1D23" />
                </div>
                <div className="field">
                  <label>Modelo</label>
                  <input value={vehicleModel} onChange={(event) => setVehicleModel(event.target.value)} placeholder="Gol 1.6 2019" />
                </div>
                <button className="btn primary full" type="button" onClick={addVehicle}>Adicionar veículo</button>
              </div>
            </div>
            <div className="card table-card">
              <h3 style={{ padding: '0 12px' }}>Histórico por cliente</h3>
              {vehiclesByCustomer.map((customer) => (
                <div className="table-row" key={customer.id}>
                  <div>
                    <strong>{customer.name}</strong>
                    <small>{customer.vehicles.map((vehicle) => `${vehicle.model} (${vehicle.plate})`).join(' • ') || 'Sem veículo'}</small>
                  </div>
                  <span className="status">{customer.vehicles.length} veículo(s)</span>
                </div>
              ))}
            </div>
          </>
        ) : null}

        {tab === 'estoque' ? (
          <>
            <div className="card">
              <h3>Entrada por NF-e</h3>
              <p>Envie o XML de compra. O AutoOS lê produtos, NCM, quantidade, custo e lança no estoque.</p>
              <div className="field">
                <label>XML da NF-e</label>
                <input type="file" accept=".xml,text/xml,application/xml" onChange={importNfe} />
              </div>
            </div>
            <div className="card table-card">
              <h3 style={{ padding: '0 12px' }}>Estoque</h3>
              {stock.map((item) => (
                <div className="table-row" key={item.id}>
                  <div>
                    <strong>{item.description}</strong>
                    <small>SKU {item.sku || '-'} • NCM {item.ncm || '-'} • Custo {money(item.cost)} • Venda {money(item.price)}</small>
                  </div>
                  <span className="status">{item.quantity} {item.unit}</span>
                </div>
              ))}
            </div>
          </>
        ) : null}

        {tab === 'mais' ? (
          <>
            <div className="card">
              <h3>Emissão fiscal</h3>
              <p>Emita NF-e de peças, NFS-e de serviço ou documento combinado pela rota fiscal integrada ao seu provedor.</p>
              <div className="form-grid">
                <div className="field">
                  <label>Tipo de emissão</label>
                  <select value={fiscalType} onChange={(event) => setFiscalType(event.target.value)}>
                    <option value="nfe">NF-e de peças/produtos</option>
                    <option value="nfse">NFS-e de serviço</option>
                    <option value="nfe_nfse">NF-e + NFS-e</option>
                  </select>
                </div>
                <button className="btn primary full" type="button" onClick={emitFiscalDocument}>Emitir nota fiscal</button>
              </div>
            </div>
            <div className="card">
              <h3>Assinatura</h3>
              <p>Status ativo. Se não houver pagamento até 3 dias após o vencimento, o acesso deve bloquear sem apagar dados.</p>
            </div>
            <div className="card">
              <h3>Configurações fiscais necessárias</h3>
              <p>CNPJ/IE/IM, regime tributário, certificado digital, CNAE, alíquotas, série, natureza de operação e credenciais do provedor fiscal.</p>
            </div>
          </>
        ) : null}
      </section>

      <nav className="bottom-nav" aria-label="Navegação do painel">
        <button className={`tab ${tab === 'inicio' ? 'active' : ''}`} onClick={() => setTab('inicio')}><span className="ico">⌂</span>Início</button>
        <button className={`tab ${tab === 'os' ? 'active' : ''}`} onClick={() => setTab('os')}><span className="ico">OS</span>Serviços</button>
        <button className={`tab ${tab === 'clientes' ? 'active' : ''}`} onClick={() => setTab('clientes')}><span className="ico">CL</span>Clientes</button>
        <button className={`tab ${tab === 'estoque' ? 'active' : ''}`} onClick={() => setTab('estoque')}><span className="ico">NF</span>Estoque</button>
        <button className={`tab ${tab === 'mais' ? 'active' : ''}`} onClick={() => setTab('mais')}><span className="ico">+</span>Mais</button>
      </nav>
    </main>
  );
}
