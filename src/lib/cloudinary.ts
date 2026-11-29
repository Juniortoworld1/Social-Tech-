export const CLOUDINARY_CLOUD_NAME =
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "";
export const CLOUDINARY_UPLOAD_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export interface UploadResult {
  secure_url: string;
  public_id: string;
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(CLOUDINARY_CLOUD_NAME && CLOUDINARY_UPLOAD_PRESET);
}

/**
 * Validates file type (jpg/png/webp) and file size (<= 5 MB).
 */
export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Please choose a JPG, PNG, or WebP image.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "Image size must be 5 MB or smaller.";
  }
  return null;
}

/**
 * Resizes an image in the browser to at most maxDimension (default 1600px)
 * and compresses as JPEG/WebP to reduce upload bandwidth.
 */
export async function compressImage(
  file: File,
  maxDimension = 1600
): Promise<Blob> {
  if (typeof window === "undefined") return file;

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Failed to read image"));
      el.src = bitmapUrl;
    });

    const { width, height } = img;
    const scale =
      width > maxDimension || height > maxDimension
        ? maxDimension / Math.max(width, height)
        : 1;

    const targetW = Math.round(width * scale);
    const targetH = Math.round(height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, outputType, 0.85)
    );

    return blob ?? file;
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

/**
 * Uploads directly to Cloudinary using an unsigned upload preset,
 * or falls back to a local object URL in mock mode.
 */
export async function uploadComplaintImage(
  file: File,
  onProgress?: (percent: number) => void
): Promise<UploadResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  onProgress?.(10);
  const compressed = await compressImage(file, 1600);
  onProgress?.(25);

  if (!isCloudinaryConfigured()) {
    // Mock mode fallback: smooth progress and local object URL
    await new Promise<void>((resolve) => {
      let pct = 30;
      const timer = setInterval(() => {
        pct = Math.min(100, pct + 20);
        onProgress?.(pct);
        if (pct >= 100) {
          clearInterval(timer);
          resolve();
        }
      }, 90);
    });

    const objectUrl = URL.createObjectURL(compressed);
    return {
      secure_url: objectUrl,
      public_id: `grievances/mock-${Date.now()}`,
    };
  }

  const formData = new FormData();
  formData.append("file", compressed, file.name);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
  formData.append("folder", "grievances/");

  return new Promise<UploadResult>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`
    );

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const pct = Math.min(
          98,
          25 + Math.round((event.loaded / event.total) * 73)
        );
        onProgress?.(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText) as {
            secure_url: string;
            public_id: string;
          };
          onProgress?.(100);
          resolve({
            secure_url: data.secure_url,
            public_id: data.public_id,
          });
        } catch {
          reject(new Error("Invalid response from Cloudinary."));
        }
      } else {
        reject(new Error("Photo upload failed. Please try again."));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error while uploading photo."));
    };

    xhr.send(formData);
  });
}

/**
 * Adds Cloudinary delivery transformations (q_auto, f_auto, w_<width>)
 * for Cloudinary URLs, while passing through mock/local URLs unchanged.
 */
export function getOptimizedImageUrl(url: string, width: number): string {
  if (!url) return "/mock-issues/road.svg";
  if (url.includes("res.cloudinary.com") && url.includes("/upload/")) {
    return url.replace("/upload/", `/upload/w_${width},q_auto,f_auto,c_limit/`);
  }
  return url;
}
