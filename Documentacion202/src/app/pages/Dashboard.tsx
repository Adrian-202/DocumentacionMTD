import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowDownCircle, ArrowUpCircle, Wallet, Plus } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { TransactionModal } from '../components/TransactionModal';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { transactions } = useFinance();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'income' | 'expense'>('income');

  // Calcular totales
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const currentBalance = totalIncome - totalExpense;

  const handleOpenModal = (type: 'income' | 'expense') => {
    setModalType(type);
    setIsModalOpen(true);
  };

  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Resumen Financiero</h1>
        
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <button
            onClick={() => handleOpenModal('expense')}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-rose-600 hover:bg-rose-700"
          >
            <ArrowDownCircle className="w-4 h-4 mr-2" />
            Agregar Gasto
          </button>
          <button
            onClick={() => handleOpenModal('income')}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700"
          >
            <ArrowUpCircle className="w-4 h-4 mr-2" />
            Agregar Ingreso
          </button>
        </div>
      </div>

      {/* Tarjetas de Resumen */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="bg-white overflow-hidden shadow rounded-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-indigo-100 rounded-md p-3">
              <Wallet className="w-6 h-6 text-indigo-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">Saldo Actual</dt>
                <dd className="text-2xl font-semibold text-gray-900">${currentBalance.toLocaleString()}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-emerald-100 rounded-md p-3">
              <ArrowUpCircle className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">Total de Ingresos</dt>
                <dd className="text-2xl font-semibold text-gray-900">${totalIncome.toLocaleString()}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-rose-100 rounded-md p-3">
              <ArrowDownCircle className="w-6 h-6 text-rose-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">Total Gastado</dt>
                <dd className="text-2xl font-semibold text-gray-900">${totalExpense.toLocaleString()}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Movimientos Recientes */}
      <div className="bg-white shadow rounded-lg border border-gray-100">
        <div className="px-4 py-5 sm:px-6 flex justify-between items-center border-b border-gray-200">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Movimientos Recientes</h3>
          <button 
            onClick={() => navigate('/history')}
            className="text-sm text-indigo-600 hover:text-indigo-900 font-medium"
          >
            Ver historial completo
          </button>
        </div>
        <div className="bg-white">
          <ul className="divide-y divide-gray-200">
            {recentTransactions.length > 0 ? (
              recentTransactions.map((tx) => (
                <li key={tx.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <p className="text-sm font-medium text-gray-900 truncate">{tx.description}</p>
                      <p className="text-sm text-gray-500">{tx.category} • {tx.date}</p>
                    </div>
                    <div className={`text-sm font-semibold ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
                    </div>
                  </div>
                </li>
              ))
            ) : (
              <li className="px-4 py-12 sm:px-6 text-center">
                <div className="flex flex-col items-center">
                  <Wallet className="w-12 h-12 text-gray-300 mb-3" />
                  <p className="text-gray-500 mb-2">No hay movimientos registrados</p>
                  <p className="text-sm text-gray-400">Comienza agregando tu primer ingreso o gasto</p>
                </div>
              </li>
            )}
          </ul>
        </div>
      </div>

      {isModalOpen && (
        <TransactionModal
          type={modalType}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
};