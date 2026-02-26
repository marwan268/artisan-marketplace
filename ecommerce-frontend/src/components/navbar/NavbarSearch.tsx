/* eslint-disable react-hooks/purity */
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Clock3, Search, Store, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import { cn } from "@/lib/utils";
import { getProductSearchSuggestions } from "@/services/api/products";
import { useCurrencyFormatter } from "@/lib/currency";

type SearchCategory = "products" | "artisans";

type RecentSearchItem = {
  query: string;
  category: SearchCategory;
  createdAt: number;
};

interface NavbarSearchProps {
  variant?: "navbar" | "hero";
  className?: string;
  isNavbarShrunk?: boolean;
  hasVerifyBanner?: boolean;
}

const RECENT_SEARCHES_KEY = "navbar_recent_searches_v1";
const RECENT_SEARCHES_LIMIT = 6;
const MIN_SEARCH_LENGTH = 2;

const readRecentSearches = (): RecentSearchItem[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecentSearchItem[];
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, RECENT_SEARCHES_LIMIT);
  } catch {
    return [];
  }
};

const writeRecentSearches = (items: RecentSearchItem[]) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    RECENT_SEARCHES_KEY,
    JSON.stringify(items.slice(0, RECENT_SEARCHES_LIMIT)),
  );
};

function NavbarSearch({
  variant = "navbar",
  className,
  isNavbarShrunk = false,
  hasVerifyBanner = false,
}: NavbarSearchProps) {
  const { t, i18n } = useTranslation();
  const { formatCurrency } = useCurrencyFormatter();
  const navigate = useNavigate();
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";
  const isHeroVariant = variant === "hero";

  const [isOpen, setIsOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [debouncedSearchValue, setDebouncedSearchValue] = useState("");
  const [searchCategory, setSearchCategory] =
    useState<SearchCategory>("products");
  const [recentSearches, setRecentSearches] = useState<RecentSearchItem[]>(() =>
    readRecentSearches(),
  );
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearchValue(searchValue.trim());
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [searchValue]);

  useEffect(() => {
    if (!isOpen || isHeroVariant) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onEscape);
    };
  }, [isOpen, isHeroVariant]);

  const shouldFetchSuggestions =
    isOpen && debouncedSearchValue.length >= MIN_SEARCH_LENGTH;

  const suggestionsQuery = useQuery({
    queryKey: ["search-suggestions", searchCategory, debouncedSearchValue],
    queryFn: () =>
      getProductSearchSuggestions({
        q: debouncedSearchValue,
        type: searchCategory,
        limit: searchCategory === "products" ? 8 : 6,
      }),
    enabled: shouldFetchSuggestions,
    retry: false,
  });

  const suggestedProducts = suggestionsQuery.data?.data?.products ?? [];
  const suggestedArtisans = suggestionsQuery.data?.data?.artisans ?? [];

  const productNames = useMemo(
    () => suggestedProducts.map((product) => product.name).filter(Boolean),
    [suggestedProducts],
  );
  const artisanNames = useMemo(
    () =>
      suggestedArtisans
        .map((artisan) => `${artisan.firstName} ${artisan.lastName}`.trim())
        .filter(Boolean),
    [suggestedArtisans],
  );

  const { t: translateProducts } = useBatchTranslation(
    productNames,
    i18n.resolvedLanguage || i18n.language || "en",
  );
  const { t: translateArtisans } = useBatchTranslation(
    artisanNames,
    i18n.resolvedLanguage || i18n.language || "en",
  );

  const persistRecentSearch = (query: string, category: SearchCategory) => {
    const normalized = query.trim();
    if (normalized.length < MIN_SEARCH_LENGTH) return;

    const next: RecentSearchItem[] = [
      { query: normalized, category, createdAt: Date.now() },
      ...recentSearches.filter(
        (item) =>
          !(
            item.query.toLowerCase() === normalized.toLowerCase() &&
            item.category === category
          ),
      ),
    ].slice(0, RECENT_SEARCHES_LIMIT);

    setRecentSearches(next);
    writeRecentSearches(next);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    writeRecentSearches([]);
  };

  const openResultsPage = (query: string, category: SearchCategory) => {
    const trimmed = query.trim();
    if (trimmed.length < MIN_SEARCH_LENGTH) return;

    persistRecentSearch(trimmed, category);
    if (!isHeroVariant) setIsOpen(false);

    if (category === "products") {
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
      return;
    }
    navigate(`/artisans?search=${encodeURIComponent(trimmed)}`);
  };

  const submitSearch = () => openResultsPage(searchValue, searchCategory);
  const selectProduct = (id: string, name: string) => {
    if (!id) return;
    persistRecentSearch(searchValue || name, "products");
    setIsOpen(false);
    navigate(`/products/${id}`);
  };
  const selectArtisan = (id: string, fullName: string) => {
    if (!id) return;
    persistRecentSearch(searchValue || fullName, "artisans");
    setIsOpen(false);
    navigate(`/artisans/${id}`);
  };

  const panelTop = hasVerifyBanner
    ? isNavbarShrunk
      ? "top-[66px]"
      : "top-[82px]"
    : isNavbarShrunk
      ? "top-20"
      : "top-24";

  const showRecentSearches = debouncedSearchValue.length < MIN_SEARCH_LENGTH;

  return (
    <div
      ref={wrapperRef}
      className={cn("relative", className)}
      dir={isRtl ? "rtl" : "ltr"}
    >
      <div
        className={cn(
          isHeroVariant
            ? "relative w-full"
            : "fixed left-1/2 z-50 w-[min(96vw,920px)] -translate-x-1/2 rounded-2xl border border-border bg-background/95 p-3 shadow-xl backdrop-blur transition-all duration-300",
          !isHeroVariant && panelTop,
          !isHeroVariant &&
            (isOpen
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none -translate-y-2 opacity-0"),
        )}
      >
        <div
          className={cn(
            "flex h-14 items-center gap-3 rounded-full px-4 transition",
            isHeroVariant
              ? "border border-border/70 bg-card/90 shadow-sm backdrop-blur focus-within:border-primary/70 focus-within:ring-2 focus-within:ring-primary/25"
              : "border border-border bg-muted/60 focus-within:border-primary focus-within:bg-background",
          )}
        >
          <Search
            className={cn(
              "h-5 w-5",
              isHeroVariant ? "text-primary/85" : "text-muted-foreground",
            )}
          />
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
              onFocus={() => isHeroVariant && setIsOpen(true)}
              onBlur={() => {
                if (isHeroVariant) {
                  window.setTimeout(() => setIsOpen(false), 120);
                }
              }}
              className={cn(
                "w-full bg-transparent text-start text-sm focus:outline-none",
                isHeroVariant
                  ? "text-foreground placeholder:text-muted-foreground"
                  : "text-foreground placeholder:text-muted-foreground",
              )}
            />
          </form>

          <div
            className={cn(
              "inline-flex items-center rounded-full p-1",
              isHeroVariant
                ? "border border-border/70 bg-background/80"
                : "border border-border bg-background",
            )}
          >
            <button
              type="button"
              onClick={() => setSearchCategory("products")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium transition sm:px-3",
                searchCategory === "products"
                  ? isHeroVariant
                    ? "bg-primary text-primary-foreground"
                    : "bg-primary text-primary-foreground shadow-sm"
                  : isHeroVariant
                    ? "text-muted-foreground hover:text-foreground"
                    : "text-muted-foreground hover:text-foreground",
              )}
              aria-label={t("nav.searchProducts")}
            >
              <Store className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {t("nav.searchProducts")}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSearchCategory("artisans")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium transition sm:px-3",
                searchCategory === "artisans"
                  ? isHeroVariant
                    ? "bg-primary text-primary-foreground"
                    : "bg-primary text-primary-foreground shadow-sm"
                  : isHeroVariant
                    ? "text-muted-foreground hover:text-foreground"
                    : "text-muted-foreground hover:text-foreground",
              )}
              aria-label={t("nav.searchArtisans")}
            >
              <UserRound className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {t("nav.searchArtisans")}
              </span>
            </button>
          </div>
        </div>

        {isOpen && (
          <div
            className={cn(
              "mt-3 max-h-[60vh] overflow-y-auto rounded-xl border p-3",
              isHeroVariant
                ? "border-border/70 bg-background/95 shadow-lg backdrop-blur"
                : "border-border bg-card",
            )}
          >
            {showRecentSearches ? (
              <>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p
                    className={cn(
                      "text-xs uppercase tracking-wide",
                      isHeroVariant
                        ? "text-muted-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    {t("nav.recentSearches")}
                  </p>
                  {recentSearches.length > 0 && (
                    <button
                      type="button"
                      onClick={clearRecentSearches}
                      className={cn(
                        "text-xs transition",
                        isHeroVariant
                          ? "text-muted-foreground hover:text-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {t("nav.clearRecent")}
                    </button>
                  )}
                </div>
                {recentSearches.length === 0 ? (
                  <p
                    className={cn(
                      "text-sm",
                      isHeroVariant
                        ? "text-muted-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    {t("nav.noRecentSearches")}
                  </p>
                ) : (
                  <div
                    className={cn(
                      "gap-2",
                      isHeroVariant ? "flex flex-wrap" : "grid sm:grid-cols-2",
                    )}
                  >
                    {recentSearches.map((item) => (
                      <button
                        key={`${item.category}-${item.query}`}
                        type="button"
                        onClick={() => {
                          setSearchCategory(item.category);
                          setSearchValue(item.query);
                        }}
                        className={cn(
                          "flex items-center justify-between gap-2 text-start transition",
                          isHeroVariant
                            ? "rounded-full border border-border/70 bg-background/80 px-3 py-1.5 hover:bg-accent/70"
                            : "rounded-xl border border-border p-2 hover:bg-muted/70",
                        )}
                      >
                        <span className="inline-flex min-w-0 items-center gap-2">
                          <Clock3
                            className={cn(
                              "h-3.5 w-3.5",
                              isHeroVariant
                                ? "text-muted-foreground"
                                : "text-muted-foreground",
                            )}
                          />
                          <span
                            className={cn(
                              "truncate",
                              isHeroVariant
                                ? "text-xs text-foreground"
                                : "text-sm text-foreground",
                            )}
                          >
                            {item.query}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <p
                  className={cn(
                    "mb-2 text-xs uppercase tracking-wide",
                    isHeroVariant
                      ? "text-muted-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {t("nav.resultsFor", { value: debouncedSearchValue })}
                </p>

                {searchCategory === "products" && (
                  <>
                    {suggestionsQuery.isPending && (
                      <p
                        className={cn(
                          "text-sm",
                          isHeroVariant
                            ? "text-muted-foreground"
                            : "text-muted-foreground",
                        )}
                      >
                        {t("nav.searchingProducts")}
                      </p>
                    )}
                    {!suggestionsQuery.isPending &&
                      suggestedProducts.length === 0 && (
                        <p
                          className={cn(
                            "text-sm",
                            isHeroVariant
                              ? "text-muted-foreground"
                              : "text-muted-foreground",
                          )}
                        >
                          {t("nav.noProductsFound")}
                        </p>
                      )}
                    <div className="grid gap-2 sm:grid-cols-2">
                      {suggestedProducts.map((product) => (
                        <button
                          key={product.id}
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() =>
                            selectProduct(product.id, product.name)
                          }
                          className={cn(
                            "flex w-full items-center gap-3 rounded-xl border p-2 text-start transition",
                            isHeroVariant
                              ? "border-border/70 bg-card/80 hover:bg-accent/60"
                              : "border-border hover:bg-muted/70",
                          )}
                        >
                          <div
                            className={cn(
                              "h-12 w-12 overflow-hidden rounded-md",
                              isHeroVariant ? "bg-muted" : "bg-muted",
                            )}
                          >
                            {product.image ? (
                              <img
                                src={product.image}
                                alt={translateProducts(product.name)}
                                className="h-full w-full object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <p
                              className={cn(
                                "truncate text-sm font-medium",
                                isHeroVariant
                                  ? "text-foreground"
                                  : "text-foreground",
                              )}
                            >
                              {translateProducts(product.name)}
                            </p>
                            <p
                              className={cn(
                                "text-xs",
                                isHeroVariant
                                  ? "text-muted-foreground"
                                  : "text-muted-foreground",
                              )}
                            >
                              {formatCurrency(product.price)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {searchCategory === "artisans" && (
                  <>
                    {suggestionsQuery.isPending && (
                      <p
                        className={cn(
                          "text-sm",
                          isHeroVariant
                            ? "text-muted-foreground"
                            : "text-muted-foreground",
                        )}
                      >
                        {t("nav.searchingArtisans")}
                      </p>
                    )}
                    {!suggestionsQuery.isPending &&
                      suggestedArtisans.length === 0 && (
                        <p
                          className={cn(
                            "text-sm",
                            isHeroVariant
                              ? "text-muted-foreground"
                              : "text-muted-foreground",
                          )}
                        >
                          {t("nav.noArtisansFound")}
                        </p>
                      )}
                    <div className="grid gap-2 sm:grid-cols-2">
                      {suggestedArtisans.map((artisan) => (
                        <button
                          key={artisan.id}
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() =>
                            selectArtisan(
                              artisan.id,
                              `${artisan.firstName} ${artisan.lastName}`.trim(),
                            )
                          }
                          className={cn(
                            "flex w-full items-center gap-3 rounded-xl border p-2 text-start transition",
                            isHeroVariant
                              ? "border-border/70 bg-card/80 hover:bg-accent/60"
                              : "border-border hover:bg-muted/70",
                          )}
                        >
                          <div
                            className={cn(
                              "h-10 w-10 overflow-hidden rounded-full",
                              isHeroVariant ? "bg-muted" : "bg-muted",
                            )}
                          >
                            {artisan.profileImage ? (
                              <img
                                src={artisan.profileImage}
                                alt={`${artisan.firstName} ${artisan.lastName}`.trim()}
                                className="h-full w-full object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <p
                              className={cn(
                                "truncate text-sm font-medium",
                                isHeroVariant
                                  ? "text-foreground"
                                  : "text-foreground",
                              )}
                            >
                              {translateArtisans(
                                `${artisan.firstName} ${artisan.lastName}`.trim(),
                              )}
                            </p>
                            <p
                              className={cn(
                                "truncate text-xs",
                                isHeroVariant
                                  ? "text-muted-foreground"
                                  : "text-muted-foreground",
                              )}
                            >
                              {artisan.email}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default NavbarSearch;
