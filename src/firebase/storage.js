// src/firebase/storage.js

import { getStorage, ref, uploadBytesResumable, getDownloadURL, deleteObject } from "firebase/storage";
import { app } from "./firebase";

const storage = getStorage(app);

// Custom error class for better error handling
class StorageError extends Error {
  constructor(message, originalError = null) {
    super(message);
    this.name = "StorageError";
    this.originalError = originalError;
  }
}

// Default retry configuration
const DEFAULT_RETRY_CONFIG = {
  maxRetries: 3,
  initialDelay: 1000,
  backoffFactor: 2
};

/**
 * Uploads a file to Firebase Storage with progress tracking and retry support
 * @param {File} file - The file to upload
 * @param {string} [path] - Optional path for the file. If not provided, generates a unique path
 * @param {Function} [onProgress] - Callback function for upload progress (0-100)
 * @param {Object} [retryConfig] - Retry configuration
 * @returns {Promise<{downloadURL: string, task: any}>} Object containing download URL and upload task
 */
const uploadFile = (file, path, onProgress, retryConfig = DEFAULT_RETRY_CONFIG) => {
  return new Promise((resolve, reject) => {
    // Input validation
    if (!file) {
      return reject(new StorageError("No file provided for upload"));
    }

    if (!path) {
      // Generate unique path if not provided
      const timestamp = Date.now();
      const randomId = Math.random().toString(36).substring(2, 9);
      const safeFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      path = `uploads/${timestamp}_${randomId}_${safeFileName}`;
    }

    let retryCount = 0;

    const attemptUpload = async () => {
      try {
        const storageRef = ref(storage, path);
        const uploadTask = uploadBytesResumable(storageRef, file);

        // Store task reference for potential cancellation
        const taskWrapper = {
          task: uploadTask,
          cancel: () => uploadTask.cancel()
        };

        uploadTask.on("state_changed",
          snapshot => {
            if (onProgress) {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              onProgress(progress, taskWrapper);
            }
          },
          async error => {
            // Retry logic for retryable errors
            if (shouldRetry(error) && retryCount < retryConfig.maxRetries) {
              retryCount++;
              const delay = retryConfig.initialDelay * Math.pow(retryConfig.backoffFactor, retryCount - 1);

              setTimeout(() => {
                attemptUpload();
              }, delay);
            } else {
              reject(new StorageError(`Upload failed: ${error.message}`, error));
            }
          },
          async () => {
            try {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              resolve({ downloadURL, task: taskWrapper });
            } catch (error) {
              reject(new StorageError(`Failed to get download URL: ${error.message}`, error));
            }
          }
        );

      } catch (error) {
        reject(new StorageError(`Upload initialization failed: ${error.message}`, error));
      }
    };

    attemptUpload();
  });
};

/**
 * Determines if an error is retryable
 */
const shouldRetry = (error) => {
  const retryableCodes = [
    'storage/retry-limit-exceeded',
    'storage/network-request-failed',
    'storage/server-file-wrong-size'
  ];
  return retryableCodes.includes(error.code);
};

/**
 * Uploads multiple files concurrently
 * @param {Array} files - Array of files or {file, path} objects
 * @param {Function} [onProgress] - Callback for overall progress
 */
const uploadMultipleFiles = async (files, onProgress) => {
  if (!files || !Array.isArray(files) || files.length === 0) {
    throw new StorageError("No files provided for upload");
  }

  const uploadPromises = files.map(async (fileItem) => {
    const file = fileItem.file || fileItem;
    const path = fileItem.path || undefined;

    const result = await uploadFile(file, path, (progress, task) => {
      if (onProgress) {
        // Pass the index and other details to the progress callback
        const index = files.findIndex(item =>
          (item.file || item) === file
        );
        onProgress(index, progress, task, files.length);
      }
    });

    return result;
  });

  const results = await Promise.all(uploadPromises);

  // Return array of download URLs
  return results.map(result => ({
    downloadURL: result.downloadURL,
    task: result.task
  }));
};

/**
 * Gets download URL for a file
 * @param {string} path - Path to the file
 * @returns {Promise<string>} Download URL
 */
const getFileURL = async path => {
  try {
    if (!path) {
      throw new StorageError("No path provided");
    }

    const storageRef = ref(storage, path);
    return await getDownloadURL(storageRef);
  } catch (error) {
    throw new StorageError(`Failed to get file URL: ${error.message}`, error);
  }
};

/**
 * Deletes a file from storage
 * @param {string} path - Path to the file
 * @param {boolean} [ignoreNotFound=false] - Whether to ignore "not found" errors
 */
const deleteFile = async (path, ignoreNotFound = false) => {
  try {
    if (!path) {
      throw new StorageError("No path provided for deletion");
    }

    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
  } catch (error) {
    if (ignoreNotFound && error.code === 'storage/object-not-found') {
      return; // Silently ignore if file doesn't exist
    }
    throw new StorageError(`Failed to delete file: ${error.message}`, error);
  }
};

/**
 * Deletes multiple files
 * @param {Array<string>} paths - Array of file paths to delete
 * @param {boolean} [ignoreNotFound=false] - Whether to ignore "not found" errors
 */
const deleteMultipleFiles = async (paths, ignoreNotFound = false) => {
  if (!paths || !Array.isArray(paths)) {
    throw new StorageError("No paths provided for deletion");
  }

  const deletePromises = paths.map(path => deleteFile(path, ignoreNotFound));
  return Promise.all(deletePromises);
};

export {
  storage,
  uploadFile,
  uploadMultipleFiles,
  getFileURL,
  deleteFile,
  deleteMultipleFiles,
  StorageError
};