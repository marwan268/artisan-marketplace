import type { Request, Response } from "express";

type TranslateBody = {
  text: string | string[];
  target: string;
  source?: string;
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

    if (!target || typeof target !== "string") {
      return res.status(400).json({
        status: "failed",
        message: "Target language is required",
      });
    }

    if (input.length === 0 || input.some((item) => !item?.trim())) {
      return res.status(400).json({
        status: "failed",
        message: "Text is required",
      });
    }

    const response = await fetch(
      `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: input,
          target,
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

    const translations =
      result.data?.translations?.map((item) => item.translatedText) ?? [];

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
