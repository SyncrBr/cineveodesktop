// ARQUIVO: src/context/NetworkContext.tsx
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
  useRef,
} from "react";
import { useNavigate, useLocation } from "react-router-dom";

interface NetworkContextType {
  isOnline: boolean;
  checkConnectivity: () => Promise<void>;
}

const NetworkContext = createContext<NetworkContextType | null>(null);

export const NetworkProvider = ({ children }: { children: ReactNode }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const navigate = useNavigate();
  const location = useLocation();

  // Armazena a rota anterior para re-hidratação (evita loop se já estiver em /offline)
  const lastRouteRef = useRef<string>(
    location.pathname !== "/offline" ? location.pathname : "/",
  );

  // Função de verificação robusta (Híbrida: Nativa + HTTP HEAD)
  const checkConnectivity = async () => {
    // 1. Verificação rápida via API do Navegador
    if (!navigator.onLine) {
      handleOffline();
      return;
    }

    // 2. Verificação via Electron Main Process (Interface de Rede)
    try {
      const electronNetStatus = await window.auth.getNetworkStatus();
      if (!electronNetStatus) {
        handleOffline();
        return;
      }
    } catch (e) {
      console.warn("Falha ao verificar status via Electron:", e);
    }

    // 3. Polling Silencioso (HTTP HEAD) para detectar "Sem Internet" ou Captive Portals
    // Usamos favicon.ico ou um endpoint leve com cache-busting
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); // Timeout de 3s

      await fetch(
        "https://www.google.com/favicon.ico?" + new Date().getTime(),
        {
          method: "HEAD",
          mode: "no-cors", // Importante para evitar erros de CORS em endpoints externos
          signal: controller.signal,
        },
      );

      clearTimeout(timeoutId);

      // Se chegou aqui, temos conexão
      handleOnline();
    } catch {
      // Erro de rede real
      handleOffline();
    }
  };

  const handleOffline = () => {
    if (isOnline) {
      setIsOnline(false);
      // Salva a rota atual antes de redirecionar, se não for a própria página offline
      if (location.pathname !== "/offline") {
        lastRouteRef.current = location.pathname;
        navigate("/offline", { replace: true });
      }
    }
  };

  const handleOnline = () => {
    if (!isOnline) {
      setIsOnline(true);
      // Re-hydration: Volta para a rota onde o usuário estava
      const target =
        lastRouteRef.current === "/offline" ? "/" : lastRouteRef.current;
      navigate(target, { replace: true });
    }
  };

  useEffect(() => {
    // Listeners nativos para reação imediata
    window.addEventListener("online", checkConnectivity);
    window.addEventListener("offline", handleOffline);

    // Polling intervalado (5000ms)
    const interval = setInterval(checkConnectivity, 5000);

    return () => {
      window.removeEventListener("online", checkConnectivity);
      window.removeEventListener("offline", handleOffline);
      clearInterval(interval);
    };
  }, [isOnline, location.pathname]); // Dependências para garantir estado atualizado

  return (
    <NetworkContext.Provider value
    ={{ isOnline, checkConnectivity }}>
      {children}
    </NetworkContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useNetwork = () => {
  const context = useContext(NetworkContext);
  if (!context)
    throw new Error("useNetwork deve ser usado dentro de um NetworkProvider");
  return context;
};
