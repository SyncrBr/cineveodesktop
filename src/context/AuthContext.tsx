/* eslint-disable @typescript-eslint/no-explicit-any */
// ARQUIVO: c:\Users\rafae\cineveodesktop\src\context\AuthContext.tsx
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import type { User } from "../types/electron";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (token: string) => Promise<string | null>; // Retorna erro ou null se sucesso
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (window.auth) {
          const storedUser = await window.auth.check();
          if (storedUser) {
            setUser(storedUser);
          }
        }
      } catch (error) {
        console.error("Falha ao verificar sessão:", error);
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = async (token: string) => {
    setIsLoading(true);
    try {
      // Verificação de segurança para garantir que o preload carregou
      if (!window.auth) {
        throw new Error(
          "Ponte de comunicação (Bridge) não encontrada. Reinicie o aplicativo.",
        );
      }

      const response = await window.auth.login(token);

      if (response.success && response.user) {
        setUser(response.user);
        return null;
      }

      // Retorna o erro específico vindo do backend (ex: Token inválido ou Erro de DB)
      return response.error || "Erro desconhecido ao processar login.";
    } catch (error: any) {
      console.error("Erro crítico no login:", error);
      // Retorna a mensagem real do erro (ex: falha de IPC, timeout)
      return error?.message || "Erro de comunicação interna (IPC).";
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    if (window.auth) {
      await window.auth.logout();
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context)
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  return context;
};
