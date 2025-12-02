import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import UploadCard from "../components/Features/Upload/UploadCard";
import { selectUser } from "../stores/slices/auth.slice";
import { Storage, Database } from "../firebase/allFirebaseMethod";

function UploadPage() {
  const user = useSelector(selectUser);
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

  // Destructure the methods from the modules
  const { uploadFile } = Storage;
  const { addDocument } = Database;

  const handleUploadSuccess = (uploadedFiles) => {
    console.log("Upload successful:", uploadedFiles);
  };

  const handleUploadError = (error) => {
    console.error("Upload error:", error);
  };

  return (
    <div className={darkMode ? "dark" : ""}>
      <UploadCard
        darkMode={darkMode}
        uploadFile={uploadFile}
        addDocument={addDocument}
        userId={user?.uid}
        userEmail={user?.email}
        onUploadSuccess={handleUploadSuccess}
        onUploadError={handleUploadError}
        maxFileSize={100 * 1024 * 1024 * 1024}
        allowedFileTypes={["image/*", "video/*"]}
      />
    </div>
  );
}

export default UploadPage;
