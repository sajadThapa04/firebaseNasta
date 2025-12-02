// src/store/storageSlice.js
import {createSlice, createAsyncThunk} from "@reduxjs/toolkit";
import {
  storage,
  uploadFile,
  uploadMultipleFiles,
  getFileURL,
  deleteFile,
  deleteMultipleFiles,
  StorageError
} from "../../firebase/storage";

// Async thunks with proper error handling
export const uploadFileAsync = createAsyncThunk("storage/uploadFile", async ({
  file,
  path,
  onProgress
}, {rejectWithValue}) => {
  try {
    const result = await uploadFile(file, path, onProgress);
    return {
      downloadURL: result.downloadURL,
      path: path || `uploads/${Date.now()}_${file.name}`,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type
    };
  } catch (error) {
    if (error instanceof StorageError) {
      return rejectWithValue({message: error.message, originalError: error.originalError, userFriendly: "File upload failed. Please try again."});
    }
    return rejectWithValue({message: error.message, originalError: error, userFriendly: "An unexpected error occurred during file upload."});
  }
});

export const uploadMultipleFilesAsync = createAsyncThunk("storage/uploadMultipleFiles", async ({
  files,
  onProgress
}, {rejectWithValue}) => {
  try {
    const results = await uploadMultipleFiles(files, onProgress);
    return results.map((result, index) => ({
      downloadURL: result.downloadURL,
      path: files[index].path || `uploads/${Date.now()}_${files[index].name}`,
      fileName: files[index].name,
      fileSize: files[index].size,
      fileType: files[index].type
    }));
  } catch (error) {
    if (error instanceof StorageError) {
      return rejectWithValue({message: error.message, originalError: error.originalError, userFriendly: "File upload failed. Please try again."});
    }
    return rejectWithValue({message: error.message, originalError: error, userFriendly: "An unexpected error occurred during file upload."});
  }
});

export const getFileURLAsync = createAsyncThunk("storage/getFileURL", async (path, {rejectWithValue}) => {
  try {
    const downloadURL = await getFileURL(path);
    return {path, downloadURL};
  } catch (error) {
    if (error instanceof StorageError) {
      return rejectWithValue({message: error.message, originalError: error.originalError, userFriendly: "Failed to get file URL."});
    }
    return rejectWithValue({message: error.message, originalError: error, userFriendly: "An unexpected error occurred while fetching file."});
  }
});

export const deleteFileAsync = createAsyncThunk("storage/deleteFile", async ({
  path,
  ignoreNotFound = false
}, {rejectWithValue}) => {
  try {
    await deleteFile(path, ignoreNotFound);
    return {path, success: true};
  } catch (error) {
    if (error instanceof StorageError) {
      return rejectWithValue({message: error.message, originalError: error.originalError, userFriendly: "Failed to delete file."});
    }
    return rejectWithValue({message: error.message, originalError: error, userFriendly: "An unexpected error occurred while deleting file."});
  }
});

export const deleteMultipleFilesAsync = createAsyncThunk("storage/deleteMultipleFiles", async ({
  paths,
  ignoreNotFound = false
}, {rejectWithValue}) => {
  try {
    await deleteMultipleFiles(paths, ignoreNotFound);
    return {paths, success: true};
  } catch (error) {
    if (error instanceof StorageError) {
      return rejectWithValue({message: error.message, originalError: error.originalError, userFriendly: "Failed to delete files."});
    }
    return rejectWithValue({message: error.message, originalError: error, userFriendly: "An unexpected error occurred while deleting files."});
  }
});

// Slice with comprehensive state management
const storageSlice = createSlice({
  name: "storage",
  initialState: {
    uploads: {
      loading: false,
      progress: {},
      files: [],
      error: null
    },
    downloads: {
      loading: false,
      urls: {},
      error: null
    },
    deletions: {
      loading: false,
      error: null
    },
    recentFiles: []
  },
  reducers: {
    clearStorageError: state => {
      state.uploads.error = null;
      state.downloads.error = null;
      state.deletions.error = null;
    },
    updateUploadProgress: (state, action) => {
      const {fileId, progress} = action.payload;
      state.uploads.progress[fileId] = progress;
    },
    resetUploadState: state => {
      state.uploads.loading = false;
      state.uploads.progress = {};
      state.uploads.error = null;
    },
    resetDownloadState: state => {
      state.downloads.loading = false;
      state.downloads.error = null;
    },
    resetDeletionState: state => {
      state.deletions.loading = false;
      state.deletions.error = null;
    },
    clearRecentFiles: state => {
      state.recentFiles = [];
    },
    removeFileFromList: (state, action) => {
      state.recentFiles = state.recentFiles.filter(file => file.path !== action.payload);
    }
  },
  extraReducers: builder => {
    builder
    // Single file upload
      .addCase(uploadFileAsync.pending, state => {
      state.uploads.loading = true;
      state.uploads.error = null;
    }).addCase(uploadFileAsync.fulfilled, (state, action) => {
      state.uploads.loading = false;
      state.uploads.files.push(action.payload);
      state.recentFiles.unshift(action.payload);
      // Keep only last 10 recent files
      if (state.recentFiles.length > 10) {
        state.recentFiles.pop();
      }
    }).addCase(uploadFileAsync.rejected, (state, action) => {
      state.uploads.loading = false;
      state.uploads.error = action.payload;
    })

    // Multiple files upload
      .addCase(uploadMultipleFilesAsync.pending, state => {
      state.uploads.loading = true;
      state.uploads.error = null;
    }).addCase(uploadMultipleFilesAsync.fulfilled, (state, action) => {
      state.uploads.loading = false;
      state.uploads.files.push(...action.payload);
      state.recentFiles.unshift(...action.payload);
      // Keep only last 10 recent files
      if (state.recentFiles.length > 10) {
        state.recentFiles = state.recentFiles.slice(0, 10);
      }
    }).addCase(uploadMultipleFilesAsync.rejected, (state, action) => {
      state.uploads.loading = false;
      state.uploads.error = action.payload;
    })

    // Get file URL
      .addCase(getFileURLAsync.pending, state => {
      state.downloads.loading = true;
      state.downloads.error = null;
    }).addCase(getFileURLAsync.fulfilled, (state, action) => {
      state.downloads.loading = false;
      state.downloads.urls[action.payload.path] = action.payload.downloadURL;
    }).addCase(getFileURLAsync.rejected, (state, action) => {
      state.downloads.loading = false;
      state.downloads.error = action.payload;
    })

    // Delete file
      .addCase(deleteFileAsync.pending, state => {
      state.deletions.loading = true;
      state.deletions.error = null;
    }).addCase(deleteFileAsync.fulfilled, (state, action) => {
      state.deletions.loading = false;
      // Remove from recent files
      state.recentFiles = state.recentFiles.filter(file => file.path !== action.payload.path);
    }).addCase(deleteFileAsync.rejected, (state, action) => {
      state.deletions.loading = false;
      state.deletions.error = action.payload;
    })

    // Delete multiple files
      .addCase(deleteMultipleFilesAsync.pending, state => {
      state.deletions.loading = true;
      state.deletions.error = null;
    }).addCase(deleteMultipleFilesAsync.fulfilled, (state, action) => {
      state.deletions.loading = false;
      // Remove from recent files
      state.recentFiles = state.recentFiles.filter(file => !action.payload.paths.includes(file.path));
    }).addCase(deleteMultipleFilesAsync.rejected, (state, action) => {
      state.deletions.loading = false;
      state.deletions.error = action.payload;
    });
  }
});

export const {
  clearStorageError,
  updateUploadProgress,
  resetUploadState,
  resetDownloadState,
  resetDeletionState,
  clearRecentFiles,
  removeFileFromList
} = storageSlice.actions;

// Selectors
export const selectUploads = state => state.storage.uploads;
export const selectDownloads = state => state.storage.downloads;
export const selectDeletions = state => state.storage.deletions;
export const selectRecentFiles = state => state.storage.recentFiles;
export const selectUploadProgress = (state, fileId) => state.storage.uploads.progress[fileId] || 0;
export const selectFileURL = (state, path) => state.storage.downloads.urls[path] || null;
export const selectStorageLoading = state => state.storage.uploads.loading || state.storage.downloads.loading || state.storage.deletions.loading;

// Helper function to track upload progress
export const trackUploadProgress = (fileId, onProgress) => dispatch => {
  const progressCallback = progress => {
    dispatch(updateUploadProgress({fileId, progress}));
    if (onProgress) {
      onProgress(progress);
    }
  };
  return progressCallback;
};

// Helper function to upload file with progress tracking
export const uploadFileWithTracking = (file, path) => dispatch => {
  const fileId = `${Date.now()}_${file.name}`;

  return dispatch(uploadFileAsync({
    file,
    path,
    onProgress: progress => {
      dispatch(updateUploadProgress({fileId, progress}));
    }
  })).then(result => {
    return {
      ...result,
      fileId
    };
  });
};

export default storageSlice.reducer;