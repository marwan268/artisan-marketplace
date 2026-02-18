import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useGetCurrentUser } from "@/features/accounts/api/use-get-current-user";

function ProtectedRoute() {
  const location = useLocation();
  const token = localStorage.getItem("token");
  const { data, isPending, isError } = useGetCurrentUser();

  if (!token) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  if (isPending) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-sm text-zinc-600">
        Checking authentication...
      </div>
    );
  }

  if (isError || !data?.data?.user) {
    localStorage.removeItem("token");
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
