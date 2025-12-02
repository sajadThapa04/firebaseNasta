import React, { useState, useRef, useEffect } from "react";
import { FiMoreVertical, FiCalendar } from "react-icons/fi";
import { Card, Button } from "../../Ui";
import { LazyLoadImage } from "react-lazy-load-image-component";
import "react-lazy-load-image-component/src/effects/blur.css";
import { formatFileSize, formatDate } from "../../../utils/format";

// Utility to remove file extension
const removeFileExtension = (filename) => {
  if (!filename) return "";
  const lastDotIndex = filename.lastIndexOf(".");
  if (lastDotIndex === -1) return filename;
  return filename.substring(0, lastDotIndex);
};

// Utility to get file extension
const getFileExtension = (filename) => {
  if (!filename) return "";
  const lastDotIndex = filename.lastIndexOf(".");
  if (lastDotIndex === -1) return "";
  return filename.substring(lastDotIndex);
};

function GalleryCard({
  darkMode = false,
  media,
  onDelete,
  onEdit,
  className = "",
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(removeFileExtension(media.name));
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef(null);

  const videoExtensions = [".mp4", ".mov", ".avi", ".mkv", ".webm"];
  const isVideo = media.contentType
    ? media.contentType.startsWith("video/")
    : videoExtensions.some((ext) =>
        media.name?.toLowerCase().endsWith(ext)
      );

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const sanitizeInput = (name) => {
    const sanitized = name.replace(/[<>:"/\\|?*]/g, "").trim();
    return sanitized.slice(0, 50);
  };

  const handleSave = async () => {
    const sanitizedName = sanitizeInput(editedName);
    if (!sanitizedName) {
      setEditedName(removeFileExtension(media.name));
      setIsEditing(false);
      return;
    }

    // Reattach the original extension before saving
    const fullName = sanitizedName + getFileExtension(media.name);

    if (fullName === media.name) {
      setEditedName(removeFileExtension(media.name));
      setIsEditing(false);
      return;
    }

    try {
      setIsSaving(true);
      await onEdit({ ...media, name: fullName });
      setEditedName(removeFileExtension(fullName));
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
      setIsEditing(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSave();
    if (e.key === "Escape") {
      setEditedName(removeFileExtension(media.name));
      setIsEditing(false);
    }
  };

  return (
    <Card
      className={`overflow-hidden transition-all duration-300 ${
        darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
      } ${className}`}
      hover={true}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Media Preview */}
      <div className="relative aspect-square overflow-hidden cursor-pointer">
        {isVideo ? (
          <video
            src={media.downloadURL}
            className="w-full h-full object-cover"
            muted
            preload="metadata"
            controls
          />
        ) : (
          <LazyLoadImage
            src={media.downloadURL}
            alt={media.name}
            effect="blur"
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            wrapperClassName="w-full h-full"
          />
        )}

        {/* Top-left media type badge */}
        <div
          className={`absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-medium ${
            isVideo
              ? darkMode
                ? "bg-purple-900/80 text-purple-200"
                : "bg-purple-100 text-purple-700"
              : darkMode
              ? "bg-blue-900/80 text-blue-200"
              : "bg-blue-100 text-blue-700"
          }`}
        >
          {isVideo ? "VIDEO" : "IMAGE"}
        </div>
      </div>

      {/* Card Body */}
      <Card.Body
        className={`p-4 transition-colors duration-300 ${
          darkMode ? "bg-gray-800" : "bg-white"
        }`}
      >
        <div className="flex items-start justify-between mb-3">
          {isEditing ? (
            <div className="flex items-center w-full gap-2">
              <input
                ref={inputRef}
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                className={`font-medium text-sm w-full px-2 py-1 rounded border ${
                  darkMode
                    ? "bg-gray-700 text-gray-100 border-gray-600"
                    : "bg-gray-100 text-gray-900 border-gray-300"
                }`}
              />
              {isSaving && (
                <div className="w-4 h-4 border-2 border-t-transparent border-gray-300 rounded-full animate-spin"></div>
              )}
            </div>
          ) : (
            <h3
              className={`font-medium text-sm truncate cursor-text ${
                darkMode ? "text-gray-100" : "text-gray-900"
              }`}
              onDoubleClick={() => setIsEditing(true)}
              title="Double click to edit"
            >
              {removeFileExtension(media.name)}
            </h3>
          )}

          {/* More menu button */}
          <div className="relative">
            <Button
              variant="ghost"
              size="small"
              className={`p-1 ${
                darkMode
                  ? "text-gray-400 hover:text-gray-100"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={(e) => {
                e.stopPropagation();
                setIsMenuOpen(!isMenuOpen);
              }}
            >
              <FiMoreVertical className="w-4 h-4" />
            </Button>

            {isMenuOpen && (
              <div
                className={`absolute right-0 top-full mt-1 w-32 rounded-md shadow-lg py-1 z-10 ${
                  darkMode
                    ? "bg-gray-900 border border-gray-700"
                    : "bg-white border border-gray-200"
                }`}
              >
                <button
                  className={`block w-full text-left px-4 py-2 text-sm ${
                    darkMode
                      ? "text-gray-200 hover:bg-gray-700"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                  onClick={() => {
                    setIsEditing(true);
                    setIsMenuOpen(false);
                  }}
                >
                  Edit
                </button>
                <button
                  className={`block w-full text-left px-4 py-2 text-sm ${
                    darkMode
                      ? "text-red-400 hover:bg-red-900/20"
                      : "text-red-600 hover:bg-red-50"
                  }`}
                  onClick={() => {
                    onDelete?.(media.id);
                    setIsMenuOpen(false);
                  }}
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Metadata */}
        <div className="space-y-1 text-xs">
          <div className="flex items-center">
            <FiCalendar
              className={`w-3 h-3 mr-1 ${
                darkMode ? "text-gray-400" : "text-gray-500"
              }`}
            />
            <span className={darkMode ? "text-gray-300" : "text-gray-500"}>
              {formatDate(media.uploadedAt)}
            </span>
          </div>
          {media.size && (
            <div className="flex items-center">
              <span className={darkMode ? "text-gray-300" : "text-gray-500"}>
                {formatFileSize(media.size)}
              </span>
            </div>
          )}
        </div>

        {/* Tags */}
        {media.tags && media.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {media.tags.slice(0, 3).map((tag, idx) => (
              <span
                key={idx}
                className={`px-2 py-1 rounded-full text-xs ${
                  darkMode
                    ? "bg-gray-700 text-gray-200"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                #{tag}
              </span>
            ))}
            {media.tags.length > 3 && (
              <span
                className={`px-2 py-1 rounded-full text-xs ${
                  darkMode ? "text-gray-400" : "text-gray-500"
                }`}
              >
                +{media.tags.length - 3} more
              </span>
            )}
          </div>
        )}
      </Card.Body>
    </Card>
  );
}

export default GalleryCard;
