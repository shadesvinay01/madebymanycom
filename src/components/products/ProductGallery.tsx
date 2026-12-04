import React, { useState } from 'react';
import { ZoomIn } from 'lucide-react';
import { SafeImage } from '../ui/SafeImage';
import { Modal } from '../ui/Modal';

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export const ProductGallery: React.FC<ProductGalleryProps> = ({ images, productName }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const safeImages = images.length > 0 ? images : [''];
  const current = safeImages[activeIndex] || safeImages[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#FAF1E6] border border-[#54264F]/10 group">
        <SafeImage
          src={current}
          alt={`${productName} — view ${activeIndex + 1}`}
          loading="eager"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Enlarge product image"
          className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FFF9F3]/95 text-[#54264F] text-xs font-medium shadow-md hover:bg-[#EEE5F5] cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" />
          <span>Zoom</span>
        </button>
      </div>

      {safeImages.length > 1 && (
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {safeImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Select image ${idx + 1}`}
              className={`w-20 h-24 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                activeIndex === idx
                  ? 'border-[#54264F] shadow-sm'
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <SafeImage
                src={img}
                alt={`${productName} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <Modal isOpen={zoomOpen} onClose={() => setZoomOpen(false)} maxWidthClass="max-w-4xl">
        <div className="aspect-[4/3] sm:aspect-[16/11] w-full rounded-xl overflow-hidden bg-[#FAF1E6]">
          <SafeImage
            src={current}
            alt={`${productName} enlarged`}
            className="w-full h-full object-contain"
          />
        </div>
      </Modal>
    </div>
  );
};
