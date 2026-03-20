import { createContext, useState, useCallback } from "react";
import AlertToast from "./AlertToast";

const AlertContext = createContext();

export const AlertProvider = ({ children }) => {
  const [alerts, setAlerts] = useState([]);

  const showAlert = useCallback((message, type = "error", duration = 4000) => {
    setAlerts((prev) => {
      const alreadyVisible = prev.some(
        (alert) => alert.message === message && alert.type === type
      );
      if (alreadyVisible) return prev;

      const id = Date.now();
      const newAlerts = [...prev, { id, message, type }];
      setTimeout(() => {
        setAlerts((current) => current.filter((a) => a.id !== id));
      }, duration);
      return newAlerts;
    });
  }, []);

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      <div className="fixed top-6 left-10/12 transform -translate-x-1/2 z-[60] space-y-2">
        {alerts.map((alert) => (
          <AlertToast key={alert.id} {...alert} />
        ))}
      </div>
    </AlertContext.Provider>
  );
};

export default AlertContext;
