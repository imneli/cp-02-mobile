import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';

export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  password: string;
  role: UserRole;
}

type AuthContextType = {
  currentUser: User | null;
  isLoggedIn: boolean;
  isAdmin: boolean;
  users: User[];
  login: (username: string, password: string) => boolean;
  logout: () => void;
  addUser: (username: string, password: string, role: UserRole) => boolean;
  removeUser: (id: string) => void;
};

const STORAGE_KEY = 'bruto_users';

const SEED_USERS: User[] = [
  { id: '1', username: 'admin', password: '1234', role: 'admin' },
];

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>(SEED_USERS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        const saved: User[] = JSON.parse(raw);
        // merge seed admin if wiped
        const hasAdmin = saved.some((u) => u.role === 'admin');
        setUsers(hasAdmin ? saved : [...SEED_USERS, ...saved]);
      }
    });
  }, []);

  function persist(next: User[]) {
    setUsers(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function login(username: string, password: string): boolean {
    const user = users.find((u) => u.username === username && u.password === password);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  }

  function logout() {
    setCurrentUser(null);
  }

  function addUser(username: string, password: string, role: UserRole): boolean {
    if (users.some((u) => u.username === username)) return false;
    persist([...users, { id: Date.now().toString(), username, password, role }]);
    return true;
  }

  function removeUser(id: string) {
    persist(users.filter((u) => u.id !== id));
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isLoggedIn: currentUser !== null,
        isAdmin: currentUser?.role === 'admin',
        users,
        login,
        logout,
        addUser,
        removeUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
