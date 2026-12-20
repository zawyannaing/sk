import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Download, X, ZoomIn, ZoomOut } from 'lucide-react';

export interface FullscreenImageItem {
  url: string;
  title?: string;
  subtitle?: string;
  downloadName?: string;
  cssFilter?: string;
  onDownload?: () => void;
}

interface FullscreenImageModalProps {
  items: FullscreenImageItem[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
}

export const FullscreenImageModal: React.FC<FullscreenImageModalProps> = ({
  items,
  initialIndex = 0,
  isOpen,
  onClose
}) => {
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIndex(Math.min(Math.max(0, initialIndex), Math.max(0, items.length - 1)));
      setZoomed(false);
    }
  }, [isOpen, initialIndex, items.length]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && items.length > 1) {
        setZoomed(false);
        setIndex(i => (i + 1) % items.length);
      }
      if (e.key === 'ArrowLeft' && items.length > 1) {
        setZoomed(false);
        setIndex(i => (i - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, items.length, onClose]);

  if (!isOpen || items.length === 0 || typeof document === 'undefined') return null;

  const current = items[index] || items[0];

  const handleDownload = () => {
    if (current.onDownload) {
      current.onDownload();
      return;
    }
    const a = document.createElement('a');
    a.href = current.url;
    a.download = current.downloadName || `studio-photo-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-black/92 backdrop-blur-sm flex flex-col select-none"
      onClick={onClose}
    >
      {/* Top Toolbar */}
      <div
        className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-black/60 border-b border-white/10 shrink-0"
        onClick={e => e.stopPropagation()}
      >
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-white truncate">
            {current.title || 'Full-Screen Photo Preview'}
            {items.length > 1 && (
              <span className="ml-2 text-[12px] font-mono text-white/60">
                ({index + 1} / {items.length})
              </span>
            )}
          </div>
          {current.subtitle && (
            <div className="text-[11px] text-white/65 truncate">{current.subtitle}</div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setZoomed(z => !z)}
            title={zoomed ? 'Fit to screen' : 'Zoom in 2x'}
            className="h-9 px-3 rounded-[6px] bg-white/10 hover:bg-white/20 text-white text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
            <span className="hidden sm:inline">{zoomed ? 'Fit' : 'Zoom 2x'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            style={{ backgroundColor: '#1868db', color: '#ffffff' }}
            className="h-9 px-3.5 rounded-[6px] bg-[#1868db] hover:bg-[#0052cc] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close fullscreen preview"
            className="w-9 h-9 rounded-[6px] bg-white/10 hover:bg-white/25 text-white inline-flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Center Stage */}
      <div
        className={`relative flex-1 flex items-center justify-center p-4 sm:p-8 ${
          zoomed ? 'overflow-auto' : 'overflow-hidden'
        }`}
        onClick={onClose}
      >
        {items.length > 1 && !zoomed && (
          <>
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                setIndex(i => (i - 1 + items.length) % items.length);
              }}
              aria-label="Previous photo"
              className="absolute left-3 sm:left-6 z-10 w-11 h-11 rounded-full bg-black/65 hover:bg-black/90 border border-white/20 text-white inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                setIndex(i => (i + 1) % items.length);
              }}
              aria-label="Next photo"
              className="absolute right-3 sm:right-6 z-10 w-11 h-11 rounded-full bg-black/65 hover:bg-black/90 border border-white/20 text-white inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}

        <img
          src={current.url}
          alt={current.title || 'Full-screen preview'}
          style={{
            filter: current.cssFilter && current.cssFilter !== 'none' ? current.cssFilter : undefined
          }}
          onClick={e => {
            e.stopPropagation();
            setZoomed(z => !z);
          }}
          className={
            zoomed
              ? 'max-w-none w-auto max-h-none scale-100 rounded-md shadow-2xl cursor-zoom-out'
              : 'max-h-[84vh] max-w-[92vw] w-auto h-auto object-contain rounded-lg shadow-2xl cursor-zoom-in transition-transform'
          }
        />
      </div>

      {/* Bottom Thumbnail Strip (when multiple photos exist) */}
      {items.length > 1 && (
        <div
          className="px-4 py-2.5 bg-black/65 border-t border-white/10 flex items-center justify-center gap-2 overflow-x-auto shrink-0"
          onClick={e => e.stopPropagation()}
        >
          {items.map((it, idx) => (
            <button
              key={`${it.url.slice(0, 24)}-${idx}`}
              type="button"
              onClick={() => {
                setZoomed(false);
                setIndex(idx);
              }}
              className={`w-14 h-14 rounded-[6px] overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                idx === index ? 'border-[#1868db] scale-105' : 'border-white/20 opacity-60 hover:opacity-100'
              }`}
            >
              <img src={it.url} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body
  );
};
