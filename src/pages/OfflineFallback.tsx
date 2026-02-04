// ARQUIVO: src/pages/OfflineFallback.tsx
import { WifiOff, RefreshCw } from "lucide-react";
import { useNetwork } from "../context/NetworkContext";
import { useState } from "react";

const OfflineFallback = () => {
  const { checkConnectivity } = useNetwork();
  const [isChecking, setIsChecking] = useState(false);

  const handleRetry = async () => {
    setIsChecking(true);
    await checkConnectivity();
    // Pequeno delay visual para UX
    setTimeout(() => setIsChecking(false), 1000);
  };

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-cineveo-main text-white p-6 animate-fade-in">
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-cineveo-gold opacity-20 blur-xl rounded-full"></div>
        <WifiOff
          className="w-24 h-24 text-cineveo-gold relative z-10"
          strokeWidth={1.5}
        />
      </div>

      <h1 className="text-3xl font-bold mb-2 tracking-wide">Conexão Perdida</h1>
      <p className="text-cineveo-gray text-center max-w-md mb-8">
        Não foi possível conectar aos servidores do CineVEO. Verifique sua
        conexão com a internet.
      </p>

      <button
        onClick={handleRetry}
        disabled={isChecking}
        className={`
          flex items-center gap-2 px-8 py-3 rounded-lg font-semibold transition-all
          ${
            isChecking
              ? "bg-cineveo-modal text-cineveo-gray cursor-wait"
              : "bg-cineveo-gold hover:bg-yellow-600 text-white shadow-lg hover:shadow-yellow-900/20"
          }
        `}
      >
        <RefreshCw className={`w-5 h-5 ${isChecking ? "animate-spin" : ""}`} />
        {isChecking ? "Verificando..." : "Tentar Novamente"}
      </button>
    </div>
  );
};

export default OfflineFallback;
