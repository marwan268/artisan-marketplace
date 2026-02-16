import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { SignupForm } from "@/features/authentication/SignupForm";
import { useAuth } from "@/context/AuthContext";

export function Register() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) navigate("/", { replace: true });
  }, [isLoading, isAuthenticated, navigate]);

  if (isLoading) return null;
  if (isAuthenticated) return null;

  return (
    <div className="min-h-svh flex flex-col md:flex-row">
      <div
        className="h-32 md:h-auto md:min-h-svh md:w-[45%] rounded-b-2xl md:rounded-none shrink-0"
        style={{
          backgroundImage: `linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f0f0f0 75%), linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)`,
          backgroundColor: "#e8e8e8",
          backgroundPosition: "0 0, 0 12px, 12px -12px, -12px 0",
        }}
        aria-hidden="true"
      />
      <div className="flex-1 flex items-center justify-center p-6 md:p-10 bg-background">
        <div className="w-full max-w-md">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
            Create Your Artisan Marketplace Account
          </h1>
          <p className="mt-2 text-muted-foreground text-sm md:text-base">
            Join the Artisan Marketplace to showcase your crafts, manage orders, and connect with customers.
          </p>
          <SignupForm />
        </div>
      </div>
    </div>
  );
}