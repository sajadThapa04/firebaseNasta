// components/SignUp.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiCheckCircle } from "react-icons/fi";
import { Toast, Spinner } from "../components/Ui";
import { signUp, getErrorMessage, googleLogin } from "../firebase/auth";
import SignUpCard from "../components/Features/SignUp/SignUpCard";

function SignUp() {
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("info");
  const [darkMode, setDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [signupMethod, setSignupMethod] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);
  const [userType, setUserType] = useState("customer");

  const navigate = useNavigate();

  // Get dark mode from document class
  useEffect(() => {
    const checkDarkMode = () => {
      const isDark = document.documentElement.classList.contains("dark");
      setDarkMode(isDark);
    };

    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  // Auto-close toast after duration
  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(
        () => {
          setShowToast(false);
        },
        toastType === "success" ? 2000 : 5000
      );

      return () => clearTimeout(timer);
    }
  }, [showToast, toastType]);

  // Redirect after successful signup
  useEffect(() => {
    if (signupSuccess) {
      const timer = setTimeout(() => {
        if (signupMethod === "email") {
          navigate("/login", {
            state: {
              message:
                "Account created successfully! Please check your email to verify your account.",
              email: userEmail,
            },
          });
        } else if (signupMethod === "google") {
          const redirectPath =
            userType === "restaurant_owner" ? "/my-restaurant" : "/restaurants";
          navigate(redirectPath, { replace: true });
        }
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, [signupSuccess, navigate, userEmail, signupMethod, userType]);

  const handleFormSubmit = async (data) => {
    console.log("Form data received in SignUp:", data);

    if (!data.email || !data.password) {
      setToastMessage("Email and password are required.");
      setToastType("error");
      setShowToast(true);
      return;
    }

    if (data.password !== data.confirmPassword) {
      setToastMessage("Passwords do not match.");
      setToastType("error");
      setShowToast(true);
      return;
    }

    setIsLoading(true);
    try {
      const userCredential = await signUp(
        data.email,
        data.password,
        data.displayName,
        data.userType,
        data.phone // Pass the phone object instead of phoneNumber
      );

      setUserEmail(data.email);
      setSignupMethod("email");
      setUserType(data.userType);

      setToastMessage(
        "Account created! Verification email sent. Please check your inbox."
      );
      setToastType("success");
      setShowToast(true);

      setSignupSuccess(true);
    } catch (error) {
      console.error("Sign up failed:", error);
      setToastMessage(getErrorMessage(error));
      setToastType("error");
      setShowToast(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setIsLoading(true);
    try {
      const result = await googleLogin();
      const metadata = result.user.metadata;
      const newUserStatus = metadata.creationTime === metadata.lastSignInTime;
      setIsNewUser(newUserStatus);

      setUserEmail(result.user.email);
      setSignupMethod("google");
      setUserType("customer"); // Google sign-up is only for customers

      if (newUserStatus) {
        setToastMessage("Account created successfully with Google!");
      } else {
        setToastMessage("Welcome back! Signed in with Google.");
      }

      setToastType("success");
      setShowToast(true);
      setSignupSuccess(true);
    } catch (error) {
      console.error("Google sign up failed:", error);
      setToastMessage(getErrorMessage(error));
      setToastType("error");
      setShowToast(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserTypeChange = (type) => {
    setUserType(type);
  };

  // Handle manual toast close
  const handleToastClose = () => {
    setShowToast(false);
  };

  // Show success message if signup was successful
  if (signupSuccess) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          darkMode
            ? "bg-gray-900"
            : "bg-gradient-to-br from-orange-50 to-red-50"
        }`}
      >
        <motion.div
          className={`w-full max-w-md rounded-2xl p-8 text-center transition-colors ${
            darkMode
              ? "bg-gray-800 border border-gray-700 text-white"
              : "bg-white border border-gray-200 text-gray-900"
          } shadow-xl`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <FiCheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-4">
            {signupMethod === "google"
              ? isNewUser
                ? "Account Created Successfully!"
                : "Welcome Back!"
              : "Account Created Successfully!"}
          </h2>
          <p className="mb-6">
            {signupMethod === "google" ? (
              isNewUser ? (
                `Your Google account ${userEmail} has been successfully registered.`
              ) : (
                `Welcome back! You're signed in with your Google account ${userEmail}.`
              )
            ) : (
              <>
                We've sent a verification email to <strong>{userEmail}</strong>.
                Please check your inbox and verify your email address.
              </>
            )}
          </p>
          {userType === "restaurant_owner" && (
            <div className="mb-4 p-4 rounded-2xl border border-orange-200 dark:border-orange-800 bg-gradient-to-br from-orange-50 to-white dark:from-orange-950 dark:to-orange-900 shadow-sm">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">🎉</span>
                <div>
                  <p className="text-lg font-semibold text-orange-800 dark:text-orange-200">
                    Welcome, Restaurant Owner!
                  </p>
                  <p className="text-sm text-orange-700 dark:text-orange-300">
                    You can now list your restaurant and start attracting more
                    hungry customers today.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-center">
            <Spinner size="large" className="mr-3" />
            <span>
              {signupMethod === "google"
                ? `Redirecting to ${
                    userType === "restaurant_owner"
                      ? "restaurant dashboard"
                      : "restaurants"
                  }...`
                : "Redirecting to login..."}
            </span>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode ? "bg-gray-900" : "bg-gradient-to-br from-orange-50 to-red-50"
      }`}
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <Toast
            message={toastMessage}
            type={toastType}
            duration={toastType === "success" ? 2000 : 5000}
            onClose={handleToastClose}
            darkMode={darkMode}
          />
        )}
      </AnimatePresence>

      <div className="flex items-center justify-center min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        <SignUpCard
          darkMode={darkMode}
          isLoading={isLoading}
          userType={userType}
          onUserTypeChange={handleUserTypeChange}
          onSubmit={handleFormSubmit}
          onGoogleSignUp={handleGoogleSignUp}
        />
      </div>
    </div>
  );
}

export default SignUp;
