import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ProductsProvider } from "@/context/ProductsContext";
import { ArtisanProvider } from "@/context/ArtisanContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Dashboard } from "@/pages/Dashboard";
import { Products } from "@/pages/Products";
import { ProductFormPage } from "@/pages/ProductFormPage";
import { Orders } from "@/pages/Orders";
import { OrderDetail } from "@/pages/OrderDetail";
import { Profile } from "@/pages/Profile";

function App() {
  return (
    <BrowserRouter>
      <ArtisanProvider>
        <ProductsProvider>
          <Routes>
          <Route element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="produits" element={<Products />} />
            <Route path="produits/nouveau" element={<ProductFormPage />} />
            <Route path="produits/:id/modifier" element={<ProductFormPage />} />
            <Route path="commandes" element={<Orders />} />
            <Route path="commandes/:id" element={<OrderDetail />} />
            <Route path="profil" element={<Profile />} />
          </Route>
        </Routes>
        </ProductsProvider>
      </ArtisanProvider>
    </BrowserRouter>
  );
}

export default App;
