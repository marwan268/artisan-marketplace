import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LoginForm } from "@/features/authentication/LoginForm";
import { useAuth } from "@/context/AuthContext";

export function Login() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) navigate("/", { replace: true });
  }, [isLoading, isAuthenticated, navigate]);

  if (isLoading) return null;
  if (isAuthenticated) return null;

  return (
    <div className="min-h-svh flex flex-col md:flex-row">
      {/* Left: checkered panel - mobile top, desktop/tablet left (50–60%) */}
      <div
        className="h-32 md:h-auto md:min-h-svh md:w-[55%] rounded-b-2xl md:rounded-none shrink-0"
        style={{
          backgroundImage: `
            linear-gradient(45deg, #f0f0f0 25%, transparent 25%),
            linear-gradient(-45deg, #f0f0f0 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #f0f0f0 75%),
            linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)
          `,
          backgroundColor: "#e8e8e8",
          backgroundPosition: "0 0, 0 12px, 12px -12px, -12px 0",
        }}
        aria-hidden="true"
      />
      {/* Right: form - mobile below panel, desktop/tablet right */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-10 bg-background">
        <div className="w-full max-w-md">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
            Welcome Back to Artisan Marketplace
          </h1>
          <p className="mt-2 text-muted-foreground text-sm md:text-base">
            Sign in to manage your products, track orders, and keep your shop running smoothly.
          </p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
