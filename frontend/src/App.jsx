import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login/Login";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/Auth/AuthContext";
import { AlertProvider } from "./context/Alert/AlertContext";
import PrivateRoute from "./components/PrivateRoute";
import Dashboard from "./pages/Dashboard/Dashboard";
import Layout from "./components/Layout";
import Approval from "./pages/Approval/Approval";

const App = () => {
  return (
    <AlertProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </PrivateRoute>
              }
            />
            <Route
              path="/management"
              element={
                <PrivateRoute>
                  <Layout>
                    <Approval />
                  </Layout>
                </PrivateRoute>
              }
            />

            <Route path="*" element={<Login />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </AlertProvider>
  );
};

export default App;
