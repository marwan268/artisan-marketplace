import { apiRequest } from "@/services/api/client";

const TOKEN_STORAGE_KEY = "auth_token";

type UploadSignatureResponse = {
  status: string;
  data: {
    cloudName: string;
    apiKey: string;
    folder: string;
    publicId: string;
    timestamp: number;
    signature: string;
  };
};

export type UploadedProfileImage = {
  secureUrl: string;
  publicId: string;
};

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

async function getProfileImageUploadSignature() {
  return apiRequest<UploadSignatureResponse>("/uploads/profile-image/signature", {
    method: "POST",
    headers: getAuthHeaders(),
  });
}

export async function uploadProfileImage(file: File): Promise<UploadedProfileImage> {
  const signaturePayload = await getProfileImageUploadSignature();
  const { cloudName, apiKey, folder, publicId, timestamp, signature } =
    signaturePayload.data;

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("signature", signature);
  formData.append("folder", folder);
  formData.append("public_id", publicId);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: formData,
  });

  const payload = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
    error?: { message?: string };
  };

  if (!response.ok || !payload.secure_url || !payload.public_id) {
    throw new Error(payload.error?.message ?? "Image upload failed");
  }

  return {
    secureUrl: payload.secure_url,
    publicId: payload.public_id,
  };
}
