import React, { useState, useCallback } from "react";
import { FiUpload, FiImage, FiVideo, FiTrash2 } from "react-icons/fi";
import { Card, Button, Modal, Toast } from "../../Ui";

function UploadCard({
  darkMode = false,
  uploadFile,
  addDocument,
  userId,
  userEmail,
  onUploadSuccess,
  onUploadError,
  maxFileSize = 50 * 1024 * 1024 * 1024, // 1gb default
  allowedFileTypes = ["image/*", "video/*"],
}) {
  const [files, setFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [currentPreview, setCurrentPreview] = useState(null);
  const [toast, setToast] = useState({ show: false, message: "", type: "" });

  const showToast = (message, type = "info") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ ...toast, show: false }), 3000);
  };

  const handleFileChange = useCallback(
    (e) => {
      if (!userId) {
        showToast("Please log in to upload files", "error");
        return;
      }

      const selectedFiles = Array.from(e.target.files);

      // Validate file types
      const validFiles = selectedFiles.filter((file) => {
        const fileType = file.type.split("/")[0];

        // Check if file type is allowed
        const isTypeAllowed = allowedFileTypes.some((allowedType) => {
          if (allowedType.endsWith("/*")) {
            const category = allowedType.split("/")[0];
            return file.type.startsWith(category + "/");
          }
          return file.type === allowedType;
        });

        if (!isTypeAllowed) {
          showToast("Only images and videos are allowed", "error");
          return false;
        }

        // Check file size
        if (file.size > maxFileSize) {
          showToast(
            `File size must be less than ${formatFileSize(maxFileSize)}`,
            "error"
          );
          return false;
        }

        return true;
      });

      setFiles((prev) => [
        ...prev,
        ...validFiles.map((file) => ({
          file,
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          type: file.type.split("/")[0],
          size: file.size,
          url: URL.createObjectURL(file),
        })),
      ]);
    },
    [userId, maxFileSize, allowedFileTypes]
  );

  const handleRemoveFile = useCallback((id) => {
    setFiles((prev) => {
      const fileToRemove = prev.find((f) => f.id === id);
      if (fileToRemove) {
        URL.revokeObjectURL(fileToRemove.url);
      }
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const handleUpload = useCallback(async () => {
    if (!userId) {
      showToast("Please log in to upload files", "error");
      return;
    }

    if (files.length === 0) {
      showToast("Please select files to upload", "warning");
      return;
    }

    setIsUploading(true);

    try {
      // Upload files to Firebase Storage
      const uploadPromises = files.map(async (fileData) => {
        try {
          // Generate a unique path for the file
          const timestamp = Date.now();
          const randomId = Math.random().toString(36).substring(2, 9);
          const safeFileName = fileData.name.replace(/[^a-zA-Z0-9.-]/g, "_");
          const filePath = `uploads/${userId}/${timestamp}_${randomId}_${safeFileName}`;

          // Upload file to Firebase Storage
          const { downloadURL } = await uploadFile(
            fileData.file,
            filePath,
            (progress) => {
              // Update progress for this file
              setFiles((prev) =>
                prev.map((f) =>
                  f.id === fileData.id ? { ...f, uploadProgress: progress } : f
                )
              );
            }
          );

          // Create document in Firestore
          const fileDocument = {
            name: fileData.name,
            type: fileData.type,
            size: fileData.size,
            storagePath: filePath, // Fixed: lowercase 's' in storagePath
            downloadURL,
            ownerId: userId,
            ownerEmail: userEmail,
            uploadedAt: new Date().toISOString(),
            metadata: {
              originalName: fileData.name,
              mimeType: fileData.file.type,
              lastModified: fileData.file.lastModified,
            },
          };

          // Save to Firestore - FIXED: removed the duplicate .addDocument
          const docRef = await addDocument("media", fileDocument);

          return {
            ...fileData,
            downloadURL,
            documentId: docRef.id,
            uploadProgress: 100,
          };
        } catch (error) {
          console.error("Upload failed for file:", fileData.name, error);
          throw new Error(
            `Failed to upload ${fileData.name}: ${error.message}`
          );
        }
      });

      // Wait for all uploads to complete
      const results = await Promise.allSettled(uploadPromises);

      // Check for any failures
      const failedUploads = results.filter(
        (result) => result.status === "rejected"
      );

      if (failedUploads.length > 0) {
        const errorMessage = failedUploads
          .map((f) => f.reason.message)
          .join(", ");
        throw new Error(`Some uploads failed: ${errorMessage}`);
      }

      // Success handling
      const successMessage = `${files.length} file(s) uploaded successfully!`;
      showToast(successMessage, "success");

      if (onUploadSuccess) {
        onUploadSuccess(results.map((r) => r.value));
      }

      // Clear files after successful upload
      files.forEach((file) => URL.revokeObjectURL(file.url));
      setFiles([]);
    } catch (error) {
      console.error("Upload error:", error);
      const errorMessage = error.message || "Upload failed. Please try again.";
      showToast(errorMessage, "error");

      if (onUploadError) {
        onUploadError(error);
      }
    } finally {
      setIsUploading(false);
    }
  }, [
    files,
    uploadFile,
    addDocument,
    userId,
    userEmail,
    onUploadSuccess,
    onUploadError,
  ]);

  const handlePreview = useCallback((file) => {
    setCurrentPreview(file);
    setShowPreviewModal(true);
  }, []);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();

      if (!userId) {
        showToast("Please log in to upload files", "error");
        return;
      }

      const droppedFiles = e.dataTransfer.files;
      if (droppedFiles.length > 0) {
        const event = { target: { files: droppedFiles } };
        handleFileChange(event);
      }
    },
    [handleFileChange, userId]
  );

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  return (
    <div
      className={`min-h-screen py-8 px-4 ${
        darkMode ? "bg-gray-900" : "bg-gray-50"
      }`}
    >
      <div className="max-w-4xl mx-auto">
        <Card className={`${darkMode ? "bg-gray-800 border-gray-700" : ""}`}>
          <Card.Body>
            <div className="text-center mb-6">
              <h1
                className={`text-2xl font-bold ${
                  darkMode ? "text--900" : "text-gray-500"
                } mb-2`}
              >
                Upload Media
              </h1>
              <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
                Upload your photos and videos to share with others
              </p>
              {!userId && (
                <p
                  className={`text-sm mt-2 ${
                    darkMode ? "text-yellow-400" : "text-yellow-600"
                  }`}
                >
                  Please log in to upload files
                </p>
              )}
            </div>

            {/* Drop Zone */}
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center mb-6 cursor-pointer transition-colors
                ${
                  darkMode
                    ? "border-gray-600 hover:border-purple-500 bg-gray-700"
                    : "border-gray-300 hover:border-purple-400 bg-gray-50"
                } ${!userId ? "opacity-50 cursor-not-allowed" : ""}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() =>
                userId && document.getElementById("file-input").click()
              }
            >
              <FiUpload
                className={`mx-auto w-12 h-12 mb-4 ${
                  darkMode ? "text-gray-400" : "text-gray-500"
                }`}
              />
              <p className={darkMode ? "text-gray-300" : "text-gray-700"}>
                {userId
                  ? "Drag & drop files here or click to browse"
                  : "Please log in to upload files"}
              </p>
              <p
                className={`text-sm mt-2 ${
                  darkMode ? "text-gray-400" : "text-gray-500"
                }`}
              >
                Supports {allowedFileTypes.join(", ")} up to{" "}
                {formatFileSize(maxFileSize)}
              </p>
              <input
                id="file-input"
                type="file"
                multiple
                accept={allowedFileTypes.join(",")}
                onChange={handleFileChange}
                className="hidden"
                disabled={!userId}
              />
            </div>

            {/* File List */}
            {files.length > 0 && (
              <div className="mb-6">
                <h2
                  className={`text-lg font-semibold mb-4 ${
                    darkMode ? "text-white" : "text-gray-900"
                  }`}
                >
                  Selected Files ({files.length})
                </h2>
                <div className="space-y-3">
                  {files.map((file) => (
                    <div
                      key={file.id}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        darkMode ? "bg-gray-700" : "bg-gray-100"
                      }`}
                    >
                      <div className="flex items-center space-x-3 flex-1">
                        <div
                          className={`p-2 rounded-md ${
                            file.type === "image"
                              ? darkMode
                                ? "bg-blue-900/30 text-blue-400"
                                : "bg-blue-100 text-blue-600"
                              : darkMode
                              ? "bg-purple-900/30 text-purple-400"
                              : "bg-purple-100 text-purple-600"
                          }`}
                        >
                          {file.type === "image" ? (
                            <FiImage className="w-5 h-5" />
                          ) : (
                            <FiVideo className="w-5 h-5" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-sm font-medium truncate ${
                              darkMode ? "text-white" : "text-gray-900"
                            }`}
                          >
                            {file.name}
                          </p>
                          <p
                            className={`text-xs ${
                              darkMode ? "text-gray-400" : "text-gray-500"
                            }`}
                          >
                            {formatFileSize(file.size)}
                          </p>
                          {file.uploadProgress !== undefined && (
                            <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                              <div
                                className="bg-purple-600 h-1.5 rounded-full transition-all duration-300"
                                style={{ width: `${file.uploadProgress}%` }}
                              ></div>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePreview(file);
                          }}
                          className={
                            darkMode ? "text-white hover:text-gray" : ""
                          }
                        >
                          Preview
                        </Button>
                        <Button
                          variant="ghost"
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveFile(file.id);
                          }}
                          className={
                            darkMode
                              ? "text-red-400 hover:text-red-300"
                              : "text-red-600 hover:text-red-700"
                          }
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-between items-center">
              <div className={darkMode ? "text-gray-400" : "text-gray-600"}>
                {files.length} file(s) selected
              </div>
              <Button
                onClick={handleUpload}
                disabled={isUploading || files.length === 0 || !userId}
                className="min-w-[120px]"
              >
                {isUploading ? "Uploading..." : "Upload"}
              </Button>
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* Preview Modal */}
      <Modal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        title={currentPreview?.name || "Preview"}
        size="large"
      >
        {currentPreview && (
          <div className="flex justify-center">
            {currentPreview.type === "image" ? (
              <img
                src={currentPreview.url}
                alt={currentPreview.name}
                className="max-h-[70vh] max-w-full object-contain"
              />
            ) : (
              <video
                src={currentPreview.url}
                controls
                className="max-h-[70vh] max-w-full"
              />
            )}
          </div>
        )}
      </Modal>

      {/* Toast Notification */}
      {toast.show && (
        <Toast
          message={toast.message}
          type={toast.type}
          duration={3000}
          onClose={() => setToast({ ...toast, show: false })}
        />
      )}
    </div>
  );
}

export default UploadCard;
