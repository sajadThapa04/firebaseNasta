import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import { FaStar, FaTrash, FaImages } from "react-icons/fa";

const ImagesSection = ({ darkMode, register, setValue, watch }) => {
  const [images, setImages] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const fileInputRef = useRef(null);

  // Maximum limits
  const MAX_IMAGES = 15;
  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes

  // Accepted file types
  const ACCEPTED_TYPES = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif",
  ];

  // Validate file
  const validateFile = (file) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error(
        `Invalid file type: ${file.type}. Please upload JPEG, PNG, WebP, or GIF images.`
      );
      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error(
        `File too large: ${(file.size / 1024 / 1024).toFixed(
          2
        )}MB. Maximum size is 10MB.`
      );
      return false;
    }

    if (images.length >= MAX_IMAGES) {
      toast.error(`Maximum ${MAX_IMAGES} images allowed.`);
      return false;
    }

    return true;
  };

  // Handle file selection
  const handleFiles = (files) => {
    const validFiles = Array.from(files).filter(validateFile);

    if (validFiles.length === 0) return;

    if (images.length + validFiles.length > MAX_IMAGES) {
      toast.error(
        `You can only upload ${MAX_IMAGES - images.length} more images.`
      );
      return;
    }

    validFiles.forEach((file, index) => {
      const reader = new FileReader();

      reader.onloadstart = () => {
        setUploadProgress((prev) => ({
          ...prev,
          [file.name]: 0,
        }));
      };

      reader.onprogress = (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100);
          setUploadProgress((prev) => ({
            ...prev,
            [file.name]: progress,
          }));
        }
      };

      reader.onload = (e) => {
        const newImage = {
          id: Date.now() + index,
          url: e.target.result,
          file: file,
          name: file.name,
          size: file.size,
        };

        setImages((prev) => [...prev, newImage]);

        // Clear progress after a delay
        setTimeout(() => {
          setUploadProgress((prev) => {
            const newProgress = { ...prev };
            delete newProgress[file.name];
            return newProgress;
          });
        }, 1000);
      };

      reader.onerror = () => {
        toast.error(`Failed to load image: ${file.name}`);
        setUploadProgress((prev) => {
          const newProgress = { ...prev };
          delete newProgress[file.name];
          return newProgress;
        });
      };

      reader.readAsDataURL(file);
    });
  };

  // Handle drag and drop events
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFiles(files);
    }
  };

  // Handle file input change
  const handleFileInput = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      handleFiles(files);
    }
    e.target.value = ""; // Reset input
  };

  // Remove image
  const removeImage = (id) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
    toast.info("Image removed");
  };

  // Set as cover image
  const setAsCover = (id) => {
    setImages((prev) =>
      prev.map((img) => ({
        ...img,
        isCover: img.id === id,
      }))
    );
    toast.success("Cover image updated");
  };

  // Update form value when images change
  React.useEffect(() => {
    setValue("images", images);
  }, [images, setValue]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2
          className={`text-xl font-semibold mb-2 ${
            darkMode ? "text-white" : "text-gray-900"
          }`}>
          Restaurant Images
        </h2>
        <p
          className={`text-sm ${darkMode ? "text-gray-300" : "text-gray-600"}`}>
          Upload up to {MAX_IMAGES} high-quality images of your restaurant (max
          10MB each)
        </p>
      </div>

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
          isDragging
            ? "border-orange-500 bg-orange-50 dark:bg-orange-900/20"
            : darkMode
            ? "border-gray-600 bg-gray-700/50"
            : "border-gray-300 bg-gray-50"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}>
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="space-y-4">
          <div
            className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${
              darkMode ? "bg-gray-600" : "bg-gray-200"
            }`}>
            <FaImages
              className={`w-8 h-8 ${
                darkMode ? "text-gray-400" : "text-gray-500"
              }`}
            />
          </div>

          <div>
            <p
              className={`font-medium mb-1 ${
                darkMode ? "text-white" : "text-gray-900"
              }`}>
              Drag and drop your images here
            </p>
            <p
              className={`text-sm ${
                darkMode ? "text-gray-400" : "text-gray-500"
              }`}>
              or{" "}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-orange-500 hover:text-orange-600 font-medium underline">
                browse files
              </button>
            </p>
            <p
              className={`text-xs mt-2 ${
                darkMode ? "text-gray-500" : "text-gray-400"
              }`}>
              JPEG, PNG, WebP, GIF • Max 10MB per image
            </p>
          </div>
        </motion.div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileInput}
          accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
          multiple
          className="hidden"
        />
      </div>

      {/* Image Grid */}
      <AnimatePresence>
        {images.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-6">
            <div className="flex justify-between items-center">
              <h3
                className={`font-medium ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}>
                Uploaded Images ({images.length}/{MAX_IMAGES})
              </h3>
              {images.some((img) => img.isCover) && (
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    darkMode
                      ? "bg-green-900/50 text-green-300"
                      : "bg-green-100 text-green-800"
                  }`}>
                  Cover image selected
                </span>
              )}
            </div>

            {/* Larger Image Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {images.map((image, index) => (
                <motion.div
                  key={image.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className={`relative group rounded-xl overflow-hidden border-2 shadow-lg ${
                    image.isCover
                      ? "border-orange-500 ring-2 ring-orange-500/20"
                      : darkMode
                      ? "border-gray-600"
                      : "border-gray-300"
                  }`}>
                  {/* Main Image - Much Larger */}
                  <div className="relative aspect-video bg-gray-100 dark:bg-gray-800">
                    <img
                      src={image.url}
                      alt={`Restaurant image ${index + 1}`}
                      className="w-full h-full object-cover"
                    />

                    {/* Progress Overlay */}
                    {uploadProgress[image.name] !== undefined && (
                      <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center">
                        <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                        <div className="text-white text-sm font-medium">
                          {uploadProgress[image.name]}%
                        </div>
                        <div className="text-white text-xs mt-1">
                          Uploading...
                        </div>
                      </div>
                    )}

                    {/* Cover Badge */}
                    {image.isCover && (
                      <div className="absolute top-3 left-3">
                        <span className="bg-orange-500 text-white text-sm px-3 py-1.5 rounded-full font-medium shadow-lg flex items-center gap-1">
                          <FaStar className="w-3 h-3" />
                          Cover Image
                        </span>
                      </div>
                    )}

                    {/* Action Overlay */}
                    <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center space-x-3">
                      <button
                        type="button"
                        onClick={() => setAsCover(image.id)}
                        className={`p-3 rounded-full transition-all duration-200 ${
                          image.isCover
                            ? "bg-orange-500 text-white"
                            : "bg-white/90 text-gray-800 hover:bg-white hover:scale-110"
                        }`}
                        title="Set as cover image">
                        <FaStar className="w-5 h-5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => removeImage(image.id)}
                        className="p-3 bg-red-500 text-white rounded-full hover:bg-red-600 hover:scale-110 transition-all duration-200"
                        title="Remove image">
                        <FaTrash className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* File Info - Larger and More Prominent */}
                  <div
                    className={`p-4 ${darkMode ? "bg-gray-800" : "bg-white"}`}>
                    <div className="flex justify-between items-start mb-2">
                      <p
                        className={`font-medium text-sm truncate flex-1 mr-2 ${
                          darkMode ? "text-white" : "text-gray-900"
                        }`}>
                        {image.name}
                      </p>
                      <span
                        className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${
                          darkMode
                            ? "bg-gray-700 text-gray-300"
                            : "bg-gray-200 text-gray-700"
                        }`}>
                        {(image.size / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span
                        className={`text-xs ${
                          darkMode ? "text-gray-400" : "text-gray-500"
                        }`}>
                        Image {index + 1}
                      </span>
                      {image.isCover && (
                        <span
                          className={`text-xs px-2 py-1 rounded-full flex items-center gap-1 ${
                            darkMode
                              ? "bg-orange-900/50 text-orange-300"
                              : "bg-orange-100 text-orange-800"
                          }`}>
                          <FaStar className="w-3 h-3" />
                          Cover
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Tips */}
            <div
              className={`text-sm p-4 rounded-lg ${
                darkMode
                  ? "bg-blue-900/20 text-blue-300 border border-blue-800/50"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
              }`}>
              <strong>💡 Tip:</strong> Set a cover image that best represents
              your restaurant. This will be the main image displayed to
              customers. You can click the star button on any image to set it as
              cover.
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {images.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`text-center py-12 rounded-xl ${
            darkMode ? "bg-gray-800/50" : "bg-gray-100"
          }`}>
          <FaImages
            className={`w-16 h-16 mx-auto mb-4 ${
              darkMode ? "text-gray-600" : "text-gray-400"
            }`}
          />
          <p
            className={`text-lg font-medium mb-2 ${
              darkMode ? "text-gray-300" : "text-gray-600"
            }`}>
            No images uploaded yet
          </p>
          <p
            className={`text-sm ${
              darkMode ? "text-gray-500" : "text-gray-400"
            }`}>
            Upload some images to showcase your restaurant
          </p>
        </motion.div>
      )}

      {/* Hidden input for form registration */}
      <input type="hidden" {...register("images")} />
    </div>
  );
};

export default ImagesSection;
