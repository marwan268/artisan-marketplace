import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { translateTextsSafe } from "@/services/api/translations";

const normalizeTexts = (texts: string[]): string[] =>
  Array.from(new Set(texts.map((text) => text.trim()).filter(Boolean)));

export const useBatchTranslation = (
  texts: string[],
  language: string,
  source = "en",
) => {
  const uniqueTexts = useMemo(() => normalizeTexts(texts), [texts]);
  const shouldTranslate =
    language !== source && uniqueTexts.length > 0 && language !== "";

  const query = useQuery({
    queryKey: ["translations", source, language, uniqueTexts],
    queryFn: async () => {
      const result = await translateTextsSafe({
        text: uniqueTexts,
        target: language,
        source,
      });
      return result.data.translations ?? [];
    },
    enabled: shouldTranslate,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 6,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const translatedMap = useMemo(() => {
    const map = new Map<string, string>();
    if (!query.data) return map;
    uniqueTexts.forEach((text, index) => {
      map.set(text, query.data[index] ?? text);
    });
    return map;
  }, [query.data, uniqueTexts]);

  const t = (text: string): string => {
    const normalized = text.trim();
    if (!normalized) return text;
    if (!shouldTranslate) return text;
    return translatedMap.get(normalized) ?? text;
  };

  return {
    ...query,
    t,
  };
};
