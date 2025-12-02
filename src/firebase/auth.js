// src/firebase/auth.js

import {
  getAuth,
  createUserWithEmailAndPassword,
  updatePassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  sendPasswordResetEmail,
  confirmPasswordReset,
  sendSignInLinkToEmail,
  sendEmailVerification,
  deleteUser,
  reauthenticateWithCredential,
  EmailAuthProvider
} from "firebase/auth";
import {app} from "./firebase";
import {setDocument} from "./firestoreDb";

// Initialize Firebase Auth
const auth = getAuth(app);

// Custom error class for auth-related errors
class AuthError extends Error {
  constructor(message, code = null, originalError = null) {
    super(message);
    this.name = "AuthError";
    this.code = code;
    this.originalError = originalError;
  }
}

// Common error messages for user-friendly feedback
const ERROR_MESSAGES = {
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/user-disabled": "This account has been disabled.",
  "auth/user-not-found": "No account found with this email.",
  "auth/wrong-password": "Incorrect password. Please try again.",
  "auth/email-already-in-use": "This email is already registered. Please sign in instead.",
  "auth/weak-password": "Password should be at least 6 characters long.",
  "auth/password-does-not-meet-requirements": "Password must include at least one uppercase letter, one lowercase letter, and one special character.",
  "auth/network-request-failed": "Network error. Please check your connection and try again.",
  "auth/popup-closed-by-user": "Sign-in was cancelled.",
  "auth/operation-not-allowed": "This sign-in method is not enabled.",
  "auth/invalid-credential": "Login failed. Please check your credentials and try again.",
  "auth/email-not-verified": "Please verify your email before logging in. Check your inbox for the verification link.",
  default: "An unexpected error occurred. Please try again."
};

/**
 * Validates email format
 */
const validateEmail = email => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validates password strength
 */
const validatePassword = password => {
  if (!password || password.length < 6) {
    throw new AuthError("Password must be at least 6 characters long.", "auth/weak-password");
  }
};

/**
 * Gets user-friendly error message
 */
const getErrorMessage = error => {
  return ERROR_MESSAGES[error.code] || error.message || ERROR_MESSAGES.default;
};

/**
 * Email & Password Sign Up with enhanced error handling
 * Now automatically sends verification email and signs out user
 */
const signUp = async (email, password, displayName = null, userType = "customer", phone = null) => {
  try {
    // Input validation
    if (!email || !password) {
      throw new AuthError("Email and password are required.");
    }

    if (!validateEmail(email)) {
      throw new AuthError("Please enter a valid email address.", "auth/invalid-email");
    }

    validatePassword(password);

    // Create user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);

    // Optionally set display name
    if (displayName && userCredential.user) {
      try {
        await updateProfile(userCredential.user, {displayName});
      } catch (updateError) {
        console.warn("Failed to set display name:", updateError);
      }
    }

    // Send verification email before signing out
    try {
      await sendEmailVerification(userCredential.user);
    } catch (verificationError) {
      console.warn("Failed to send verification email:", verificationError);
    }

    // Prepare user data for Firestore
    const userData = {
      email: userCredential.user.email,
      displayName: displayName || null,
      userType: userType
    };

    // Add phone data for restaurant owners
    if (userType === "restaurant_owner" && phone) {
      userData.phone = phone;
      console.log("Saving phone data to Firestore:", phone);
    }

    // Save user info in Firestore
    await setDocument("users", userCredential.user.uid, userData);

    // SIGN OUT THE USER after account creation and verification email sent
    await signOut(auth);

    return userCredential;
  } catch (error) {
    if (error instanceof AuthError) {
      throw error;
    }
    throw new AuthError(getErrorMessage(error), error.code, error);
  }
};
/**
 * Email & Password Log In with enhanced error handling
 * Now checks if email is verified before allowing login
 */
const logIn = async (email, password) => {
  try {
    // Input validation
    if (!email || !password) {
      throw new AuthError("Email and password are required.");
    }

    if (!validateEmail(email)) {
      throw new AuthError("Please enter a valid email address.", "auth/invalid-email");
    }

    const userCredential = await signInWithEmailAndPassword(auth, email, password);

    // Check if email is verified
    if (!userCredential.user.emailVerified) {
      await signOut(auth); // Sign out if email is not verified
      throw new AuthError("Please verify your email before logging in. Check your inbox for the verification link.", "auth/email-not-verified");
    }

    return userCredential;
  } catch (error) {
    throw new AuthError(getErrorMessage(error), error.code, error);
  }
};

/**
 * Sign Out
 */
const logOut = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    throw new AuthError(`Sign out failed: ${error.message}`, error.code, error);
  }
};

/**
 * Listen for Auth State Changes
 */
const onAuthChange = callback => {
  return onAuthStateChanged(auth, callback);
};

/**
 * Google Login with optional scopes and enhanced error handling
 */
const googleLogin = async (scopes = []) => {
  try {
    const provider = new GoogleAuthProvider();
    provider.addScope("email");
    scopes.forEach(scope => provider.addScope(scope));
    provider.setCustomParameters({prompt: "select_account"});

    // Firebase automatically handles linking for emails that already exist
    const result = await signInWithPopup(auth, provider);

    return result;
  } catch (error) {
    throw new AuthError(getErrorMessage(error), error.code, error);
  }
};

/**
 * Send password reset email
 */
const sendResetPasswordEmail = async email => {
  try {
    if (!email) {
      throw new AuthError("Email is required.");
    }

    if (!validateEmail(email)) {
      throw new AuthError("Please enter a valid email address.", "auth/invalid-email");
    }

    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    throw new AuthError(getErrorMessage(error), error.code, error);
  }
};

/**
 * Confirm password reset
 */
const confirmResetPassword = async (oobCode, newPassword) => {
  try {
    validatePassword(newPassword);
    await confirmPasswordReset(auth, oobCode, newPassword);
  } catch (error) {
    throw new AuthError(getErrorMessage(error), error.code, error);
  }
};

/**
 * Get current user
 */
const getCurrentUser = () => {
  return auth.currentUser;
};

/**
 * Update user profile
 */
const updateUserProfile = async updates => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new AuthError("No user is currently signed in.");
    }

    await updateProfile(user, updates);
  } catch (error) {
    throw new AuthError(`Profile update failed: ${error.message}`, error.code, error);
  }
};

/**
 * Send sign-in link to email (Email Link Authentication)
 */
const sendSignInLink = async (email, actionCodeSettings) => {
  try {
    if (!email) {
      throw new AuthError("Email is required.");
    }

    if (!validateEmail(email)) {
      throw new AuthError("Please enter a valid email address.", "auth/invalid-email");
    }

    await sendSignInLinkToEmail(auth, email, actionCodeSettings);
    // Store email in localStorage for completion
    window.localStorage.setItem("emailForSignIn", email);
  } catch (error) {
    throw new AuthError(getErrorMessage(error), error.code, error);
  }
};

/**
 * Send email verification
 */
const sendEmailVerificationLink = async (user = null) => {
  try {
    const currentUser = user || auth.currentUser;
    if (!currentUser) {
      throw new AuthError("No user is currently signed in.");
    }

    await sendEmailVerification(currentUser);
    return {success: true, email: currentUser.email, message: "Verification email sent!"};
  } catch (error) {
    throw new AuthError(`Email verification failed: ${error.message}`, error.code, error);
  }
};

/**
 * Delete user account (requires recent authentication)
 */
const deleteUserAccount = async () => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new AuthError("No user is currently signed in.");
    }

    await deleteUser(user);
  } catch (error) {
    throw new AuthError(`Account deletion failed: ${error.message}`, error.code, error);
  }
};

/**
 * Reauthenticate user with credential (for sensitive operations)
 */
const reauthenticateUser = async credential => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new AuthError("No user is currently signed in.");
    }

    await reauthenticateWithCredential(user, credential);
  } catch (error) {
    throw new AuthError(`Reauthentication failed: ${error.message}`, error.code, error);
  }
};

/**
 * Update user password
 */
const updateUserPassword = async newPassword => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new AuthError("No user is currently signed in.");
    }

    validatePassword(newPassword);
    await updatePassword(user, newPassword);
  } catch (error) {
    throw new AuthError(`Password update failed: ${error.message}`, error.code, error);
  }
};

// Export everything
export {
  auth,
  signUp,
  logIn,
  logOut,
  onAuthChange,
  googleLogin,
  sendResetPasswordEmail,
  confirmResetPassword,
  getCurrentUser,
  updateUserProfile,
  sendSignInLink,
  sendEmailVerificationLink,
  deleteUserAccount,
  reauthenticateUser,
  updateUserPassword,
  AuthError,
  getErrorMessage,
  EmailAuthProvider
};