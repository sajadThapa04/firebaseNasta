import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { Database, Storage } from "../firebase/allFirebaseMethod";
import { selectUser } from "../stores/slices/auth.slice";
import GalleryCard from "../components/Features/Gallery/GalleryCard";
import { Modal } from "../components/Ui";
import { AnimatePresence } from "framer-motion";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// Sortable wrapper
function SortableGalleryCard({ media, onDelete, onEdit, darkMode }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: media.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <GalleryCard
        media={media}
        onDelete={onDelete}
        onEdit={onEdit}
        darkMode={darkMode}
      />
    </div>
  );
}

function Gallerypage() {
  const user = useSelector(selectUser);
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [lastVisible, setLastVisible] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [mediaToDelete, setMediaToDelete] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const { queryDocuments, updateDocument } = Database;

  // Dark mode detection
  useEffect(() => {
    const checkDarkMode = () =>
      setDarkMode(document.documentElement.classList.contains("dark"));
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (user) fetchMedia();
    else setLoading(false);
  }, [user]);

  const fetchMedia = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const {
        documents,
        lastVisible: newLastVisible,
        hasMore: more,
      } = await queryDocuments("media", {
        where: [["ownerId", "==", user.uid]],
        orderBy: [["createdAt", "desc"]],
        limit: 20,
      });

      const updatedDocs = await Promise.all(
        documents.map(async (doc, index) => {
          if (doc.order === undefined) {
            await updateDocument("media", doc.id, { order: index });
            return { ...doc, order: index };
          }
          return doc;
        })
      );

      updatedDocs.sort((a, b) => a.order - b.order);
      setMedia(updatedDocs);
      setLastVisible(newLastVisible);
      setHasMore(more);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to load media. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const loadMoreMedia = async () => {
    if (!lastVisible || !hasMore || !user) return;
    try {
      const {
        documents,
        lastVisible: newLastVisible,
        hasMore: more,
      } = await queryDocuments("media", {
        where: [["ownerId", "==", user.uid]],
        orderBy: [["createdAt", "desc"]],
        limit: 20,
        startAfter: lastVisible,
      });

      const updatedDocs = await Promise.all(
        documents.map(async (doc, index) => {
          if (doc.order === undefined) {
            await updateDocument("media", doc.id, {
              order: media.length + index,
            });
            return { ...doc, order: media.length + index };
          }
          return doc;
        })
      );

      updatedDocs.sort((a, b) => a.order - b.order);
      setMedia((prev) => [...prev, ...updatedDocs]);
      setLastVisible(newLastVisible);
      setHasMore(more);
    } catch (err) {
      console.error(err);
      setError("Failed to load more media. Please try again.");
    }
  };

  const handleDelete = (item) => {
    if (!item || !user || user.uid !== item.ownerId) {
      setError("You can only delete your own media.");
      return;
    }
    setMediaToDelete(item);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!mediaToDelete) return;
    try {
      setDeletingId(mediaToDelete.id);
      await Storage.deleteFile(mediaToDelete.storagePath);
      await Database.deleteDocument("media", mediaToDelete.id);
      setMedia((prev) => prev.filter((m) => m.id !== mediaToDelete.id));
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to delete media. Please try again.");
    } finally {
      setDeletingId(null);
      setIsDeleteModalOpen(false);
      setMediaToDelete(null);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      setMedia((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        const newItems = arrayMove(items, oldIndex, newIndex);
        newItems.forEach((item, index) =>
          updateDocument("media", item.id, { order: index })
        );
        return newItems;
      });
    }
  };

  const handleEdit = async (updatedMedia) => {
    try {
      await updateDocument("media", updatedMedia.id, {
        name: updatedMedia.name,
      });
      setMedia((prev) =>
        prev.map((m) =>
          m.id === updatedMedia.id ? { ...m, name: updatedMedia.name } : m
        )
      );
    } catch (err) {
      console.error(err);
      setError("Failed to update the file name. Please try again.");
    }
  };

  if (!user)
    return (
      <div
        className={`min-h-screen py-8 px-4 flex items-center justify-center ${
          darkMode ? "bg-gray-900" : "bg-gray-100"
        }`}
      >
        <div
          className={`text-xl ${darkMode ? "text-gray-200" : "text-gray-600"}`}
        >
          Please sign in to view your media.
        </div>
      </div>
    );

  if (loading)
    return (
      <div
        className={`min-h-screen py-8 px-4 flex items-center justify-center ${
          darkMode ? "bg-gray-900" : "bg-gray-100"
        }`}
      >
        <div
          className={`text-xl ${darkMode ? "text-gray-200" : "text-gray-600"}`}
        >
          Loading your media...
        </div>
      </div>
    );

  return (
    <div
      className={`min-h-screen py-8 px-4 transition-colors duration-300 ${
        darkMode ? "bg-gray-900" : "bg-gray-100"
      }`}
    >
      <div className="max-w-7xl mx-auto">
        <h1
          className={`text-3xl font-bold text-center mb-8 transition-colors ${
            darkMode ? "text-white" : "text-gray-800"
          }`}
        >
          Your Personal Gallery
        </h1>

        {error && (
          <div
            className={`px-4 py-3 rounded mb-6 transition-colors ${
              darkMode
                ? "bg-red-900 border-red-700 text-red-200"
                : "bg-red-100 border-red-400 text-red-700"
            }`}
          >
            {error}
          </div>
        )}

        {media.length === 0 ? (
          <div
            className={`rounded-lg shadow p-8 text-center transition-colors ${
              darkMode ? "bg-gray-800 text-gray-300" : "bg-white text-gray-600"
            }`}
          >
            You haven't uploaded any media yet.
          </div>
        ) : (
          <>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={media.map((m) => m.id)}
                strategy={rectSortingStrategy}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {media.map((item) => (
                    <SortableGalleryCard
                      key={item.id}
                      media={{
                        ...item,
                        uploadedAt: item.uploadedAt || item.createdAt,
                      }}
                      onDelete={() => handleDelete(item)}
                      onEdit={handleEdit}
                      darkMode={darkMode}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            {hasMore && (
              <div className="mt-8 flex justify-center">
                <button
                  onClick={loadMoreMedia}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200"
                >
                  Load More
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Delete"
        darkMode={darkMode}
      >
        <p className="mb-4 text-gray-700">
          Are you sure you want to delete "{mediaToDelete?.name}"?
        </p>
        <div className="flex justify-end gap-2">
          <button
            onClick={() => setIsDeleteModalOpen(false)}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={confirmDelete}
            disabled={deletingId === mediaToDelete?.id}
            className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
          >
            {deletingId === mediaToDelete?.id ? "Deleting..." : "Delete"}
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default Gallerypage;
