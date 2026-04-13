import type { ReactElement } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import DashboardPage from "./pages/DashboardPage";
import AuthPage from "./pages/AuthPage";
import { setAuthToken } from "./lib/api";
import { loadToken } from "./lib/storage";

function ProtectedRoute({ children }: { children: ReactElement }) {
  const token = loadToken();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  setAuthToken(token);
  return children;
}

export default function App() {
  const navigate = useNavigate();

  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/signup" element={<AuthPage mode="signup" />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardPage onLogout={() => navigate("/login")} />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
