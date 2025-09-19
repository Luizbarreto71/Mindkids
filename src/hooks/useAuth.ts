/* eslint-disable react-hooks/rules-of-hooks */
import { createContext, useContext } from 'react';
import { useLocalStorage } from './useLocalStorage';

interface User {
  id: string;
  name: string;
  email: string;
  hasPremium: boolean;
  createdAt: Date;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  hasPremiumAccess: () => boolean;
  activatePremium: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    const [user, setUser] = useLocalStorage<User | null>('currentUser', null);

    return {
      user,
      login: async (email: string, password: string) => {
        try {
          const res = await fetch('http://localhost:4000/api/users/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });
          if (!res.ok) return false;
          const data = await res.json();
          // Ajuste conforme o backend retornar os dados do usuário
          setUser({
            id: data.userId || data._id || '',
            name: data.name || email.split('@')[0],
            email: data.email || email,
            hasPremium: data.isPaid || false,
            createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
          });
          return true;
        } catch {
          return false;
        }
      },
      register: async (name: string, email: string, password: string) => {
        try {
          const res = await fetch('http://localhost:4000/api/users/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password }),
          });
          if (!res.ok) return false;
          const data = await res.json();
          setUser({
            id: data.userId || data._id || '',
            name,
            email,
            hasPremium: data.isPaid || false,
            createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
          });
          return true;
        } catch {
          return false;
        }
      },
      logout: () => {
        setUser(null);
      },
      hasPremiumAccess: () => {
        return user?.hasPremium || false;
      },
      activatePremium: () => {
        if (user) {
          setUser({ ...user, hasPremium: true });
        }
      },
    };
  }
  return context;
}
