/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import type { Notification } from '../../context/NotificationContext';
import './Notification.css';

interface NotificationToastProps {
  notification: Notification;
  onRemove: (id: string) => void;
}

const NotificationToast = ({ notification, onRemove }: NotificationToastProps) => {
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = () => {
    setIsClosing(true);
    // Aguarda a animação CSS terminar (300ms) antes de remover do estado
    setTimeout(() => onRemove(notification.id), 300);
  };

  useEffect(() => {
    if (notification.duration && notification.duration > 0) {
      const timer = setTimeout(handleClose, notification.duration);
      return () => clearTimeout(timer);
    }
  }, [notification.duration]);

  const getIcon = () => {
    switch (notification.type) {
      case 'success': return <CheckCircle size={20} />;
      case 'error': return <AlertCircle size={20} />;
      case 'warning': return <AlertTriangle size={20} />;
      case 'info': return <Info size={20} />;
      default: return <Info size={20} />;
    }
  };

  return (
    <div className={`notification-toast ${notification.type} ${isClosing ? 'closing' : ''}`} role="alert">
      <div className="notification-icon">{getIcon()}</div>
      <div className="notification-content">
        {notification.title && <h4 className="notification-title">{notification.title}</h4>}
        <p className="notification-message">{notification.message}</p>
      </div>
      <button className="notification-close" onClick={handleClose} aria-label="Fechar">
        <X size={16} />
      </button>
    </div>
  );
};

export default NotificationToast;