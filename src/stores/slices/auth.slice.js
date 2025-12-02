// src/stores/slices/auth.slice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  logIn,
  logOut,
  onAuthChange,
  googleLogin,
  getErrorMessage
} from "../../firebase/auth";
import { getDocument } from "../../firebase/firestoreDb";
// Async thunks for authentication operations
export const loginUser = createAsyncThunk("auth/login", async ({
  email,
  password
}, { rejectWithValue }) => {
  try {
    const userCredential = await logIn(email, password);

    // Fetch complete user data from Firestore
    let userData = {
      uid: userCredential.user.uid,
      email: userCredential.user.email,
      displayName: userCredential.user.displayName,
      emailVerified: userCredential.user.emailVerified
    };

    try {
      const firestoreUser = await getDocument('users', userCredential.user.uid);
      userData = { ...userData, ...firestoreUser };
    } catch (error) {
      console.log('User document not found in Firestore, using basic auth data');
    }

    return userData;
  } catch (error) {
    return rejectWithValue({ message: error.message, code: error.code, userFriendlyMessage: getErrorMessage(error) });
  }
});

export const loginWithGoogle = createAsyncThunk("auth/googleLogin", async (scopes = [], { rejectWithValue }) => {
  try {
    const result = await googleLogin(scopes);

    // Fetch complete user data from Firestore
    let userData = {
      uid: result.user.uid,
      email: result.user.email,
      displayName: result.user.displayName,
      emailVerified: result.user.emailVerified
    };

    try {
      const firestoreUser = await getDocument('users', result.user.uid);
      userData = { ...userData, ...firestoreUser };
    } catch (error) {
      console.log('User document not found in Firestore, using basic auth data');
    }

    return userData;
  } catch (error) {
    return rejectWithValue({ message: error.message, code: error.code, userFriendlyMessage: getErrorMessage(error) });
  }
});

export const logoutUser = createAsyncThunk("auth/logout", async (_, { rejectWithValue }) => {
  try {
    await logOut();
    return null;
  } catch (error) {
    return rejectWithValue({ message: error.message, code: error.code, userFriendlyMessage: getErrorMessage(error) });
  }
});

// Helper function to fetch user data from Firestore
const fetchUserData = async (uid) => {
  try {
    const userDoc = await getDocument('users', uid);
    return userDoc;
  } catch (error) {
    console.error('Error fetching user data:', error);
    return null;
  }
};

// Initial state
const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  authChecked: false
};

// Create auth slice
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Sync action to set user from auth state change listener
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
      state.error = null;
      state.authChecked = true;
    },
    clearError: state => {
      state.error = null;
    },
    // New action to update user data with Firestore information
    updateUserData: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    }
  },
  extraReducers: builder => {
    builder
      // Login cases
      .addCase(loginUser.pending, state => {
        state.isLoading = true;
        state.error = null;
      }).addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      }).addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || {
          userFriendly: action.error.message || "An unexpected error occurred."
        };
      })
      // Google login cases
      .addCase(loginWithGoogle.pending, state => {
        state.isLoading = true;
        state.error = null;
      }).addCase(loginWithGoogle.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      }).addCase(loginWithGoogle.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || {
          userFriendly: action.error.message || "An unexpected error occurred."
        };
      })
      // Logout cases
      .addCase(logoutUser.pending, state => {
        state.isLoading = true;
      }).addCase(logoutUser.fulfilled, state => {
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      }).addCase(logoutUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || {
          userFriendly: action.error.message || "An unexpected error occurred."
        };
      });
  }
});

// Export actions
export const { setUser, clearError, updateUserData } = authSlice.actions;

// Selectors
export const selectUser = state => state.auth.user;
export const selectIsAuthenticated = state => state.auth.isAuthenticated;
export const selectAuthLoading = state => state.auth.isLoading;
export const selectAuthError = state => state.auth.error;
export const selectAuthChecked = state => state.auth.authChecked;
export const selectUserType = state => state.auth.user?.userType; // New selector

// Export the reducer
export default authSlice.reducer;

// Enhanced helper function to set up auth state change listener
export const setupAuthListener = dispatch => {
  return onAuthChange(async (user) => {
    if (user) {
      // Get basic user info
      const basicUserInfo = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        emailVerified: user.emailVerified
      };

      // Try to fetch complete user data from Firestore
      try {
        const userDoc = await getDocument('users', user.uid);
        const completeUserInfo = { ...basicUserInfo, ...userDoc };
        dispatch(setUser(completeUserInfo));
      } catch (error) {
        console.log('User document not found, using basic auth data');
        dispatch(setUser(basicUserInfo));
      }
    } else {
      dispatch(setUser(null));
    }
  });
};