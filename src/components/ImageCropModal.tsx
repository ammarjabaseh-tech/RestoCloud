import React, { useState, useRef, useEffect, useCallback } from "react";
import { X, ZoomIn, ZoomOut, RotateCw, Check, RefreshCw, Scissors } from "lucide-react";

interface ImageCropModalProps {
  isOpen: boolean;
  imageSrc: string | null;
  aspectRatio?: number; // width / height ratio (default 1 = square)
  cropShape?: "rect" | "round";
  title?: string;
  lang?: "ar" | "en" | "tr";
  onCropComplete: (croppedBase64: string) => void;
  onClose: () => void;
}

const translations = {
  ar: {
    title: "قص وتعديل الصورة",
    subtitle: "قم بتحريك وتكبير الصورة لتناسب الحجم الموصى به للتطبيق",
    zoom: "التكبير / التصغير",
    rotate: "تدوير الصورة",
    reset: "إعادة تعيين",
    cancel: "إلغاء",
    confirm: "قص وتأكيد الصورة ✂️",
    processing: "جاري المعالجة والقص..."
  },
  en: {
    title: "Crop & Adjust Image",
    subtitle: "Drag and zoom the image to fit the recommended area",
    zoom: "Zoom Scale",
    rotate: "Rotate Image",
    reset: "Reset",
    cancel: "Cancel",
    confirm: "Crop & Confirm ✂️",
    processing: "Processing..."
  },
  tr: {
    title: "Resmi Kırp ve Düzenle",
    subtitle: "Resmi önerilen boyuta sığdırmak için sürükleyin ve yakınlaştırın",
    zoom: "Yakınlaştırma",
    rotate: "Döndür",
    reset: "Sıfırla",
    cancel: "İptal",
    confirm: "Kırp ve Onayla ✂️",
    processing: "İşleniyor..."
  }
};

export const ImageCropModal: React.FC<ImageCropModalProps> = ({
  isOpen,
  imageSrc,
  aspectRatio = 1,
  cropShape = "rect",
  title,
  lang = "ar",
  onCropComplete,
  onClose
}) => {
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isProcessing, setIsProcessing] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const t = translations[lang] || translations.ar;

  // Reset transforms when image changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setZoom(1);
      setRotation(0);
      setOffset({ x: 0, y: 0 });
      setIsProcessing(false);
    }
  }, [isOpen, imageSrc]);

  // Drag Handlers for Mouse & Touch
  const handleStart = (clientX: number, clientY: number) => {
    setIsDragging(true);
    setDragStart({ x: clientX - offset.x, y: clientY - offset.y });
  };

  const handleMove = useCallback(
    (clientX: number, clientY: number) => {
      if (!isDragging) return;
      setOffset({
        x: clientX - dragStart.x,
        y: clientY - dragStart.y
      });
    },
    [isDragging, dragStart]
  );

  const handleEnd = () => {
    setIsDragging(false);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    handleStart(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    handleMove(e.clientX, e.clientY);
  };

  const handleMouseUp = () => {
    handleEnd();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      handleStart(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      handleMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const handleTouchEnd = () => {
    handleEnd();
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
  };

  // Perform Image Crop onto HTML5 Canvas
  const handleCrop = () => {
    if (!imgRef.current || !containerRef.current) return;
    setIsProcessing(true);

    try {
      const img = imgRef.current;
      const cropContainer = containerRef.current;
      const cropRect = cropContainer.getBoundingClientRect();

      // Output Canvas Dimensions
      const outputWidth = Math.min(1200, Math.max(400, cropRect.width * 2.5));
      const outputHeight = outputWidth / aspectRatio;

      const canvas = document.createElement("canvas");
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const ctx = canvas.getContext("2d");

      if (!ctx) throw new Error("Could not create canvas context");

      // Draw background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, outputWidth, outputHeight);

      // Save context state
      ctx.save();

      // Move to canvas center
      ctx.translate(outputWidth / 2, outputHeight / 2);

      // Apply rotation
      ctx.rotate((rotation * Math.PI) / 180);

      // Calculate scale factor between DOM crop container and output canvas
      const scaleFactor = outputWidth / cropRect.width;

      // Apply zoom & scale factor
      const scale = zoom * scaleFactor;
      ctx.scale(scale, scale);

      // Calculate translation offset
      const translateX = offset.x * scaleFactor;
      const translateY = offset.y * scaleFactor;

      // Determine natural image proportions
      const imgNaturalWidth = img.naturalWidth || img.width;
      const imgNaturalHeight = img.naturalHeight || img.height;

      // Draw image centered with offsets
      ctx.drawImage(
        img,
        -imgNaturalWidth / 2 + translateX / scale,
        -imgNaturalHeight / 2 + translateY / scale,
        imgNaturalWidth,
        imgNaturalHeight
      );

      ctx.restore();

      // Export as Base64 JPEG with high quality
      const croppedBase64 = canvas.toDataURL("image/jpeg", 0.88);
      onCropComplete(croppedBase64);
    } catch (err) {
      console.error("Crop error:", err);
      alert("فشل في قص الصورة، يرجى المحاولة مرة أخرى.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen || !imageSrc) return null;

  // Calculate viewport frame style based on aspectRatio
  const containerWidth = 320;
  const containerHeight = Math.min(320, containerWidth / aspectRatio);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 flex flex-col"
        dir={lang === "ar" ? "rtl" : "ltr"}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-white">
                {title || t.title}
              </h3>
              <p className="text-[11px] text-slate-500">{t.subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Interactive Crop Viewport Canvas Area */}
        <div className="flex justify-center items-center py-4 bg-slate-950/90 rounded-2xl relative overflow-hidden select-none border border-slate-800 shadow-inner">
          <div
            ref={containerRef}
            style={{
              width: `${containerWidth}px`,
              height: `${containerHeight}px`,
              borderRadius: cropShape === "round" ? "50%" : "1rem"
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className={`relative overflow-hidden cursor-move border-2 border-emerald-500 shadow-[0_0_0_9999px_rgba(0,0,0,0.65)] z-10 flex items-center justify-center transition-shadow ${
              isDragging ? "border-amber-400 ring-2 ring-amber-400/40" : ""
            }`}
          >
            {/* Rule of Thirds Alignment Grid Overlay */}
            <div className="absolute inset-0 pointer-events-none z-20 grid grid-cols-3 grid-rows-3 opacity-30">
              <div className="border-r border-b border-white"></div>
              <div className="border-r border-b border-white"></div>
              <div className="border-b border-white"></div>
              <div className="border-r border-b border-white"></div>
              <div className="border-r border-b border-white"></div>
              <div className="border-b border-white"></div>
              <div className="border-r border-white"></div>
              <div className="border-r border-white"></div>
              <div></div>
            </div>

            {/* Target Image being transforms */}
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Crop target"
              style={{
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom}) rotate(${rotation}deg)`,
                transition: isDragging ? "none" : "transform 0.15s ease-out",
                maxWidth: "none",
                maxHeight: "none",
                userSelect: "none"
              }}
              draggable={false}
              className="pointer-events-none object-contain"
            />
          </div>
        </div>

        {/* Controls Toolbar */}
        <div className="space-y-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800">
          {/* Zoom Slider */}
          <div className="flex items-center gap-3">
            <ZoomOut className="w-4 h-4 text-slate-500 shrink-0" />
            <input
              type="range"
              min="0.5"
              max="3"
              step="0.05"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
            <ZoomIn className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300 w-10 text-center shrink-0">
              {Math.round(zoom * 100)}%
            </span>
          </div>

          {/* Buttons: Rotate & Reset */}
          <div className="flex items-center justify-between gap-3 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
            <button
              type="button"
              onClick={handleRotate}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 transition-all cursor-pointer shadow-3xs"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>{t.rotate} ({rotation}°)</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-750 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 transition-all cursor-pointer shadow-3xs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t.reset}</span>
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
          >
            {t.cancel}
          </button>

          <button
            type="button"
            onClick={handleCrop}
            disabled={isProcessing}
            className="px-7 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center gap-2 disabled:opacity-50"
          >
            {isProcessing ? (
              <span>{t.processing}</span>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>{t.confirm}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
