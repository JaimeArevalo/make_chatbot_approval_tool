import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User } from "lucide-react";

import { useAuth } from "../../context/Auth/useAuth";
import { useAlert } from "../../context/Alert/useAlert";

import { jwtDecode } from "jwt-decode";

import LoginGradientButton from "./components/LoginGradientButton";
import LoginFloatingInput from "./components/LoginFloatingInput";
import { API_BASE_URL } from "../../utils/constants";

const Login = () => {
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [hasFocusedOnce, setHasFocusedOnce] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showAlert } = useAlert();

  useEffect(() => {
    const onFirstFocus = () => {
      if (!hasFocusedOnce) setHasFocusedOnce(true);
    };
    window.addEventListener("focus", onFirstFocus, true);
    window.addEventListener("click", onFirstFocus, true);
    return () => {
      window.removeEventListener("focus", onFirstFocus, true);
      window.removeEventListener("click", onFirstFocus, true);
    };
  }, [hasFocusedOnce]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const formData = new URLSearchParams();
      formData.append("username", loginForm.username);
      formData.append("password", loginForm.password);

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      });

      if (!response.ok) {
        const errorData = await response.json();
        showAlert(errorData.detail || "Invalid credentials");
        return;
      }

      const data = await response.json();
      const decoded = jwtDecode(data.access_token);

      login(data.access_token, decoded);
      navigate("/");
    } catch (error) {
      console.error("Login error:", error);
      showAlert("Unexpected error during login");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-200/30 to-pink-200/30 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-blue-200/30 to-purple-200/30 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-md relative">
        <div className="bg-white/70 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl shadow-purple-500/10">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-slate-900 to-purple-900 rounded-2xl mb-6 shadow-lg shadow-purple-500/25 transform transition-transform hover:scale-105">
              <User className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-3xl font-extralight text-slate-900 mb-2 tracking-tight">
              Welcome Back
            </h1>
            <p className="text-slate-500 text-sm font-light">
              Sign in to continue
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-8">
            <LoginFloatingInput
              id="username"
              value={loginForm.username}
              onChange={(e) =>
                setLoginForm({ ...loginForm, username: e.target.value })
              }
              label="Dealer"
              autoComplete="username"
            />
            <LoginFloatingInput
              id="password"
              type="password"
              value={loginForm.password}
              onChange={(e) =>
                setLoginForm({ ...loginForm, password: e.target.value })
              }
              label="Password"
              autoComplete="current-password"
            />
            <div className="pt-4">
              <LoginGradientButton
                isLoading={isLoading}
                disabled={!hasFocusedOnce || isLoading}
              >
                Sign In
              </LoginGradientButton>
            </div>
          </form>
        </div>

        <div className="absolute -top-2 -right-2 w-4 h-4 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full opacity-60 animate-pulse"></div>
        <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full opacity-60 animate-pulse delay-700"></div>
      </div>
    </div>
  );
};

export default Login;
