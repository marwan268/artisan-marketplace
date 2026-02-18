import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut, UserCircle2 } from "lucide-react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";

import LoginDialog from "@/components/auth/LoginDialog";
import SignupDialog from "@/components/auth/SignupDialog";
import { Button } from "@/components/ui/button";
import { getCurrentClientProfile } from "@/services/user/profile.api";
import About from "./pages/About";
import Home from "./pages/Home";
import Profile from "./pages/Profile";

const TOKEN_STORAGE_KEY = "auth_token";

function App() {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_STORAGE_KEY));

  const currentUserQuery = useQuery({
    queryKey: ["client-profile", "nav", token],
    queryFn: getCurrentClientProfile,
    enabled: Boolean(token),
    retry: false,
  });

  useEffect(() => {
    if (!token || !currentUserQuery.isError) return;
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
  }, [currentUserQuery.isError, token]);

  const handleAuthSuccess = () => {
    setToken(localStorage.getItem(TOKEN_STORAGE_KEY));
    void queryClient.invalidateQueries({ queryKey: ["client-profile"] });
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    queryClient.removeQueries({ queryKey: ["client-profile"] });
  };

  const currentUser = currentUserQuery.data?.data.user;

  return (
    <BrowserRouter>
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-6">
        <nav className="mb-8 flex items-center justify-between border-b pb-4">
          <div className="flex items-center gap-4">
            <Link className="font-semibold" to="/">
              Ecommerce
            </Link>
            <Link className="text-muted-foreground text-sm" to="/about">
              About
            </Link>
            <Link className="text-muted-foreground text-sm" to="/profile">
              Profile
            </Link>
          </div>
          <div className="flex items-center gap-3">
            {token ? (
              <>
                <div className="text-muted-foreground flex items-center gap-2 text-sm">
                  <UserCircle2 className="size-4" />
                  <span>
                    {currentUser
                      ? `${currentUser.firstName} ${currentUser.lastName}`
                      : "Logged in"}
                  </span>
                </div>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="mr-1 size-4" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <LoginDialog onAuthSuccess={handleAuthSuccess} />
                <SignupDialog onAuthSuccess={handleAuthSuccess} />
              </>
            )}
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
