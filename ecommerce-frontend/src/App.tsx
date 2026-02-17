import { BrowserRouter, Link, Route, Routes } from "react-router-dom";

import LoginDialog from "@/components/auth/LoginDialog";
import SignupDialog from "@/components/auth/SignupDialog";
import About from "./pages/About";
import Home from "./pages/Home";

function App() {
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
          </div>
          <div className="flex items-center gap-3">
            <LoginDialog />
            <SignupDialog />
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
