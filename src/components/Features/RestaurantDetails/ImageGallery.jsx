import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiArrowLeft, FiX, FiZoomIn } from "react-icons/fi";

function ImageGallery({ restaurant, darkMode }) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  if (!restaurant.images || restaurant.images.length === 0) {
    return null;
  }

  const openPreview = (index = 0) => {
    setActiveImageIndex(index);
    setIsPreviewOpen(true);
  };

  const closePreview = () => {
    setIsPreviewOpen(false);
  };

  const goToNextImage = () => {
    setActiveImageIndex((prev) =>
      prev === restaurant.images.length - 1 ? 0 : prev + 1
    );
  };

  const goToPrevImage = () => {
    setActiveImageIndex((prev) =>
      prev === 0 ? restaurant.images.length - 1 : prev - 1
    );
  };

  // Handle keyboard navigation in preview
  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isPreviewOpen) return;

      if (e.key === "Escape") closePreview();
      if (e.key === "ArrowRight") goToNextImage();
      if (e.key === "ArrowLeft") goToPrevImage();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isPreviewOpen]);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8">
        {/* Main Image Container */}
        <div className="relative rounded-2xl overflow-hidden shadow-xl bg-gray-100 dark:bg-gray-800">
          <div
            className="relative aspect-video md:aspect-[21/9] lg:aspect-[16/6] cursor-zoom-in"
            onClick={() => openPreview(activeImageIndex)}>
            <img
              src={restaurant.images[activeImageIndex]?.url}
              alt={restaurant.name}
              className="w-full h-full object-cover"
            />

            {/* Zoom Indicator */}
            <div
              className={`absolute top-4 right-4 p-2 rounded-full backdrop-blur-sm ${
                darkMode
                  ? "bg-gray-800/80 text-white"
                  : "bg-white/80 text-gray-800"
              }`}>
              <FiZoomIn className="w-4 h-4" />
            </div>

            {/* Image Navigation */}
            {restaurant.images.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    goToPrevImage();
                  }}
                  className={`absolute left-4 top-1/2 transform -translate-y-1/2 p-3 rounded-full backdrop-blur-sm transition-all hover:scale-110 ${
                    darkMode
                      ? "bg-gray-800/80 text-white hover:bg-gray-700/80"
                      : "bg-white/80 text-gray-800 hover:bg-white"
                  }`}>
                  <FiArrowLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    goToNextImage();
                  }}
                  className={`absolute right-4 top-1/2 transform -translate-y-1/2 p-3 rounded-full backdrop-blur-sm transition-all hover:scale-110 ${
                    darkMode
                      ? "bg-gray-800/80 text-white hover:bg-gray-700/80"
                      : "bg-white/80 text-gray-800 hover:bg-white"
                  }`}>
                  <FiArrowLeft className="w-5 h-5 transform rotate-180" />
                </button>

                {/* Image Counter */}
                <div
                  className={`absolute top-4 left-4 px-3 py-1 rounded-full text-sm font-medium backdrop-blur-sm ${
                    darkMode
                      ? "bg-gray-800/80 text-white"
                      : "bg-white/80 text-gray-800"
                  }`}>
                  {activeImageIndex + 1} / {restaurant.images.length}
                </div>

                {/* Image Indicators */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                  {restaurant.images.map((_, index) => (
                    <button
                      key={index}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveImageIndex(index);
                      }}
                      className={`w-3 h-3 rounded-full transition-all ${
                        index === activeImageIndex
                          ? "bg-orange-500 scale-110"
                          : darkMode
                          ? "bg-gray-400/50 hover:bg-gray-300/70"
                          : "bg-gray-600/50 hover:bg-gray-700/70"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Thumbnail Gallery */}
        {restaurant.images.length > 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-4">
            <div className="flex space-x-2 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
              {restaurant.images.map((image, index) => (
                <button
                  key={image.id || index}
                  onClick={() => setActiveImageIndex(index)}
                  className={`flex-shrink-0 transition-all duration-200 ${
                    index === activeImageIndex
                      ? "ring-2 ring-orange-500 scale-105"
                      : darkMode
                      ? "ring-1 ring-gray-600 hover:ring-gray-400"
                      : "ring-1 ring-gray-300 hover:ring-gray-400"
                  } rounded-lg overflow-hidden`}>
                  <div className="w-20 h-20 md:w-24 md:h-24 lg:w-28 lg:h-28">
                    <img
                      src={image.url}
                      alt={`${restaurant.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Image Preview Modal */}
      <AnimatePresence>
        {isPreviewOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
            onClick={closePreview}>
            {/* Close Button */}
            <button
              onClick={closePreview}
              className="absolute top-4 right-4 md:top-8 md:right-8 p-3 text-white hover:bg-white/20 rounded-full transition-all z-10">
              <FiX className="w-6 h-6 md:w-8 md:h-8" />
            </button>

            {/* Image Container */}
            <div className="relative max-w-7xl max-h-full w-full h-full flex items-center justify-center">
              <motion.img
                key={activeImageIndex} // This ensures smooth transition between images
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                src={restaurant.images[activeImageIndex]?.url}
                alt={restaurant.name}
                className="max-w-full max-h-full object-contain"
                onClick={(e) => e.stopPropagation()}
              />

              {/* Navigation Arrows */}
              {restaurant.images.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      goToPrevImage();
                    }}
                    className="absolute left-4 md:left-8 top-1/2 transform -translate-y-1/2 p-4 text-white hover:bg-white/20 rounded-full transition-all">
                    <FiArrowLeft className="w-6 h-6 md:w-8 md:h-8" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      goToNextImage();
                    }}
                    className="absolute right-4 md:right-8 top-1/2 transform -translate-y-1/2 p-4 text-white hover:bg-white/20 rounded-full transition-all">
                    <FiArrowLeft className="w-6 h-6 md:w-8 md:h-8 transform rotate-180" />
                  </button>
                </>
              )}

              {/* Image Counter in Preview */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-4 py-2 rounded-full text-sm md:text-base">
                {activeImageIndex + 1} of {restaurant.images.length}
              </div>

              {/* Image Info */}
              <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-2 rounded-lg text-sm hidden md:block">
                Click anywhere to close
              </div>
            </div>

            {/* Thumbnail Strip in Preview */}
            {restaurant.images.length > 1 && (
              <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2">
                <div className="flex space-x-2 max-w-80 overflow-x-auto pb-2">
                  {restaurant.images.map((image, index) => (
                    <button
                      key={image.id || index}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveImageIndex(index);
                      }}
                      className={`flex-shrink-0 w-12 h-12 rounded border-2 transition-all ${
                        index === activeImageIndex
                          ? "border-orange-500"
                          : "border-white/50 hover:border-white"
                      } overflow-hidden`}>
                      <img
                        src={image.url}
                        alt={`${restaurant.name} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default ImageGallery;
