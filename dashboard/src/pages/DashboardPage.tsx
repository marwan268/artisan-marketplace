import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth.store";

function DashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const logout = () => {
    clearAuth();
    navigate("/?auth=login", { replace: true });
  };

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-3xl rounded-xl border bg-background p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Artisan Dashboard</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Welcome, {user?.firstName} {user?.lastName}. You are signed in as{" "}
          <span className="font-semibold text-foreground">{user?.role}</span>.
        </p>

        <div className="mt-6 flex items-center gap-3">
          <Button variant="outline" onClick={logout}>
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
