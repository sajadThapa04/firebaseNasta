import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Lottie from "react-lottie";
import uploadAnimation from "../../../assets/upload.json";
import albumAnimation from "../../../assets/album.json";
import shareAnimation from "../../../assets/share.json";
import organizeAnimation from "../../../assets/organise.json";
import premiumAnimation from "../../../assets/premium.json";
import privacyAnimation from "../../../assets/privacy.json";

function ServiceSection() {
  const [darkMode, setDarkMode] = useState(false);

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

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        damping: 12,
        stiffness: 100,
      },
    },
  };

  // Lottie animation options
  const defaultOptions = {
    loop: true,
    autoplay: true,
    rendererSettings: {
      preserveAspectRatio: "xMidYMid slice",
    },
  };

  const services = [
    {
      id: 1,
      title: "Effortless Upload",
      description:
        "Upload your photos with our intuitive drag-and-drop interface. No technical skills required.",
      animation: uploadAnimation,
    },
    {
      id: 2,
      title: "Digital Albums",
      description:
        "Organize your memories into beautiful digital albums that preserve your special moments forever.",
      animation: albumAnimation,
    },
    {
      id: 3,
      title: "Easy Sharing",
      description:
        "Share your albums with friends and family through secure links. No complicated permissions needed.",
      animation: shareAnimation,
    },
    {
      id: 4,
      title: "Smart Organization",
      description:
        "Automatically organize your photos by date, location, or custom tags for easy browsing.",
      animation: organizeAnimation,
    },
    {
      id: 5,
      title: "Premium Experience",
      description:
        "Enjoy a clean, ad-free interface designed specifically for showcasing your photography.",
      animation: premiumAnimation,
    },
    {
      id: 6,
      title: "Complete Privacy",
      description:
        "Your photos remain private. You control exactly who can view and download your memories.",
      animation: privacyAnimation,
    },
  ];

  return (
    <section className={`py-20 ${darkMode ? "bg-gray-900" : "bg-gray-50"}`}>
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <h2
            className={`text-3xl md:text-4xl font-bold mb-4 ${
              darkMode ? "text-white" : "text-gray-800"
            }`}
          >
            Your Digital Memory Keeper
          </h2>
          <p
            className={`text-lg max-w-2xl mx-auto ${
              darkMode ? "text-gray-300" : "text-gray-600"
            }`}
          >
            Preserve, organize, and share your precious memories with our
            premium platform designed for individuals who value quality and
            simplicity.
          </p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {services.map((service) => (
            <motion.div
              key={service.id}
              className={`p-6 rounded-xl shadow-md transition-all duration-300 flex flex-col items-center text-center ${
                darkMode
                  ? "bg-gray-800 hover:bg-gray-750"
                  : "bg-white hover:bg-gray-50"
              }`}
              variants={itemVariants}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
            >
              <div className="w-32 h-32 mb-4">
                <Lottie
                  options={{
                    ...defaultOptions,
                    animationData: service.animation,
                  }}
                  height={128}
                  width={128}
                />
              </div>
              <h3
                className={`text-xl font-semibold mb-2 ${
                  darkMode ? "text-white" : "text-gray-800"
                }`}
              >
                {service.title}
              </h3>
              <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
                {service.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          viewport={{ once: true }}
        >
          <motion.button
            className={`px-8 py-3 font-semibold rounded-lg shadow-md ${
              darkMode
                ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                : "bg-indigo-600 hover:bg-indigo-700 text-white"
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
          >
            Start Preserving Memories
          </motion.button>
          <p className={`mt-4 ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
            Join thousands of users who trust us with their precious memories
          </p>
        </motion.div>
      </div>
    </section>
  );
}

export default ServiceSection;
