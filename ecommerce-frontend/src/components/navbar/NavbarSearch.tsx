import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search, Store, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import { cn } from "@/lib/utils";
import { getAllProducts } from "@/services/api/products";

type SearchCategory = "Products" | "Artisans";

interface NavbarSearchProps {
  isNavbarShrunk?: boolean;
  hasVerifyBanner?: boolean;
}

const getProductId = (product: { _id?: string; id?: string }): string =>
  product._id ?? product.id ?? "";

const getSellerId = (seller: { _id?: string; id?: string }): string =>
  seller._id ?? seller.id ?? "";

const normalizeSearchValue = (value: string): string =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

function NavbarSearch({
  isNavbarShrunk = false,
  hasVerifyBanner = false,
}: NavbarSearchProps) {
  const { t, i18n } = useTranslation();
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";
  const [isOpen, setIsOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [searchCategory, setSearchCategory] =
    useState<SearchCategory>("Products");
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    if (searchValue.trim().length === 0 && submittedQuery.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSubmittedQuery("");
    }
  }, [searchValue, submittedQuery]);

  const productsQuery = useQuery({
    queryKey: ["navbar-search", "products", submittedQuery],
    queryFn: () =>
      getAllProducts({
        search: submittedQuery,
        page: 1,
        limit: 8,
        sort: "-createdAt",
      }),
    enabled:
      isOpen &&
      searchCategory === "Products" &&
      submittedQuery.trim().length >= 2,
    retry: false,
  });

  const artisansQuery = useQuery({
    queryKey: ["navbar-search", "artisans", submittedQuery],
    queryFn: () =>
      getAllProducts({
        page: 1,
        limit: 60,
        sort: "-createdAt",
      }),
    enabled:
      isOpen &&
      searchCategory === "Artisans" &&
      submittedQuery.trim().length >= 2,
    retry: false,
  });

  const artisans = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        firstName: string;
        lastName: string;
        email?: string;
        profileImage?: string;
        productCount: number;
      }
    >();

    artisansQuery.data?.data?.products?.forEach((product) => {
      const seller = product.seller;
      if (!seller) return;
      const sellerId = getSellerId(seller);
      if (!sellerId) return;

      const existing = map.get(sellerId);
      if (existing) {
        existing.productCount += 1;
      } else {
        map.set(sellerId, {
          id: sellerId,
          firstName: seller.firstName ?? "",
          lastName: seller.lastName ?? "",
          email: seller.email,
          profileImage: seller.profileImage,
          productCount: 1,
        });
      }
    });

    return Array.from(map.values());
  }, [artisansQuery.data, submittedQuery]);

  const artisanFullNames = useMemo(
    () => artisans.map((artisan) => `${artisan.firstName} ${artisan.lastName}`.trim()),
    [artisans],
  );

  const { t: translateArtisanName } = useBatchTranslation(
    artisanFullNames,
    i18n.resolvedLanguage || i18n.language || "en",
  );

  const filteredArtisans = useMemo(() => {
    const q = normalizeSearchValue(submittedQuery);
    if (!q) return artisans;

    return artisans.filter((artisan) => {
      const originalName = `${artisan.firstName} ${artisan.lastName}`.trim();
      const translatedName = translateArtisanName(originalName);

      return (
        normalizeSearchValue(originalName).includes(q) ||
        normalizeSearchValue(translatedName).includes(q) ||
        normalizeSearchValue(artisan.email ?? "").includes(q)
      );
    });
  }, [artisans, submittedQuery, translateArtisanName]);

  const panelTop = hasVerifyBanner
    ? isNavbarShrunk
      ? "top-[66px]"
      : "top-[82px]"
    : isNavbarShrunk
      ? "top-20"
      : "top-24";

  const submitSearch = () => {
    const q = searchValue.trim();
    setSubmittedQuery(q);
  };

  const productNames = useMemo(
    () =>
      (productsQuery.data?.data?.products ?? [])
        .map((product) => product.name)
        .filter(Boolean),
    [productsQuery.data?.data?.products],
  );

  const { t: translateDynamic } = useBatchTranslation(
    productNames,
    i18n.resolvedLanguage || i18n.language || "en",
  );

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        className={cn(
          "rounded-full p-2.5 transition",
          isOpen
            ? "bg-primary text-primary-foreground hover:opacity-90"
            : "text-foreground hover:bg-accent",
        )}
        aria-label="Toggle search"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <Search className="h-5 w-5" />
      </button>

      <div
        dir={isRtl ? "rtl" : "ltr"}
        className={cn(
          "fixed left-1/2 z-50 w-[min(96vw,920px)] -translate-x-1/2 rounded-2xl border border-border bg-background/95 p-3 shadow-xl backdrop-blur transition-all duration-300",
          panelTop,
          isOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-2 opacity-0",
        )}
      >
        <div className="group flex h-14 items-center gap-3 rounded-full border border-border bg-muted/60 px-4 transition focus-within:border-primary focus-within:bg-background">
          <Search className="h-5 w-5 text-muted-foreground" />
          <form
            className="w-full"
            onSubmit={(event) => {
              event.preventDefault();
              submitSearch();
            }}
          >
            <input
              ref={inputRef}
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder={t("nav.searchPlaceholder")}
              className="w-full bg-transparent text-start text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </form>
          <div className="hidden items-center rounded-full border border-border bg-background p-1 sm:inline-flex">
            <button
              type="button"
              onClick={() => setSearchCategory("Products")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition",
                searchCategory === "Products"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Store className="h-3.5 w-3.5" />
              {t("nav.searchProducts")}
            </button>
            <button
              type="button"
              onClick={() => setSearchCategory("Artisans")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition",
                searchCategory === "Artisans"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <UserRound className="h-3.5 w-3.5" />
              {t("nav.searchArtisans")}
            </button>
          </div>
          <button
            type="button"
            className="inline-flex rounded-full p-2.5 bg-primary text-primary-foreground hover:opacity-90 h-10 w-10 items-center justify-center transition "
            aria-label="Run search"
            onClick={submitSearch}
          >
            <Search className="h-4 w-4" />
          </button>
        </div>

        {submittedQuery.trim().length > 0 && (
          <div className="mt-3 max-h-[60vh] overflow-y-auto rounded-xl border border-border bg-card p-3">
            <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">
              Results for "{submittedQuery}"
            </p>

            {searchCategory === "Products" && (
              <>
                {productsQuery.isPending && (
                  <p className="text-sm text-muted-foreground">
                    Searching products...
                  </p>
                )}
                {!productsQuery.isPending &&
                  (productsQuery.data?.data?.products?.length || 0) === 0 && (
                    <p className="text-sm text-muted-foreground">
                      No products found.
                    </p>
                  )}
                <div className="grid gap-2 sm:grid-cols-2">
                  {productsQuery.data?.data?.products?.map((product) =>
                    (() => {
                      const productId = getProductId(product);
                      if (!productId) return null;
                      return (
                        <Link
                          key={productId}
                          to={`/products/${productId}`}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center gap-3 rounded-xl border border-border p-2 transition hover:bg-muted/70"
                        >
                          <div className="h-12 w-12 overflow-hidden rounded-md bg-muted">
                            {product.images?.[0] ? (
                              <img
                                src={product.images[0]}
                                alt={translateDynamic(product.name)}
                                className="h-full w-full object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-start text-sm font-medium text-foreground">
                              {translateDynamic(product.name)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              ${product.price}
                            </p>
                          </div>
                        </Link>
                      );
                    })(),
                  )}
                </div>
              </>
            )}

            {searchCategory === "Artisans" && (
              <>
                {artisansQuery.isPending && (
                  <p className="text-sm text-muted-foreground">
                    Searching artisans...
                  </p>
                )}
                {!artisansQuery.isPending && artisans.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No artisans found.
                  </p>
                )}
                <div className="grid gap-2 sm:grid-cols-2">
                  {filteredArtisans.slice(0, 8).map((artisan) => (
                    <Link
                      key={artisan.id}
                      to={`/artisans/${artisan.id}`}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 rounded-xl border border-border p-2"
                    >
                      <div className="h-10 w-10 overflow-hidden rounded-full bg-muted">
                        {artisan.profileImage ? (
                          <img
                            src={artisan.profileImage}
                            alt={`${artisan.firstName} ${artisan.lastName}`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="inline-flex h-10 w-10 items-center justify-center text-xs font-semibold text-foreground">
                            {`${artisan.firstName[0] || ""}${artisan.lastName[0] || ""}`.toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-start text-sm font-medium text-foreground">
                          {translateArtisanName(
                            `${artisan.firstName} ${artisan.lastName}`.trim(),
                          )}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {artisan.email}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {artisan.productCount} products
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default NavbarSearch;
