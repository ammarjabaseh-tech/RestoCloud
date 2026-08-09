/**
 * Smart Client-Side Image Compressor & Resizer Utility for RestoCloud
 * Automatically resizes and compresses high-resolution images (e.g. 5MB - 25MB)
 * down to lightweight (~150KB - 400KB) WebP/JPEG base64 strings.
 */

export interface CompressImageOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  maxFileSizeBytes?: number; // Maximum allowed raw file size (e.g. 25MB)
}

export function compressAndProcessImage(
  file: File,
  options: CompressImageOptions = {}
): Promise<string> {
  const {
    maxWidth = 1200,
    maxHeight = 1200,
    quality = 0.8,
    maxFileSizeBytes = 25 * 1024 * 1024 // 25 MB limit
  } = options;

  return new Promise((resolve, reject) => {
    // 1. File Size Validation (Allow up to 25MB)
    if (file.size > maxFileSizeBytes) {
      reject(new Error("حجم الملف كبير جداً. يرجى اختيار صورة أقل من 25 ميجابايت."));
      return;
    }

    // 2. Read file as Data URL
    const reader = new FileReader();
    reader.onerror = (err) => reject(err);
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = (err) => reject(err);
      img.onload = () => {
        // 3. Calculate target dimensions preserving aspect ratio
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        // 4. Render to Canvas & Compress
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("فشل فتح سياق الرسومات للضغط."));
          return;
        }

        // Smooth image rendering
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, width, height);

        // Try WebP first for optimal compression, fallback to JPEG
        let dataUrl = canvas.toDataURL("image/webp", quality);
        if (!dataUrl || dataUrl.length < 100 || !dataUrl.startsWith("data:image/webp")) {
          dataUrl = canvas.toDataURL("image/jpeg", quality);
        }

        resolve(dataUrl);
      };

      if (e.target?.result) {
        img.src = e.target.result as string;
      } else {
        reject(new Error("تعذر قراءة ملف الصورة."));
      }
    };

    reader.readAsDataURL(file);
  });
}
