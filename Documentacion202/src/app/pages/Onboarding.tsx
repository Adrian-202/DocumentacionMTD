import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { WalletCards, GraduationCap, Briefcase, Laptop, Store, ArrowRight, Loader2, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

type UserProfile = 'student' | 'employee' | 'freelancer' | 'business';

export const Onboarding = () => {
  const navigate = useNavigate();
  const { currentUser, updateUserProfile } = useAuth();
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [currentBalance, setCurrentBalance] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const profileOptions = [
    { id: 'student' as UserProfile, label: 'Estudiante', icon: GraduationCap },
    { id: 'employee' as UserProfile, label: 'Empleado', icon: Briefcase },
    { id: 'freelancer' as UserProfile, label: 'Freelancer', icon: Laptop },
    { id: 'business' as UserProfile, label: 'Negocio Propio', icon: Store },
  ];

  const handleProfileSelect = (selectedProfile: UserProfile) => {
    setProfile(selectedProfile);
  };

  const handleContinueStep1 = () => {
    if (profile) {
      setStep(2);
    }
  };

  const handleFinishOnboarding = async () => {
    if (!monthlyIncome || !currentBalance || !profile) return;

    setIsLoading(true);
    setStep(3);

    // Guardar perfil del usuario
    await updateUserProfile({
      profile,
      monthlyIncome: parseFloat(monthlyIncome),
      currentBalance: parseFloat(currentBalance),
      onboardingCompleted: true,
    });

    // Simular carga
    setTimeout(() => {
      navigate('/dashboard');
    }, 2500);
  };

  const formatCurrency = (value: string) => {
    const number = value.replace(/\D/g, '');
    return number ? parseInt(number).toLocaleString('es-MX') : '';
  };

  const handleIncomeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCurrency(e.target.value);
    setMonthlyIncome(formatted);
  };

  const handleBalanceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCurrency(e.target.value);
    setCurrentBalance(formatted);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 py-4 px-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-indigo-600">
            <WalletCards className="w-8 h-8" />
            <h1 className="text-xl font-bold">MoneyManager</h1>
          </div>
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((num) => (
              <div
                key={num}
                className={`w-2 h-2 rounded-full transition-colors ${
                  step >= num ? 'bg-indigo-600' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          {/* Pantalla 1: Perfil de Usuario */}
          {step === 1 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-8 md:p-12">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Cuéntanos de ti</h2>
                <p className="text-gray-600">Esto nos ayuda a personalizar tu experiencia</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {profileOptions.map((option) => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.id}
                      onClick={() => handleProfileSelect(option.id)}
                      className={`p-6 rounded-lg border-2 transition-all hover:border-indigo-400 hover:bg-indigo-50 ${
                        profile === option.id
                          ? 'border-indigo-600 bg-indigo-50 shadow-md'
                          : 'border-gray-200 bg-white'
                      }`}
                    >
                      <Icon
                        className={`w-12 h-12 mx-auto mb-3 ${
                          profile === option.id ? 'text-indigo-600' : 'text-gray-400'
                        }`}
                      />
                      <p
                        className={`text-center font-medium ${
                          profile === option.id ? 'text-indigo-900' : 'text-gray-700'
                        }`}
                      >
                        {option.label}
                      </p>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={handleContinueStep1}
                disabled={!profile}
                className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                Continuar
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Pantalla 2: Situación Financiera */}
          {step === 2 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-8 md:p-12">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Tu economía actual</h2>
                <p className="text-gray-600">Ayúdanos a entender tu situación financiera</p>
              </div>

              <div className="space-y-6 mb-8">
                <div>
                  <label htmlFor="income" className="block text-sm font-medium text-gray-700 mb-2">
                    ¿Cuánto ganas en un mes promedio?
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                      $
                    </span>
                    <input
                      id="income"
                      type="text"
                      value={monthlyIncome}
                      onChange={handleIncomeChange}
                      placeholder="0"
                      className="w-full pl-8 pr-4 py-4 text-lg border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">Ingresa tu ingreso mensual aproximado</p>
                </div>

                <div>
                  <label htmlFor="balance" className="block text-sm font-medium text-gray-700 mb-2">
                    ¿Con cuánto dinero cuentas hoy mismo?
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                      $
                    </span>
                    <input
                      id="balance"
                      type="text"
                      value={currentBalance}
                      onChange={handleBalanceChange}
                      placeholder="0"
                      className="w-full pl-8 pr-4 py-4 text-lg border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">Tu saldo disponible actual</p>
                </div>
              </div>

              <button
                onClick={handleFinishOnboarding}
                disabled={!monthlyIncome || !currentBalance}
                className="w-full py-4 px-6 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium text-lg"
              >
                Configurar mi cuenta
              </button>

              <button
                onClick={() => setStep(1)}
                className="w-full mt-3 py-2 px-6 text-gray-600 hover:text-gray-900 transition-colors font-medium"
              >
                Volver
              </button>
            </div>
          )}

          {/* Pantalla 3: Carga/Éxito */}
          {step === 3 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-8 md:p-12">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-indigo-100 mb-6">
                  {isLoading ? (
                    <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
                  ) : (
                    <CheckCircle className="w-10 h-10 text-indigo-600" />
                  )}
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Estamos preparando tu resumen financiero...
                </h2>
                <p className="text-gray-600">
                  En un momento podrás comenzar a gestionar tus finanzas
                </p>

                <div className="mt-8">
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div className="bg-indigo-600 h-2 rounded-full animate-pulse" style={{ width: '70%' }} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
