import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

interface UserProfile {
  profile?: 'student' | 'employee' | 'freelancer' | 'business';
  monthlyIncome?: number;
  currentBalance?: number;
  onboardingCompleted?: boolean;
}

interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
  profile?: UserProfile;
}

interface AuthContextType {
  currentUser: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateUserProfile: (profileData: UserProfile) => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USERS: 'moneymanager_users',
  CURRENT_USER: 'moneymanager_current_user'
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  }, [currentUser]);

  const getUsers = (): User[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.USERS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  };

  const saveUsers = (users: User[]) => {
    try {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } catch (error) {
      console.error('Error saving users:', error);
    }
  };

  const register = async (name: string, email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const users = getUsers();
    
    // Validar que el email no esté registrado
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, error: 'Este correo ya está registrado' };
    }

    // Validaciones básicas
    if (name.trim().length < 2) {
      return { success: false, error: 'El nombre debe tener al menos 2 caracteres' };
    }

    if (password.length < 6) {
      return { success: false, error: 'La contraseña debe tener al menos 6 caracteres' };
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password, // En producción esto debería estar hasheado
      createdAt: new Date().toISOString(),
      profile: {
        onboardingCompleted: false
      }
    };

    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);

    return { success: true };
  };

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const users = getUsers();
    
    const user = users.find(u => 
      u.email.toLowerCase() === email.toLowerCase().trim() && 
      u.password === password
    );

    if (!user) {
      return { success: false, error: 'Correo o contraseña incorrectos' };
    }

    setCurrentUser(user);
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const updateUserProfile = async (profileData: UserProfile) => {
    if (!currentUser) return;

    const users = getUsers();
    const updatedUser = {
      ...currentUser,
      profile: {
        ...currentUser.profile,
        ...profileData
      }
    };

    const updatedUsers = users.map(u => 
      u.id === currentUser.id ? updatedUser : u
    );

    saveUsers(updatedUsers);
    setCurrentUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ 
      currentUser, 
      login, 
      register, 
      logout, 
      updateUserProfile,
      isAuthenticated: !!currentUser 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};