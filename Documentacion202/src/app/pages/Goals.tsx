import React, { useState, useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Plus, Target, CheckCircle2, X, TrendingUp, CalendarDays, Clock, DollarSign, AlertTriangle, XCircle, Pencil, Trash2 } from 'lucide-react';
import { Goal } from '../data/mockData';

export const Goals = () => {
  const { goals, addGoal, updateGoal, deleteGoal, transactions } = useFinance();
  const [isAdding, setIsAdding] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [error, setError] = useState('');

  // Sincronización de Saldo vs. Ahorro
  const currentBalance = useMemo(() => {
    const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    return income - expense;
  }, [transactions]);

  const totalSavings = useMemo(() => {
    return goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  }, [goals]);

  const unassignedBalance = Math.max(0, currentBalance - totalSavings);
  const monthlySavingCapacity = 1500;

  // Cuántas metas están pendientes para dividir el esfuerzo (flujo)
  const pendingGoalsCount = useMemo(() => {
    return goals.filter(g => g.currentAmount < g.targetAmount).length;
  }, [goals]);

  // Capacidad asignada a cada meta pendiente
  const allocatedCapacityPerGoal = pendingGoalsCount > 0 
    ? monthlySavingCapacity / pendingGoalsCount 
    : monthlySavingCapacity;

  const calculateMonthsToGoal = (target: number, current: number) => {
    const remaining = target - current;
    if (remaining <= 0) return 0;
    if (allocatedCapacityPerGoal <= 0) return null;
    return Math.ceil(remaining / allocatedCapacityPerGoal);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !targetAmount || !currentAmount || !deadline) return;

    const parsedCurrentAmount = parseFloat(currentAmount);
    
    // Validar que el ahorro inicial/actual no supere el saldo actual de la cuenta
    if (parsedCurrentAmount > currentBalance && !editingGoalId) {
      setError(`No puedes exceder tu saldo actual de $${currentBalance.toLocaleString()}`);
      return;
    }

    // Si es edición, hay que chequear la diferencia
    if (editingGoalId) {
      const originalGoal = goals.find(g => g.id === editingGoalId);
      const diff = parsedCurrentAmount - (originalGoal?.currentAmount || 0);
      if (diff > unassignedBalance) {
        setError(`No puedes asignar más de tu saldo no asignado ($${unassignedBalance.toLocaleString()})`);
        return;
      }
      updateGoal(editingGoalId, {
        name,
        targetAmount: parseFloat(targetAmount),
        currentAmount: parsedCurrentAmount,
        deadline
      });
    } else {
      if (parsedCurrentAmount > unassignedBalance) {
        setError(`No puedes asignar más de tu saldo no asignado ($${unassignedBalance.toLocaleString()})`);
        return;
      }
      addGoal({
        name,
        targetAmount: parseFloat(targetAmount),
        currentAmount: parsedCurrentAmount,
        deadline
      });
    }
    
    setIsAdding(false);
    setEditingGoalId(null);
    setName('');
    setTargetAmount('');
    setCurrentAmount('');
    setDeadline('');
    setError('');
  };

  const handleEdit = (goal: Goal) => {
    setName(goal.name);
    setTargetAmount(goal.targetAmount.toString());
    setCurrentAmount(goal.currentAmount.toString());
    setDeadline(goal.deadline);
    setEditingGoalId(goal.id);
    setIsAdding(true);
    setSelectedGoal(null);
  };

  const handleCancelEdit = () => {
    setIsAdding(false);
    setEditingGoalId(null);
    setName('');
    setTargetAmount('');
    setCurrentAmount('');
    setDeadline('');
    setError('');
  };

  const getEstimatedDate = (months: number) => {
    const date = new Date();
    date.setMonth(date.getMonth() + months);
    return date.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  };

  const calculateViability = (target: number, current: number, deadline: string, userCapacity: number) => {
    if (current >= target) return { status: 'completada', label: 'Completada', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', icon: CheckCircle2, message: '¡Ya has alcanzado esta meta! Su capacidad vuelve a estar disponible.' };

    const today = new Date();
    const deadlineDate = new Date(deadline);
    const msPerMonth = 1000 * 60 * 60 * 24 * 30.44;
    const monthsUntil = (deadlineDate.getTime() - today.getTime()) / msPerMonth;

    if (monthsUntil <= 0) {
      return { status: 'inviable', label: 'Inviable', color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', icon: XCircle, message: 'La fecha límite ya ha pasado o está muy cerca.' };
    }

    const remaining = target - current;
    const requiredMonthly = remaining / monthsUntil;

    if (userCapacity <= 0) {
      return { status: 'inviable', label: 'Inviable', color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', icon: XCircle, message: `Necesitas $${requiredMonthly.toLocaleString(undefined, {maximumFractionDigits:0})}/mes, pero tu capacidad de ahorro es $0.` };
    }

    if (requiredMonthly <= userCapacity) {
      return { status: 'viable', label: 'Viable', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', icon: CheckCircle2, message: `¡Vas por muy buen camino! Necesitas $${requiredMonthly.toLocaleString(undefined, {maximumFractionDigits:0})}/mes, lo cual es menor a tu capacidad total ($${userCapacity.toLocaleString()}).` };
    } else if (requiredMonthly <= userCapacity * 1.5) {
      return { status: 'poco_viable', label: 'Poco Viable', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', icon: AlertTriangle, message: `Requieres $${requiredMonthly.toLocaleString(undefined, {maximumFractionDigits:0})}/mes, superando tu capacidad. Considera ajustar la fecha.` };
    } else {
      return { status: 'inviable', label: 'Inviable', color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', icon: XCircle, message: `Requieres $${requiredMonthly.toLocaleString(undefined, {maximumFractionDigits:0})}/mes, muy por encima de tu capacidad mensual ($${userCapacity.toLocaleString()}).` };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Metas de Ahorro</h1>
        
        <button
          onClick={() => setIsAdding(true)}
          className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Crear Nueva Meta
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg p-5 border border-gray-100 shadow">
          <div className="flex items-center gap-2 mb-2 text-gray-600">
            <DollarSign className="w-5 h-5 text-indigo-500" />
            <h3 className="font-medium">Saldo Actual</h3>
          </div>
          <p className="text-3xl font-bold text-gray-900">${currentBalance.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg p-5 text-white shadow">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-5 h-5 opacity-80" />
            <h3 className="font-medium opacity-90">Ahorro Total Asignado</h3>
          </div>
          <p className="text-3xl font-bold">${totalSavings.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-lg p-5 border border-gray-100 shadow">
          <div className="flex items-center gap-2 mb-2 text-gray-600">
            <TrendingUp className="w-5 h-5 text-rose-500" />
            <h3 className="font-medium">Saldo No Asignado</h3>
          </div>
          <p className="text-3xl font-bold text-gray-900">${unassignedBalance.toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {goals.map((goal) => {
          const progress = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
          const isComplete = progress >= 100;

          return (
            <div 
              key={goal.id} 
              onClick={() => setSelectedGoal(goal)}
              className="bg-white shadow rounded-lg border border-gray-100 p-6 flex flex-col relative overflow-hidden cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all group"
            >
              {isComplete && (
                <div className="absolute top-0 right-0 p-4">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                </div>
              )}
              <h3 className="text-lg font-bold text-gray-900 mb-1 pr-8 group-hover:text-indigo-600 transition-colors">{goal.name}</h3>
              <p className="text-sm text-gray-500 mb-6 flex items-center gap-1">
                <CalendarDays className="w-4 h-4" /> 
                Fecha: {goal.deadline}
              </p>
              
              <div className="mt-auto">
                <div className="flex justify-between text-sm font-medium text-gray-700 mb-2">
                  <span>${goal.currentAmount.toLocaleString()}</span>
                  <span>${goal.targetAmount.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className={`h-3 rounded-full transition-all duration-500 ${isComplete ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <p className="text-xs text-gray-500 font-medium">
                    {progress}% completado
                  </p>
                  <span className="text-xs text-indigo-600 font-medium group-hover:underline">Ver detalles &rarr;</span>
                </div>
              </div>
            </div>
          );
        })}
        {goals.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white rounded-lg border border-gray-100 h-64 flex flex-col justify-center items-center">
            <Target className="mx-auto h-12 w-12 text-gray-300 mb-3" />
            <p className="text-gray-500">No tienes metas de ahorro configuradas</p>
          </div>
        )}
      </div>

      {/* Slide-out Drawer for Create/Edit Goal */}
      {isAdding && (
        <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
          <div className="absolute inset-0 overflow-hidden">
            <div 
              className="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity" 
              onClick={handleCancelEdit}
              aria-hidden="true"
            ></div>
            
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <div className="pointer-events-auto relative w-screen max-w-md transform transition-transform ease-in-out duration-300 translate-x-0">
                <div className="flex h-full flex-col overflow-y-scroll bg-white shadow-xl">
                  <div className="px-4 py-6 sm:px-6 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="text-lg font-medium text-gray-900 flex items-center gap-2" id="slide-over-title">
                      <Target className="w-5 h-5 text-indigo-500" />
                      {editingGoalId ? 'Editar Meta' : 'Crear Nueva Meta'}
                    </h2>
                    <div className="ml-3 flex h-7 items-center">
                      <button
                        type="button"
                        className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        onClick={handleCancelEdit}
                      >
                        <span className="sr-only">Cerrar panel</span>
                        <X className="h-6 w-6" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="relative flex-1 px-4 py-6 sm:px-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div>
                        <label htmlFor="goal-name" className="block text-sm font-medium text-gray-700">
                          Nombre
                        </label>
                        <div className="mt-1">
                          <input
                            type="text"
                            id="goal-name"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            placeholder="ej. Auto Nuevo"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="goal-target" className="block text-sm font-medium text-gray-700">
                          Objetivo
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <span className="text-gray-500 sm:text-sm">$</span>
                          </div>
                          <input
                            type="number"
                            id="goal-target"
                            min="0.01"
                            step="0.01"
                            required
                            value={targetAmount}
                            onChange={(e) => setTargetAmount(e.target.value)}
                            className="block w-full rounded-md border border-gray-300 pl-7 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            placeholder="10000"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="goal-initial" className="block text-sm font-medium text-gray-700">
                          Inicial
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <span className="text-gray-500 sm:text-sm">$</span>
                          </div>
                          <input
                            type="number"
                            id="goal-initial"
                            min="0"
                            max={unassignedBalance + (editingGoalId ? goals.find(g => g.id === editingGoalId)?.currentAmount || 0 : 0)}
                            step="0.01"
                            required
                            value={currentAmount}
                            onChange={(e) => {
                              setCurrentAmount(e.target.value);
                              setError('');
                            }}
                            className={`block w-full rounded-md border ${error ? 'border-red-300' : 'border-gray-300'} pl-7 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm`}
                            placeholder="1000"
                          />
                        </div>
                        <p className="mt-1 text-xs text-gray-500">Disponible para asignar: ${(unassignedBalance + (editingGoalId ? goals.find(g => g.id === editingGoalId)?.currentAmount || 0 : 0)).toLocaleString()}</p>
                        {error && <p className="mt-1 text-sm text-red-600 font-medium">{error}</p>}
                      </div>

                      <div>
                        <label htmlFor="goal-date" className="block text-sm font-medium text-gray-700">
                          Fecha
                        </label>
                        <div className="mt-1">
                          <input
                            type="date"
                            id="goal-date"
                            required
                            value={deadline}
                            onChange={(e) => setDeadline(e.target.value)}
                            className="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                          />
                        </div>
                      </div>

                      {/* New Section: Projection */}
                      {targetAmount && currentAmount && deadline && parseFloat(currentAmount) < parseFloat(targetAmount) && (
                        (() => {
                          const target = parseFloat(targetAmount);
                          const current = parseFloat(currentAmount);
                          const today = new Date();
                          const deadlineDate = new Date(deadline);
                          const monthsUntil = Math.max(0.1, (deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24 * 30.44));
                          const requiredMonthly = (target - current) / monthsUntil;
                          
                          return (
                            <div className="mt-8 pt-6 border-t border-gray-100">
                              <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-indigo-500" />
                                Tu Proyección para esta Meta
                              </h3>
                              <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-5">
                                <p className="text-base font-bold text-indigo-900 mb-2 flex items-center gap-2">
                                  <DollarSign className="w-4 h-4" />
                                  Ahorro Mensual Requerido: ${requiredMonthly.toLocaleString(undefined, {maximumFractionDigits: 0})}
                                </p>
                                <p className="text-sm text-indigo-700 leading-relaxed">
                                  A este ritmo, completarás tu meta en {Math.ceil(monthsUntil)} {Math.ceil(monthsUntil) === 1 ? 'mes' : 'meses'}.
                                  {requiredMonthly > monthlySavingCapacity && (
                                    <span className="block mt-2 text-red-600 font-semibold">
                                      ⚠️ Este monto supera tu capacidad mensual de ahorro (${monthlySavingCapacity.toLocaleString()}).
                                    </span>
                                  )}
                                </p>
                              </div>
                            </div>
                          );
                        })()
                      )}

                      <div className="pt-6 flex justify-end gap-3 mt-auto">
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          {editingGoalId ? 'Actualizar Meta' : 'Guardar Meta'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Detalles de Meta y Proyección */}
      {selectedGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-600" />
                Detalle de Meta
              </h2>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => handleEdit(selectedGoal)}
                  className="text-gray-400 hover:text-indigo-600 transition-colors"
                  title="Editar meta"
                >
                  <Pencil className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => {
                    deleteGoal(selectedGoal.id);
                    setSelectedGoal(null);
                  }}
                  className="text-gray-400 hover:text-red-600 transition-colors"
                  title="Eliminar meta"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
                <div className="w-px h-5 bg-gray-300 mx-1"></div>
                <button 
                  onClick={() => setSelectedGoal(null)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-1">{selectedGoal.name}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <CalendarDays className="w-4 h-4" />
                  <span>Fecha límite: {selectedGoal.deadline}</span>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                <div className="flex justify-between mb-1 text-sm">
                  <span className="text-gray-500">Ahorro Actual</span>
                  <span className="font-medium text-gray-900">${selectedGoal.currentAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between mb-3 text-sm">
                  <span className="text-gray-500">Monto Objetivo</span>
                  <span className="font-medium text-gray-900">${selectedGoal.targetAmount.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5 mb-1">
                  <div 
                    className="h-2.5 rounded-full bg-indigo-600"
                    style={{ width: `${Math.min(100, (selectedGoal.currentAmount / selectedGoal.targetAmount) * 100)}%` }}
                  ></div>
                </div>
                <div className="text-right text-xs text-gray-500 font-medium">
                  Restante: ${(selectedGoal.targetAmount - selectedGoal.currentAmount).toLocaleString()}
                </div>
              </div>

              <div className="border-t border-gray-100 pt-5">
                <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-500" />
                  Análisis de Viabilidad y Tiempo
                </h4>
                
                {(() => {
                  const viability = calculateViability(selectedGoal.targetAmount, selectedGoal.currentAmount, selectedGoal.deadline, monthlySavingCapacity);
                  const ViabilityIcon = viability.icon;
                  const months = calculateMonthsToGoal(selectedGoal.targetAmount, selectedGoal.currentAmount);

                  return (
                    <div className="space-y-4">
                      {/* Tarjeta de Viabilidad */}
                      <div className={`p-4 rounded-lg border flex gap-3 items-start ${viability.bg} ${viability.color} ${viability.border}`}>
                        <ViabilityIcon className="w-5 h-5 mt-0.5 flex-shrink-0" />
                        <div className="w-full">
                          <p className="font-bold text-sm uppercase tracking-wider mb-1">{viability.label}</p>
                          <p className="text-sm mb-1">{viability.message}</p>
                        </div>
                      </div>

                      {/* Tarjeta de Tiempo Estimado */}
                      {selectedGoal.currentAmount < selectedGoal.targetAmount && allocatedCapacityPerGoal > 0 && months !== null && (
                        <div className="bg-gray-50 rounded-lg p-4 border border-gray-100 text-center">
                          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Tiempo estimado al ritmo actual</p>
                          <p className="text-2xl font-bold text-gray-900 my-1">{months} {months === 1 ? 'mes' : 'meses'}</p>
                          <p className="text-xs text-indigo-600 font-medium">
                            Lo lograrías aprox. en {getEstimatedDate(months)}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
            
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
              <button 
                onClick={() => setSelectedGoal(null)}
                className="px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
