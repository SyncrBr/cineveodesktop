// ARQUIVO: src/App.tsx
import "./index.css"; // Importação dos estilos globais e Tailwind
import { useState } from "react";
import { HashRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { NotificationProvider, useNotification } from "./context/NotificationContext";
import { NetworkProvider } from "./context/NetworkContext";
import NotificationContainer from "./components/notification/NotificationContainer";
import Welcome from "./components/Welcome";
import AuthGuard from "./components/AuthGuard";
import Login from "./pages/Login";
import OfflineFallback from "./pages/OfflineFallback";
import background from "./assets/background.png";

// Componente interno do Dashboard (exemplo)
function Dashboard() {
  const { user, logout } = useAuth();
  const { addNotification } = useNotification();

  const handleTestNotification = () => {
    addNotification('info', 'Isso é uma notificação de teste do sistema CineVEO.', 'Teste de Sistema');
  };

  return (
    <div className="app-content" style={{ padding: 20, color: "white" }}>
      <h1>Bem-vindo, {user?.full_name}</h1>
      <p>Status: {user?.is_vip ? "VIP 🌟" : "Membro Gratuito"}</p>
      <button onClick={handleTestNotification} className="btn-cineveo mr-2 mt-4">Testar Notificação</button>
      <button onClick={logout} style={{ marginTop: 20, padding: "10px 20px" }}>
        Sair
      </button>
    </div>
  );
}

function AppRoutes() {
  const [showWelcome, setShowWelcome] = useState(true);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/offline" element={<OfflineFallback />} />

      <Route
        path="/*"
        element={
          <>
            {showWelcome && (
              <Welcome
                onStart={() => setShowWelcome(false)}
                backgroundImage={background}
                duration={3000}
              />
            )}

            {!showWelcome && (
              <AuthGuard>
                <Dashboard />
              </AuthGuard>
            )}
          </>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <HashRouter>
          <NetworkProvider>
            <AppRoutes />
            <NotificationContainer />
          </NetworkProvider>
        </HashRouter>
      </NotificationProvider>
    </AuthProvider>
  );
}
