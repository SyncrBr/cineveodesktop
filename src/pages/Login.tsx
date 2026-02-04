import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useNotification } from "../context/NotificationContext";
import { ArrowRight, Loader2, KeyRound } from "lucide-react";
import logo from "../assets/cineveo.png";
import background from "../assets/background-login-page.jpg";
import "./Login.css";

const Login = () => {
  const [token, setToken] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const { addNotification } = useNotification();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token.trim()) {
      addNotification(
        "warning",
        "Por favor, insira seu token de acesso para continuar.",
        "Campo Obrigatório"
      );
      return;
    }

    setIsSubmitting(true);

    // Pequeno delay artificial para feedback visual (UX)
    const minLoadingTime = new Promise(resolve => setTimeout(resolve, 800));
    
    const [loginError] = await Promise.all([
        login(token),
        minLoadingTime
    ]);

    if (loginError) {
      addNotification("error", loginError, "Falha na Autenticação");
      setIsSubmitting(false);
    } else {
      addNotification("success", "Sessão iniciada com sucesso.", "Bem-vindo ao CineVEO");
      navigate("/");
    }
  };

  return (
    <div className="login-wrapper" style={{ backgroundImage: `url(${background})` }}>
      <div className="login-overlay" />
      
      <div className="login-container">
        <div className="login-card">
          
          <div className="login-header">
            <img src={logo} alt="CineVEO Logo" className="login-logo" />
            <h1>Bem-vindo de volta</h1>
            <p>
              Digite seu token de acesso para entrar no seu cinema pessoal.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="token">Token de acesso a sua conta do cineveo</label>
              <div className="input-wrapper">
                <div className="input-icon">
                  <KeyRound size={20} />
                </div>
                <input
                  id="token"
                  type="text"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Cole seu token de acesso aqui..."
                  disabled={isSubmitting}
                  autoComplete="off"
                  autoFocus
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="login-button"
            >
              {isSubmitting ? (
                <Loader2 className="spinner" size={20} />
              ) : (
                <>
                  <span>Acessar Plataforma</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="login-footer">
            <p>
              &copy; 2025 CineVEO Desktop. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
