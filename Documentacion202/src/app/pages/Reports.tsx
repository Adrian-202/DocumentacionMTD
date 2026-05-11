import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp } from 'lucide-react';

const COLORS = ['#10b981', '#f43f5e', '#6366f1', '#f59e0b', '#8b5cf6'];

export const Reports = () => {
  const { transactions } = useFinance();

  // Preparar datos para gráficos
  const incomeTotal = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const expenseTotal = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const summaryData = [
    { name: 'Ingresos', value: incomeTotal, id: 'income-summary' },
    { name: 'Gastos', value: expenseTotal, id: 'expense-summary' },
  ].filter(d => d.value > 0);

  // Gastos por categoría
  const expenseByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, tx) => {
      acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
      return acc;
    }, {} as Record<string, number>);

  const categoryData = Object.keys(expenseByCategory).map((key, index) => ({
    name: key,
    value: expenseByCategory[key],
    id: `category-${key}-${index}`
  })).sort((a, b) => b.value - a.value);

  // Evolución mensual (simplificado usando fechas directas para demo)
  const groupedByDate = transactions.reduce((acc, tx) => {
    const date = tx.date.slice(0, 7); // yyyy-mm
    if (!acc[date]) acc[date] = { name: date, Ingresos: 0, Gastos: 0, id: `timeline-${date}` };
    if (tx.type === 'income') acc[date].Ingresos += tx.amount;
    if (tx.type === 'expense') acc[date].Gastos += tx.amount;
    return acc;
  }, {} as Record<string, any>);

  const timelineData = Object.values(groupedByDate).sort((a: any, b: any) => a.name.localeCompare(b.name));

  // Si no hay transacciones, mostrar estado vacío
  if (transactions.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Reportes Financieros</h1>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-12">
          <div className="text-center">
            <TrendingUp className="mx-auto h-16 w-16 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay datos para mostrar</h3>
            <p className="text-gray-500 mb-4">
              Comienza a agregar transacciones para ver tus reportes financieros
            </p>
            <p className="text-sm text-gray-400">
              Los gráficos aparecerán aquí cuando tengas ingresos y gastos registrados
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Reportes Financieros</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Resumen General */}
        <div className="bg-white p-6 shadow rounded-lg border border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 mb-6 text-center">Resumen General</h2>
          <div className="h-64 min-h-[250px] min-w-[250px]">
            {summaryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart id="summary-chart" accessibilityLayer={false}>
                  <Pie
                    data={summaryData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    nameKey="name"
                  >
                    {summaryData.map((entry) => (
                      <Cell key={`summary-cell-${entry.name}`} fill={entry.id === 'income-summary' ? '#10b981' : '#f43f5e'} />
                    ))}
                  </Pie>
                  <RechartsTooltip formatter={(value: number) => `$${value}`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-500">Sin datos</div>
            )}
          </div>
        </div>

        {/* Gastos por Categoría */}
        <div className="bg-white p-6 shadow rounded-lg border border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 mb-6 text-center">Gastos por Categoría</h2>
          <div className="h-64 min-h-[250px] min-w-[250px]">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart id="category-chart" accessibilityLayer={false}>
                  <Pie
                    data={categoryData}
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`category-cell-${entry.name}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip formatter={(value: number) => `$${value}`} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-500">No hay gastos registrados</div>
            )}
          </div>
        </div>

        {/* Evolución Mensual */}
        <div className="bg-white p-6 shadow rounded-lg border border-gray-100 lg:col-span-2">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Evolución en el Tiempo</h2>
          <div className="h-80 min-h-[300px] min-w-[250px]">
            {timelineData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart id="timeline-chart" data={timelineData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} accessibilityLayer={false}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `$${value}`} />
                  <RechartsTooltip cursor={{ fill: 'transparent' }} formatter={(value: number) => `$${value}`} />
                  <Legend />
                  <Bar dataKey="Ingresos" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Gastos" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-500">Sin datos mensuales</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};