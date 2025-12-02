// src/firebase/firebaseDatabase.js

import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  setDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  arrayUnion,
  arrayRemove
} from "firebase/firestore";
import { app } from "./firebase";

// Initialize Firestore
const db = getFirestore(app, "nasta");

// Custom error class for database-related errors
class DatabaseError extends Error {
  constructor(message, code = null, originalError = null) {
    super(message);
    this.name = "DatabaseError";
    this.code = code;
    this.originalError = originalError;
  }
}

// Common error messages for user-friendly feedback
const ERROR_MESSAGES = {
  "permission-denied": "You don't have permission to perform this action.",
  "not-found": "The requested document was not found.",
  unavailable: "Service is temporarily unavailable. Please try again later.",
  "failed-precondition": "Operation failed due to a precondition not being met.",
  aborted: "Operation was aborted.",
  "already-exists": "A document with this ID already exists.",
  "invalid-argument": "Invalid data provided.",
  "deadline-exceeded": "Operation timed out.",
  "resource-exhausted": "Resource limit exceeded.",
  cancelled: "Operation was cancelled.",
  "data-loss": "Data loss occurred.",
  unknown: "An unknown error occurred.",
  default: "An unexpected error occurred. Please try again."
};

/**
 * Gets user-friendly error message
 */
const getErrorMessage = error => {
  return ERROR_MESSAGES[error.code] || error.message || ERROR_MESSAGES.default;
};

/**
 * Add a new document to a collection (auto-generated ID)
 */
const addDocument = async (collectionName, data) => {
  try {
    if (!collectionName || !data) {
      throw new DatabaseError("Collection name and data are required.");
    }

    console.log("Adding document to collection:", collectionName, data);

    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    console.log("Document added successfully with ID:", docRef.id);

    return {
      id: docRef.id,
      ...data
    };
  } catch (error) {
    console.error("Error adding document:", error);
    throw new DatabaseError(getErrorMessage(error), error.code, error);
  }
};

/**
 * Set a document with a specific ID
 */
const setDocument = async (collectionName, docId, data, merge = true) => {
  try {
    if (!collectionName || !docId || !data) {
      throw new DatabaseError("Collection name, document ID, and data are required.");
    }

    console.log("Setting document:", { collectionName, docId, data, merge });

    const docRef = doc(db, collectionName, docId);

    const documentData = {
      ...data,
      updatedAt: serverTimestamp()
    };

    // Only add createdAt if not merging (creating new document)
    if (!merge) {
      documentData.createdAt = serverTimestamp();
    }

    await setDoc(docRef, documentData, { merge });

    console.log("Document set successfully");

    return {
      id: docId,
      ...documentData
    };
  } catch (error) {
    console.error("Error setting document:", error);
    throw new DatabaseError(getErrorMessage(error), error.code, error);
  }
};

/**
 * Alternative method to create user document - uses addDoc with user ID in data
 */
const createUserDocument = async userData => {
  try {
    if (!userData || !userData.uid) {
      throw new DatabaseError("User data with UID is required.");
    }

    console.log("Creating user document with data:", userData);

    const userDoc = {
      uid: userData.uid,
      email: userData.email,
      displayName: userData.displayName || "",
      userType: userData.userType || "customer",
      emailVerified: userData.emailVerified || false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    // Option 1: Use addDoc (auto ID) but include uid in data
    const docRef = await addDoc(collection(db, "users"), userDoc);

    console.log("User document created successfully with ID:", docRef.id);

    return {
      id: docRef.id,
      ...userDoc
    };
  } catch (error) {
    console.error("Error creating user document:", error);
    throw new DatabaseError(getErrorMessage(error), error.code, error);
  }
};

/**
 * Alternative method to set user document with UID as document ID
 */
const setUserDocument = async userData => {
  try {
    if (!userData || !userData.uid) {
      throw new DatabaseError("User data with UID is required.");
    }

    console.log("Setting user document with UID:", userData.uid, userData);

    const userDoc = {
      email: userData.email,
      displayName: userData.displayName || "",
      userType: userData.userType || "customer",
      emailVerified: userData.emailVerified || false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    // Use setDoc with UID as document ID
    const docRef = doc(db, "users", userData.uid);
    await setDoc(docRef, userDoc, { merge: false });

    console.log("User document set successfully with UID:", userData.uid);

    return {
      id: userData.uid,
      ...userDoc
    };
  } catch (error) {
    console.error("Error setting user document:", error);
    throw new DatabaseError(getErrorMessage(error), error.code, error);
  }
};

/**
 * Get a document by ID
 */
const getDocument = async (collectionName, docId) => {
  try {
    if (!collectionName || !docId) {
      throw new DatabaseError("Collection name and document ID are required.");
    }

    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new DatabaseError("Document not found.", "not-found");
    }

    return {
      id: docSnap.id,
      ...docSnap.data()
    };
  } catch (error) {
    if (error instanceof DatabaseError) {
      throw error;
    }
    throw new DatabaseError(getErrorMessage(error), error.code, error);
  }
};

/**
 * Update a document
 */
const updateDocument = async (collectionName, docId, updates) => {
  try {
    if (!collectionName || !docId || !updates) {
      throw new DatabaseError("Collection name, document ID, and updates are required.");
    }

    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });

    return {
      id: docId,
      ...updates
    };
  } catch (error) {
    throw new DatabaseError(getErrorMessage(error), error.code, error);
  }
};

/**
 * Delete a document
 */
const deleteDocument = async (collectionName, docId) => {
  try {
    if (!collectionName || !docId) {
      throw new DatabaseError("Collection name and document ID are required.");
    }

    const docRef = doc(db, collectionName, docId);
    await deleteDoc(docRef);

    return { success: true, id: docId };
  } catch (error) {
    throw new DatabaseError(getErrorMessage(error), error.code, error);
  }
};

/**
 * Get all documents from a collection
 */
const getAllDocuments = async (collectionName, options = {}) => {
  try {
    if (!collectionName) {
      throw new DatabaseError("Collection name is required.");
    }

    const { where: whereConditions, orderBy: orderByConditions, limit: limitCount } = options;

    let q = collection(db, collectionName);

    // Add where conditions if provided
    if (whereConditions) {
      whereConditions.forEach(([field, operator, value]) => {
        q = query(q, where(field, operator, value));
      });
    }

    // Add order by conditions if provided
    if (orderByConditions) {
      orderByConditions.forEach(([
        field, direction = "asc"
      ]) => {
        q = query(q, orderBy(field, direction));
      });
    }

    // Add limit if provided
    if (limitCount) {
      q = query(q, limit(limitCount));
    }

    const querySnapshot = await getDocs(q);
    const documents = [];

    querySnapshot.forEach(doc => {
      documents.push({
        id: doc.id,
        ...doc.data()
      });
    });

    return documents;
  } catch (error) {
    throw new DatabaseError(getErrorMessage(error), error.code, error);
  }
};

/**
 * Query documents with pagination
 */
const queryDocuments = async (collectionName, options = {}) => {
  try {
    if (!collectionName) {
      throw new DatabaseError("Collection name is required.");
    }

    const {
      where: whereConditions = [],
      orderBy: orderByConditions = [],
      limit: limitCount = 10,
      startAfter: startAfterDoc = null
    } = options;

    let q = collection(db, collectionName);

    // Add where conditions
    whereConditions.forEach(([field, operator, value]) => {
      q = query(q, where(field, operator, value));
    });

    // Add order by conditions
    orderByConditions.forEach(([
      field, direction = "asc"
    ]) => {
      q = query(q, orderBy(field, direction));
    });

    // Add pagination - handle startAfter properly
    if (startAfterDoc) {
      q = query(q, startAfter(startAfterDoc));
    }

    q = query(q, limit(limitCount));

    const querySnapshot = await getDocs(q);
    const documents = [];
    let lastVisible = null;

    querySnapshot.forEach(doc => {
      documents.push({
        id: doc.id,
        ...doc.data()
      });
      lastVisible = doc;
    });

    return {
      documents,
      lastVisible,
      hasMore: documents.length === limitCount,
      totalCount: documents.length
    };
  } catch (error) {
    console.error("Firestore query error:", error.code, error.message);

    // Handle specific index errors
    if (error.code === "failed-precondition") {
      throw new DatabaseError("Index not found. Please create the required Firestore indexes.", error.code, error);
    }

    throw new DatabaseError(getErrorMessage(error), error.code, error);
  }
};
/**
 * Add item to an array field
 */
const addToArray = async (collectionName, docId, field, items) => {
  try {
    if (!collectionName || !docId || !field || !items) {
      throw new DatabaseError("Collection name, document ID, field, and items are required.");
    }

    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, {
      [field]: arrayUnion(...(
        Array.isArray(items)
          ? items
          : [items])),
      updatedAt: serverTimestamp()
    });

    return { success: true, id: docId };
  } catch (error) {
    throw new DatabaseError(getErrorMessage(error), error.code, error);
  }
};

/**
 * Remove item from an array field
 */
const removeFromArray = async (collectionName, docId, field, items) => {
  try {
    if (!collectionName || !docId || !field || !items) {
      throw new DatabaseError("Collection name, document ID, field, and items are required.");
    }

    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, {
      [field]: arrayRemove(...(
        Array.isArray(items)
          ? items
          : [items])),
      updatedAt: serverTimestamp()
    });

    return { success: true, id: docId };
  } catch (error) {
    throw new DatabaseError(getErrorMessage(error), error.code, error);
  }
};

/**
 * Batch operations (you can expand this with actual batch operations)
 */
const batchOperations = {
  // This would be implemented with actual batch operations
  // For now, it's a placeholder structure
};

// Export everything
export {
  db,
  addDocument,
  setDocument,
  createUserDocument,
  setUserDocument,
  getDocument,
  updateDocument,
  deleteDocument,
  getAllDocuments,
  queryDocuments,
  addToArray,
  removeFromArray,
  batchOperations,
  DatabaseError,
  getErrorMessage
};