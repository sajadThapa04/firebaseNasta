// components/AddRestaurants.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import { Button, Spinner } from "../components/Ui";
import {
  BasicInfoSection,
  ContactInfoSection,
  LocationSection,
  ImagesSection,
  FeaturesSection,
  MenuSection,
  OpeningHoursSection,
} from "../components/Features/Restaurants/components/index";
import { addDocument } from "../firebase/firestoreDb";
import { uploadMultipleFiles, uploadFile } from "../firebase/storage";

import {
  selectUser,
  selectIsAuthenticated,
  selectAuthChecked,
} from "../stores/slices/auth.slice";

function AddRestaurants() {
  const [isLoading, setIsLoading] = useState(false);
  const [activeSection, setActiveSection] = useState("basic");
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();

  // Get user from Redux store
  const user = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const authChecked = useSelector(selectAuthChecked);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    control,
    trigger,
  } = useForm({
    defaultValues: {
      name: "",
      description: "",
      cuisineType: "",
      priceRange: "Moderate",
      phone: "",
      email: "",
      website: "",
      address: {
        street: "",
        city: "",
        state: "",
        zipCode: "",
        country: "Nepal",
      },
      coordinates: {
        latitude: null,
        longitude: null,
      },
      openingHours: {
        Monday: [{ open: "09:00", close: "22:00", closed: false }],
        Tuesday: [{ open: "09:00", close: "22:00", closed: false }],
        Wednesday: [{ open: "09:00", close: "22:00", closed: false }],
        Thursday: [{ open: "09:00", close: "22:00", closed: false }],
        Friday: [{ open: "09:00", close: "23:00", closed: false }],
        Saturday: [{ open: "10:00", close: "23:00", closed: false }],
        Sunday: [{ open: "10:00", close: "22:00", closed: false }],
      },
      features: [],
      menuItems: [],
      images: [],
      // capacity: 50,
    },
  });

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

  // Check authentication status
  useEffect(() => {
    console.log("🔐 Auth status:", {
      user,
      isAuthenticated,
      authChecked,
      userDetails: user
        ? {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
          }
        : "No user",
    });

    // If auth check is complete and user is not authenticated, redirect to login
    if (authChecked && !isAuthenticated) {
      console.log("❌ User not authenticated, redirecting to login...");
      toast.error("Please log in to add a restaurant");
      navigate("/login");
    }
  }, [user, isAuthenticated, authChecked, navigate]);

  // Show loading while checking authentication
  if (!authChecked) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          darkMode ? "bg-gray-900" : "bg-gray-50"
        }`}>
        <div className="text-center">
          <motion.div
            className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <p className={`text-lg ${darkMode ? "text-white" : "text-gray-700"}`}>
            Checking authentication...
          </p>
        </div>
      </div>
    );
  }

  // Show message if not authenticated (though redirect should happen above)
  if (!isAuthenticated) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          darkMode ? "bg-gray-900" : "bg-gray-50"
        }`}>
        <div className="text-center">
          <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <h2
            className={`text-xl font-bold mb-2 ${
              darkMode ? "text-white" : "text-gray-900"
            }`}>
            Authentication Required
          </h2>
          <p className={`mb-4 ${darkMode ? "text-gray-300" : "text-gray-600"}`}>
            Please log in to add a restaurant
          </p>
          <Button
            variant="primary"
            onClick={() => navigate("/login")}
            className="px-6 py-2">
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  // Section navigation
  const sections = [
    { id: "basic", label: "Basic", required: true },
    { id: "contact", label: "Contact", required: true },
    { id: "location", label: "Location", required: true },
    { id: "menu", label: "Menu", required: false },
    { id: "hours", label: "Hours", required: true },
    { id: "features", label: "Features", required: false },
    { id: "images", label: "Images", required: false },
  ];

  const handleNextSection = async () => {
    const currentIndex = sections.findIndex((s) => s.id === activeSection);
    if (currentIndex < sections.length - 1) {
      const fieldsToValidate = getSectionFields(activeSection);
      const isValid = await trigger(fieldsToValidate);

      if (isValid) {
        setActiveSection(sections[currentIndex + 1].id);
      }
    }
  };

  const handlePrevSection = () => {
    const currentIndex = sections.findIndex((s) => s.id === activeSection);
    if (currentIndex > 0) {
      setActiveSection(sections[currentIndex - 1].id);
    }
  };

  const getSectionFields = (sectionId) => {
    const fieldMap = {
      basic: ["name", "description", "cuisineType", "priceRange"],
      contact: ["phone", "email"],
      location: [
        "address.street",
        "address.city",
        "coordinates.latitude",
        "coordinates.longitude",
      ],
      menu: [],
      hours: ["openingHours"],
      features: [],
      images: [],
    };
    return fieldMap[sectionId] || [];
  };

  // Upload restaurant images to Firebase Storage
  const uploadImagesToStorage = async (images) => {
    console.log("📤 Starting restaurant image upload process...", {
      imageCount: images?.length,
      userId: user.uid,
    });

    if (!images || images.length === 0) {
      console.log("📸 No restaurant images to upload");
      return [];
    }

    try {
      const uploadedImages = [];

      // Upload images sequentially to avoid duplicate keys and ensure proper URLs
      for (let i = 0; i < images.length; i++) {
        const image = images[i];
        console.log(`🖼️ Uploading restaurant image ${i + 1}:`, {
          name: image.name,
          size: image.size,
          type: image.file?.type,
        });

        // Generate unique path for each image with unique timestamp
        const timestamp = Date.now() + i;
        const randomId = Math.random().toString(36).substring(2, 15);
        const safeFileName = image.name.replace(/[^a-zA-Z0-9.-]/g, "_");
        const path = `restaurants/images/${user.uid}/${timestamp}_${randomId}_${safeFileName}`;

        console.log(`📁 Storage path for restaurant image ${i + 1}:`, path);

        try {
          // Use single file upload for better control
          const result = await uploadFile(image.file, path);

          if (!result || !result.downloadURL) {
            throw new Error("No download URL returned from upload");
          }

          console.log(
            `✅ Restaurant image ${i + 1} uploaded successfully:`,
            result.downloadURL
          );

          uploadedImages.push({
            id: `${timestamp}_${randomId}`,
            url: result.downloadURL,
            name: image.name,
            size: image.size,
            storagePath: path,
            isCover: image.isCover || false,
            uploadedAt: new Date().toISOString(),
          });
        } catch (uploadError) {
          console.error(
            `❌ Failed to upload restaurant image ${i + 1}:`,
            uploadError
          );
          throw uploadError;
        }
      }

      console.log(
        "🎉 All restaurant images uploaded successfully:",
        uploadedImages
      );
      return uploadedImages;
    } catch (error) {
      console.error("💥 Error uploading restaurant images:", error);
      throw new Error("Failed to upload restaurant images. Please try again.");
    }
  };

  // Upload menu item images to Firebase Storage
  const uploadMenuItemImages = async (menuItems) => {
    console.log("🍽️ Starting menu item image upload process...", {
      menuItemCount: menuItems?.length,
      userId: user.uid,
    });

    if (!menuItems || menuItems.length === 0) {
      console.log("🍽️ No menu items to process");
      return [];
    }

    try {
      const processedMenuItems = [];

      // Process menu items sequentially
      for (let i = 0; i < menuItems.length; i++) {
        const item = menuItems[i];
        console.log(`🍽️ Processing menu item ${i + 1}:`, {
          name: item.name,
          hasImage: !!item.image,
        });

        let imageUrl = null;
        let imageStoragePath = null;

        // If menu item has an image, upload it
        if (item.image && item.image instanceof File) {
          console.log(`📸 Uploading menu item image for: ${item.name}`);

          const timestamp = Date.now() + i;
          const randomId = Math.random().toString(36).substring(2, 15);
          const safeFileName = item.image.name.replace(/[^a-zA-Z0-9.-]/g, "_");
          const path = `restaurants/menu-items/${user.uid}/${timestamp}_${randomId}_${safeFileName}`;

          try {
            const result = await uploadFile(item.image, path);

            if (result && result.downloadURL) {
              imageUrl = result.downloadURL;
              imageStoragePath = path;
              console.log(
                `✅ Menu item image uploaded successfully: ${imageUrl}`
              );
            }
          } catch (uploadError) {
            console.error(
              `❌ Failed to upload menu item image for ${item.name}:`,
              uploadError
            );
            // Continue processing other menu items even if one image fails
          }
        }

        // Create the processed menu item
        processedMenuItems.push({
          id: item.id,
          name: item.name || "",
          description: item.description || "",
          price: parseFloat(item.price) || 0,
          category: item.category || "Main Course",
          image: imageUrl, // Store the download URL instead of File object
          imageStoragePath: imageStoragePath,
        });
      }

      console.log(
        "🎉 All menu items processed successfully:",
        processedMenuItems
      );
      return processedMenuItems;
    } catch (error) {
      console.error("💥 Error processing menu items:", error);
      throw new Error("Failed to process menu items. Please try again.");
    }
  };

  // Prepare opening hours data
  const prepareOpeningHours = (openingHours) => {
    console.log("🕒 Preparing opening hours:", openingHours);
    const days = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ];
    const preparedHours = {};

    days.forEach((day) => {
      if (openingHours[day]) {
        preparedHours[day] = openingHours[day].map((slot) => ({
          open: slot.open || "09:00",
          close: slot.close || "22:00",
          closed: slot.closed || false,
        }));
      }
    });

    return preparedHours;
  };

  // Handle form submission
  const onSubmit = async (data) => {
    console.log("🚀 Form submission started...");
    console.log("👤 User from Redux:", user);
    console.log("📋 Form data:", data);
    console.log("🔍 Debug cuisineType:", {
      type: typeof data.cuisineType,
      value: data.cuisineType,
      isArray: Array.isArray(data.cuisineType),
      prototype: Object.prototype.toString.call(data.cuisineType),
    });

    if (!user || !isAuthenticated) {
      console.error("❌ No user logged in - redirecting to login");
      toast.error("Please log in to add a restaurant");
      navigate("/login");
      return;
    }

    setIsLoading(true);

    try {
      // Validate required fields
      if (!data.coordinates.latitude || !data.coordinates.longitude) {
        console.error("❌ No coordinates selected");
        toast.error("Please select a location on the map");
        setIsLoading(false);
        return;
      }

      // Validate cuisineType
      if (!data.cuisineType || data.cuisineType.length === 0) {
        console.error("❌ No cuisine type selected");
        toast.error("Please select at least one cuisine type");
        setIsLoading(false);
        return;
      }

      console.log("✅ All validations passed");

      // Show loading toast
      toast.info("Adding your restaurant...");

      // Upload restaurant images to Firebase Storage
      let uploadedImages = [];
      if (data.images && data.images.length > 0) {
        console.log("📸 Starting restaurant image upload...");
        toast.info("Uploading restaurant images...");
        uploadedImages = await uploadImagesToStorage(data.images);
        console.log("✅ Restaurant image upload completed:", uploadedImages);
      } else {
        console.log("📸 No restaurant images to upload");
      }

      // Upload menu item images to Firebase Storage
      let processedMenuItems = [];
      if (data.menuItems && data.menuItems.length > 0) {
        console.log("🍽️ Starting menu item processing...");
        toast.info("Processing menu items...");
        processedMenuItems = await uploadMenuItemImages(data.menuItems);
        console.log("✅ Menu item processing completed:", processedMenuItems);
      } else {
        console.log("🍽️ No menu items to process");
        processedMenuItems = [];
      }

      // Prepare restaurant data for Firestore - FIXED cuisineType handling
      const restaurantData = {
        // Basic Info - FIXED: cuisineType is an array
        name:
          typeof data.name === "string"
            ? data.name.trim()
            : String(data.name || ""),
        description:
          typeof data.description === "string"
            ? data.description.trim()
            : String(data.description || ""),
        cuisineType: Array.isArray(data.cuisineType)
          ? data.cuisineType
              .map((item) => String(item || "").trim())
              .filter(Boolean)
          : [String(data.cuisineType || "").trim()].filter(Boolean),
        priceRange: data.priceRange || "Moderate",

        // Contact Info
        phone:
          typeof data.phone === "string"
            ? data.phone.trim()
            : String(data.phone || ""),
        email:
          typeof data.email === "string"
            ? data.email.trim()
            : String(data.email || ""),
        website: data.website
          ? typeof data.website === "string"
            ? data.website.trim()
            : String(data.website)
          : "",

        // Location
        address: {
          street: data.address?.street
            ? String(data.address.street).trim()
            : "",
          city: data.address?.city ? String(data.address.city).trim() : "",
          state: data.address?.state ? String(data.address.state).trim() : "",
          zipCode: data.address?.zipCode
            ? String(data.address.zipCode).trim()
            : "",
          country: data.address?.country
            ? String(data.address.country).trim()
            : "Nepal",
        },
        coordinates: {
          latitude: data.coordinates?.latitude || null,
          longitude: data.coordinates?.longitude || null,
        },

        // Hours
        openingHours: prepareOpeningHours(data.openingHours || {}),

        // Features - clean array
        features: (data.features || [])
          .map((f) => (typeof f === "string" ? f.trim() : String(f || "")))
          .filter((f) => f !== ""),

        // Menu - use processed menu items with uploaded images
        menuItems: processedMenuItems.filter(
          (item) => item.name && String(item.name).trim() !== ""
        ),

        // Restaurant Images - clean array
        images: uploadedImages.filter((img) => img && img.url),

        // Metadata
        ownerId: user.uid,
        ownerEmail: user.email,
        ownerName: user.displayName || "",
        status: "active",
        isVerified: false,
        averageRating: 0,
        totalReviews: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),

        // Search and Filter Fields - FIXED: Handle cuisineType array properly
        searchKeywords: [
          String(data.name || "").toLowerCase(),
          ...(Array.isArray(data.cuisineType)
            ? data.cuisineType.map((item) => String(item).toLowerCase())
            : [String(data.cuisineType || "").toLowerCase()]),
          String(data.address?.city || "").toLowerCase(),
          ...(data.features || [])
            .map((f) => String(f).toLowerCase())
            .filter((f) => f),
        ].filter((keyword) => keyword && keyword !== ""),

        priceRangeIndex: getPriceRangeIndex(data.priceRange),
      };

      // Deep clean to remove any undefined/null values
      const cleanRestaurantData = JSON.parse(JSON.stringify(restaurantData));

      console.log(
        "📦 Prepared restaurant data for Firestore:",
        cleanRestaurantData
      );

      // Add restaurant to Firestore
      console.log("🔥 Adding document to Firestore...");
      const result = await addDocument("restaurants", cleanRestaurantData);

      console.log("✅ Restaurant added successfully with ID:", result.id);

      // Show success message
      toast.success("🎉 Restaurant added successfully!");

      // Navigate to my restaurants page
      setTimeout(() => {
        navigate("/my-restaurants");
      }, 2000);
    } catch (error) {
      console.error("💥 Error adding restaurant:", error);

      // Show appropriate error message
      if (error.message.includes("images")) {
        toast.error("Failed to upload images. Please try again.");
      } else if (error.message.includes("permission")) {
        toast.error(
          "You don't have permission to add restaurants. Please contact support."
        );
      } else if (error.message.includes("quota")) {
        toast.error("Storage quota exceeded. Please try with fewer images.");
      } else if (error.message.includes("Unsupported field value")) {
        toast.error(
          "Invalid data provided. Please check all fields and try again."
        );
      } else {
        toast.error("Failed to add restaurant. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to get price range index for sorting
  const getPriceRangeIndex = (priceRange) => {
    const priceRanges = {
      "Budget Friendly": 1,
      Moderate: 2,
      Premium: 3,
      Luxury: 4,
    };
    return priceRanges[priceRange] || 2;
  };

  const renderSection = () => {
    const commonProps = {
      darkMode,
      register,
      errors,
      watch,
      setValue,
      control,
    };

    switch (activeSection) {
      case "basic":
        return <BasicInfoSection {...commonProps} />;
      case "contact":
        return <ContactInfoSection {...commonProps} />;
      case "location":
        return <LocationSection {...commonProps} />;
      case "menu":
        return <MenuSection {...commonProps} />;
      case "hours":
        return <OpeningHoursSection {...commonProps} />;
      case "features":
        return <FeaturesSection {...commonProps} />;
      case "images":
        return <ImagesSection {...commonProps} />;
      default:
        return <BasicInfoSection {...commonProps} />;
    }
  };

  return (
    <div
      className={`min-h-screen py-4 md:py-8 transition-colors ${
        darkMode ? "bg-gray-900" : "bg-gray-50"
      }`}>
      <div className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
        {/* Header with user info */}
        <motion.div
          className="text-center mb-6 md:mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}>
          <h1
            className={`text-2xl sm:text-3xl font-bold mb-2 md:mb-4 ${
              darkMode ? "text-white" : "text-gray-900"
            }`}>
            Add Your Restaurant
          </h1>
          <p
            className={`text-sm sm:text-base md:text-lg max-w-2xl mx-auto px-2 ${
              darkMode ? "text-gray-300" : "text-gray-600"
            }`}>
            Share your restaurant with food lovers and grow your business
          </p>
          {user && (
            <div
              className={`mt-2 text-xs ${
                darkMode ? "text-green-400" : "text-green-600"
              }`}>
              👋 Welcome, {user.displayName || user.email}
            </div>
          )}
        </motion.div>

        {/* Progress Steps - Mobile & Desktop */}
        <div className="mb-6 md:mb-8 px-2">
          {/* Mobile Progress (Horizontal Scroll) */}
          <div className="block md:hidden overflow-x-auto pb-2">
            <div className="flex space-x-4 min-w-max">
              {sections.map((section, index) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex flex-col items-center flex-shrink-0 ${
                    activeSection === section.id
                      ? darkMode
                        ? "text-orange-400"
                        : "text-orange-600"
                      : darkMode
                      ? "text-gray-400"
                      : "text-gray-500"
                  }`}>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                      activeSection === section.id
                        ? "bg-orange-500 text-white"
                        : darkMode
                        ? "bg-gray-700 text-gray-300"
                        : "bg-gray-300 text-gray-600"
                    }`}>
                    {index + 1}
                  </div>
                  <span className="text-xs mt-1 whitespace-nowrap">
                    {section.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Desktop Progress */}
          <div className="hidden md:flex items-center justify-between">
            {sections.map((section, index) => (
              <div key={section.id} className="flex items-center">
                <button
                  onClick={() => setActiveSection(section.id)}
                  className={`flex flex-col items-center ${
                    activeSection === section.id
                      ? darkMode
                        ? "text-orange-400"
                        : "text-orange-600"
                      : darkMode
                      ? "text-gray-400"
                      : "text-gray-500"
                  }`}>
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${
                      activeSection === section.id
                        ? "bg-orange-500 text-white"
                        : darkMode
                        ? "bg-gray-700 text-gray-300"
                        : "bg-gray-300 text-gray-600"
                    }`}>
                    {index + 1}
                  </div>
                  <span className="text-xs mt-1">{section.label}</span>
                </button>
                {index < sections.length - 1 && (
                  <div
                    className={`w-12 h-0.5 mx-2 ${
                      darkMode ? "bg-gray-600" : "bg-gray-300"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form Content */}
        <motion.div
          className={`rounded-xl md:rounded-2xl shadow-lg mx-2 md:mx-0 ${
            darkMode ? "bg-gray-800" : "bg-white"
          }`}
          key={activeSection}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}>
          <form onSubmit={handleSubmit(onSubmit)} className="p-4 sm:p-6">
            {/* Current Section Label - Mobile Only */}
            <div className="block md:hidden mb-4">
              <h2
                className={`text-lg font-semibold ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}>
                {sections.find((s) => s.id === activeSection)?.label}{" "}
                Information
              </h2>
            </div>

            {renderSection()}

            {/* Navigation Buttons */}
            <div className="flex flex-col sm:flex-row justify-between pt-6 border-t border-gray-200 dark:border-gray-700 gap-4 sm:gap-0">
              <div className="flex justify-center sm:justify-start order-2 sm:order-1">
                {activeSection !== "basic" && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrevSection}
                    className={`w-full sm:w-auto ${
                      darkMode ? "bg-gray-700 border-gray-600 text-white" : ""
                    }`}>
                    Previous
                  </Button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 order-1 sm:order-2 w-full sm:w-auto">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(-1)}
                  className={`w-full sm:w-auto ${
                    darkMode ? "bg-gray-700 border-gray-600 text-white" : ""
                  }`}>
                  Cancel
                </Button>

                {activeSection !== "images" ? (
                  <Button
                    type="button"
                    variant="primary"
                    onClick={handleNextSection}
                    className="w-full sm:w-auto">
                    Next
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={isLoading}
                    className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300">
                    {isLoading ? (
                      <motion.div
                        className="flex items-center justify-center space-x-2"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}>
                        {/* Enhanced Spinner */}
                        <motion.div
                          className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                        />
                        <span className="text-white font-medium">
                          Adding Restaurant...
                        </span>
                      </motion.div>
                    ) : (
                      <span>Add Restaurant</span>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </form>
        </motion.div>

        {/* Mobile Progress Indicator */}
        <div className="block md:hidden mt-4 px-2">
          <div
            className={`text-xs text-center ${
              darkMode ? "text-gray-400" : "text-gray-500"
            }`}>
            Step {sections.findIndex((s) => s.id === activeSection) + 1} of{" "}
            {sections.length}:{" "}
            {sections.find((s) => s.id === activeSection)?.label}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddRestaurants;
