export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  type: TransactionType;
  category: string;
  description: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
}

export const mockTransactions: Transaction[] = [
  // Mes actual (Marzo) - Capacidad de ahorro del mes: Ingresos (3000) - Gastos (500) = 2500
  { id: '1', date: '2026-03-01', amount: 3000, type: 'income', category: 'Salario', description: 'Salario mensual' },
  { id: '2', date: '2026-03-05', amount: 150, type: 'expense', category: 'Servicios', description: 'Electricidad y Agua' },
  { id: '3', date: '2026-03-08', amount: 200, type: 'expense', category: 'Comida', description: 'Supermercado' },
  { id: '4', date: '2026-03-15', amount: 150, type: 'expense', category: 'Transporte', description: 'Gasolina y Transporte' },
  
  // Meses anteriores acumulando el "Stock" (Total: 13,300 - 2,500 = 10,800 acumulado antes de marzo)
  // Añadiremos un par de transacciones grandes pasadas para simular el saldo acumulado.
  { id: 'old1', date: '2026-02-01', amount: 5000, type: 'income', category: 'Ahorro Previo', description: 'Transferencia de otra cuenta' },
  { id: 'old2', date: '2026-01-15', amount: 5800, type: 'income', category: 'Bono', description: 'Bono anual' },
];

export const mockGoals: Goal[] = [
  { id: '1', name: 'Auto', targetAmount: 5000, currentAmount: 5000, deadline: '2026-01-01' }, // Completada
  { id: '2', name: 'Fondo de Emergencia', targetAmount: 10000, currentAmount: 2500, deadline: '2026-12-31' },
  { id: '3', name: 'Viaje a Japón', targetAmount: 3000, currentAmount: 800, deadline: '2027-05-01' },
];
