import { Navigate, Route, Routes } from "react-router-dom";

import RequireArtisanRoute from "@/components/auth/RequireArtisanRoute";
import AdminArtisansPage from "@/pages/AdminArtisansPage";
import AuthPage from "@/pages/AuthPage";
import DashboardPage from "@/pages/DashboardPage";
import ResetPasswordPage from "@/pages/ResetPasswordPage";
import VerifyEmailPage from "@/pages/VerifyEmailPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<AuthPage />} />
      <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
      <Route element={<RequireArtisanRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/dashboard/artisans" element={<AdminArtisansPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
