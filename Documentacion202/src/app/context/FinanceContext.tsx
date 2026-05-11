import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Transaction, Goal, mockTransactions, mockGoals } from '../data/mockData';
import { useAuth } from './AuthContext';

interface FinanceContextType {
  transactions: Transaction[];
  goals: Goal[];
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoal: (id: string, goal: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

// Funciones helper para localStorage
const loadFromStorage = <T,>(key: string, defaultValue: T): T => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch (error) {
    console.error(`Error loading ${key} from localStorage:`, error);
    return defaultValue;
  }
};

const saveToStorage = <T,>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving ${key} to localStorage:`, error);
  }
};

export const FinanceProvider = ({ children }: { children: ReactNode }) => {
  const { currentUser } = useAuth();
  
  // Generar claves únicas por usuario
  const getStorageKey = (type: 'transactions' | 'goals') => {
    const userId = currentUser?.id || 'guest';
    return `moneymanager_${userId}_${type}`;
  };

  // Cargar datos desde localStorage, o usar array vacío si no hay nada guardado
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    if (!currentUser) return [];
    return loadFromStorage(getStorageKey('transactions'), []);
  });
  
  const [goals, setGoals] = useState<Goal[]>(() => {
    if (!currentUser) return [];
    return loadFromStorage(getStorageKey('goals'), []);
  });

  // Recargar datos cuando cambia el usuario
  useEffect(() => {
    if (currentUser) {
      setTransactions(loadFromStorage(getStorageKey('transactions'), []));
      setGoals(loadFromStorage(getStorageKey('goals'), []));
    } else {
      setTransactions([]);
      setGoals([]);
    }
  }, [currentUser?.id]);

  // Guardar transacciones en localStorage cada vez que cambien
  useEffect(() => {
    if (currentUser) {
      saveToStorage(getStorageKey('transactions'), transactions);
    }
  }, [transactions, currentUser?.id]);

  // Guardar metas en localStorage cada vez que cambien
  useEffect(() => {
    if (currentUser) {
      saveToStorage(getStorageKey('goals'), goals);
    }
  }, [goals, currentUser?.id]);

  const addTransaction = (tx: Omit<Transaction, 'id'>) => {
    const newTx = { ...tx, id: Math.random().toString(36).substr(2, 9) };
    setTransactions([newTx, ...transactions]);
  };

  const addGoal = (goal: Omit<Goal, 'id'>) => {
    const newGoal = { ...goal, id: Math.random().toString(36).substr(2, 9) };
    setGoals([...goals, newGoal]);
  };

  const updateGoal = (id: string, updatedData: Partial<Goal>) => {
    setGoals(goals.map(g => g.id === id ? { ...g, ...updatedData } : g));
  };

  const deleteGoal = (id: string) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  return (
    <FinanceContext.Provider value={{ transactions, goals, addTransaction, addGoal, updateGoal, deleteGoal }}>
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};