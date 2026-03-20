import { createContext, useState, useEffect } from "react";
import { useAlert } from "../../context/Alert/useAlert";
import { API_BASE_URL } from "../../utils/constants";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const { showAlert } = useAlert();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const validateToken = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_BASE_URL}/auth/validate`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Invalid or expired token");

        const data = await res.json();

        if (isMounted) setUser(data);
      } catch {
        localStorage.removeItem("token");
        if (isMounted) {
          setUser(null);
          showAlert("Session timed out.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    validateToken();

    return () => {
      isMounted = false;
    };
  }, [showAlert]);

  const login = (token, userData) => {
    localStorage.setItem("token", token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    showAlert("Successfully logged out");
  };

  const expire = (shouldAlert = true) => {
    localStorage.removeItem("token");
    setUser(null);
    if (shouldAlert) {
      showAlert("Session timed out");
    }
  };


  return (
    <AuthContext.Provider value={{ user, loading, login, logout, expire }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
