export interface CompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; 
  mimeType?: "image/webp" | "image/jpeg";
}

export async function compressImageFile(
  file: File,
  options: CompressOptions = {}
): Promise<File> {
  const {
    maxWidth = 1280,
    maxHeight = 1280,
    quality = 0.78,
    mimeType = "image/webp",
  } = options;

  if (!file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file.");
  }

  const bitmap = await createImageBitmap(file);
  try {
    let { width, height } = bitmap;

    if (width > maxWidth || height > maxHeight) {
      const ratio = Math.min(maxWidth / width, maxHeight / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not initialize image canvas.");
    }

    ctx.drawImage(bitmap, 0, 0, width, height);

    let currentQuality = quality;
    let blob: Blob | null = await new Promise((resolve) =>
      canvas.toBlob(resolve, mimeType, currentQuality)
    );

    // If still over ~500KB and quality can step down, try one lighter pass
    const maxBytes = 500 * 1024;
    if (blob && blob.size > maxBytes && currentQuality > 0.55) {
      currentQuality = 0.58;
      const lighterBlob: Blob | null = await new Promise((resolve) =>
        canvas.toBlob(resolve, mimeType, currentQuality)
      );
      if (lighterBlob && lighterBlob.size < blob.size) {
        blob = lighterBlob;
      }
    }

    if (!blob) {
      throw new Error("Image compression failed.");
    }

    // Keep original if compression somehow produced a larger file
    if (blob.size >= file.size) {
      return file;
    }

    const ext = mimeType === "image/webp" ? "webp" : "jpg";
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    return new File([blob], `${baseName}.${ext}`, {
      type: mimeType,
      lastModified: Date.now(),
    });
  } finally {
    bitmap.close();
  }
}