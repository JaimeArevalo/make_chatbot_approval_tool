/* eslint-disable react-hooks/exhaustive-deps */
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/Auth/useAuth";
import { useEffect } from "react";
import { API_BASE_URL } from "../utils/constants";

const PrivateRoute = ({ children }) => {
  const { user, loading, expire } = useAuth();
  const location = useLocation();

  useEffect(() => {
    
    
    const validateToken = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        expire(false);
        return;
      }
      
      try {
        const res = await fetch(`${API_BASE_URL}/auth/validate`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Invalid or expired token");

      } catch {
        expire();
      }
    };

    validateToken();
  }, [location]);

  if (loading) return <div></div>;

  return user ? children : <Navigate to="/login" />;
};

export default PrivateRoute;
