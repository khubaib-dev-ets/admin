import { useMemo } from "react";

const DEFAULT_AVATAR = "/images/default-avatar.png";

export default function useBase64Image(base64, mimeType = "image/jpeg") {
    return useMemo(() => {
        if (!base64 || typeof base64 !== "string") {
            return DEFAULT_AVATAR;
        }

        // Already a valid URL or data URI
        if (base64.startsWith("data:image") || base64.startsWith("http")) {
            return base64;
        }

        try {
            return `data:${mimeType};base64,${base64}`;
        } catch (error) {
            console.error("Invalid base64 image", error);
            return DEFAULT_AVATAR;
        }
    }, [base64, mimeType]);
}
