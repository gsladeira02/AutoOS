export type Customer = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  document?: string;
  address?: string;
};

export type Vehicle = {
  id: string;
  customerId: string;
  plate: string;
  brand: string;
  model: string;
  year: string;
  km: string;
};

export type WorkOrder = {
  id: string;
  number: string;
  customerId: string;
  vehicleId: string;
  status: string;
  problem: string;
  diagnosis: string;
  total: number;
  dueDate: string;
};

export type StockItem = {
  id: string;
  description: string;
  sku?: string;
  ncm?: string;
  unit: string;
  quantity: number;
  cost: number;
  price: number;
};
