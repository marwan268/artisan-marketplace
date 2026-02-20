import { isAxiosError } from "axios";
import apiClient from "@/services/api/client";

interface TranslateRequest {
  text: string | string[];
  target: string;
  source?: string;
}

interface TranslateResponse {
  status: string;
  data: {
    translatedText: string;
    translations: string[];
  };
}

export const translateTexts = async (
  payload: TranslateRequest,
): Promise<TranslateResponse> => {
  const response = await apiClient.post("/translations/translate", payload);
  return response.data;
};

const TRANSLATION_BACKOFF_MS = 60_000;
let backoffUntil = 0;

const isInBackoffWindow = () => Date.now() < backoffUntil;

const toFallbackResponse = (text: string | string[]): TranslateResponse => {
  const input = Array.isArray(text) ? text : [text];
  return {
    status: "fallback",
    data: {
      translatedText: input[0] ?? "",
      translations: input,
    },
  };
};

export const translateTextsSafe = async (
  payload: TranslateRequest,
): Promise<TranslateResponse> => {
  if (isInBackoffWindow()) {
    return toFallbackResponse(payload.text);
  }

  try {
    const response = await translateTexts(payload);
    const input = Array.isArray(payload.text) ? payload.text : [payload.text];
    const output = response.data.translations ?? [];

    // If backend returns incomplete data, fall back quietly to original text.
    if (output.length !== input.length) {
      return toFallbackResponse(payload.text);
    }

    return response;
  } catch (error: unknown) {
    if (isAxiosError(error) && error.response?.status === 429) {
      backoffUntil = Date.now() + TRANSLATION_BACKOFF_MS;
    }
    return toFallbackResponse(payload.text);
  }
};
