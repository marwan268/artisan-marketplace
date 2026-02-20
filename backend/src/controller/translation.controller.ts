import type { Request, Response } from "express";
import {
  buildTranslationCacheKey,
  getTranslationCache,
} from "../services/translation-cache.service.js";

type TranslateBody = {
  text: string | string[];
  target: string;
  source?: string;
};

const chunkArray = <T>(items: T[], chunkSize: number): T[][] => {
  if (chunkSize <= 0) return [items];
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += chunkSize) {
    chunks.push(items.slice(index, index + chunkSize));
  }
  return chunks;
};

export const translateText = async (
  req: Request<{}, {}, TranslateBody>,
  res: Response,
) => {
  try {
    const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        status: "error",
        message: "Google Translate API key is not configured",
      });
    }

    const { text, target, source } = req.body;
    const input = Array.isArray(text) ? text : [text];
    const normalizedInput = input.map((item) => item?.trim() ?? "");

    if (!target || typeof target !== "string") {
      return res.status(400).json({
        status: "failed",
        message: "Target language is required",
      });
    }

    if (normalizedInput.length === 0 || normalizedInput.some((item) => !item)) {
      return res.status(400).json({
        status: "failed",
        message: "Text is required",
      });
    }

    const effectiveSource = (source || "auto").trim().toLowerCase();
    const effectiveTarget = target.trim().toLowerCase();
    const cacheTtlMs = Number(process.env.TRANSLATION_CACHE_TTL_MS || 86_400_000);
    const maxBatchSize = Math.max(
      1,
      Number(process.env.TRANSLATION_MAX_BATCH_SIZE || 50),
    );
    const cache = await getTranslationCache();

    const uniqueTexts = Array.from(new Set(normalizedInput));
    const translatedByText = new Map<string, string>();
    const misses: string[] = [];

    await Promise.all(
      uniqueTexts.map(async (item) => {
        const key = buildTranslationCacheKey(
          effectiveSource,
          effectiveTarget,
          item,
        );
        const cached = await cache.get(key);
        if (cached !== null) {
          translatedByText.set(item, cached);
          return;
        }
        misses.push(item);
      }),
    );

    if (misses.length > 0) {
      const missChunks = chunkArray(misses, maxBatchSize);

      for (const missChunk of missChunks) {
        const response = await fetch(
          `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              q: missChunk,
              target: effectiveTarget,
              ...(source ? { source } : {}),
              format: "text",
            }),
          },
        );

        if (!response.ok) {
          const errorBody = await response.text();
          return res.status(502).json({
            status: "error",
            message: "Failed to translate text",
            details: errorBody,
          });
        }

        const result = (await response.json()) as {
          data?: {
            translations?: Array<{ translatedText: string; detectedSourceLanguage?: string }>;
          };
        };

        const chunkTranslations =
          result.data?.translations?.map((item) => item.translatedText) ?? [];

        if (chunkTranslations.length !== missChunk.length) {
          return res.status(502).json({
            status: "error",
            message: "Incomplete translation response",
          });
        }

        await Promise.all(
          missChunk.map(async (original, index) => {
            const translated = chunkTranslations[index] ?? original;
            translatedByText.set(original, translated);
            const key = buildTranslationCacheKey(
              effectiveSource,
              effectiveTarget,
              original,
            );
            await cache.set(key, translated, cacheTtlMs);
          }),
        );
      }
    }

    const translations = normalizedInput.map(
      (item) => translatedByText.get(item) ?? item,
    );

    return res.status(200).json({
      status: "success",
      data: {
        translatedText: translations[0] ?? "",
        translations,
      },
    });
  } catch (error) {
    console.error("Translate text error:", error);
    return res.status(500).json({
      status: "error",
      message: "Unexpected translation error",
    });
  }
};
