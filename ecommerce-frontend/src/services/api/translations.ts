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
