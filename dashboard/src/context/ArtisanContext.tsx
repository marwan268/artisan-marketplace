import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { Artisan } from "@/types";
import { mockArtisan } from "@/data/mock";

interface ArtisanContextValue {
  artisan: Artisan;
  updateArtisan: (data: Partial<Artisan>) => void;
}

const ArtisanContext = createContext<ArtisanContextValue | null>(null);

export function ArtisanProvider({ children }: { children: ReactNode }) {
  const [artisan, setArtisan] = useState<Artisan>(mockArtisan);

  const updateArtisan = useCallback((data: Partial<Artisan>) => {
    setArtisan((prev) => ({ ...prev, ...data }));
  }, []);

  return (
    <ArtisanContext.Provider value={{ artisan, updateArtisan }}>
      {children}
    </ArtisanContext.Provider>
  );
}

export function useArtisan() {
  const ctx = useContext(ArtisanContext);
  if (!ctx) throw new Error("useArtisan must be used within ArtisanProvider");
  return ctx;
}
