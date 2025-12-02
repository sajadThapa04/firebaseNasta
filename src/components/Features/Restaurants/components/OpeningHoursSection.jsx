// components/AddRestaurantSections/OpeningHoursSection.jsx
import React, { useState } from "react";
import { FiPlus, FiX, FiClock, FiCheck, FiAlertCircle } from "react-icons/fi";
import { Button } from "../../../Ui";
import { motion, AnimatePresence } from "framer-motion";

const OpeningHoursSection = ({ darkMode, watch, setValue }) => {
  const [expandedDay, setExpandedDay] = useState(null);

  const days = [
    { key: "Monday", label: "Monday", emoji: "📅" },
    { key: "Tuesday", label: "Tuesday", emoji: "📅" },
    { key: "Wednesday", label: "Wednesday", emoji: "📅" },
    { key: "Thursday", label: "Thursday", emoji: "📅" },
    { key: "Friday", label: "Friday", emoji: "🎉" },
    { key: "Saturday", label: "Saturday", emoji: "🎉" },
    { key: "Sunday", label: "Sunday", emoji: "🌅" },
  ];

  const openingHours = watch("openingHours") || {};

  // Initialize day with empty array if not exists
  const initializeDay = (day) => {
    if (!openingHours[day] || openingHours[day].length === 0) {
      setValue(`openingHours.${day}`, []);
    }
  };

  const addTimeSlot = (day) => {
    initializeDay(day);
    const currentSlots = openingHours[day] || [];

    // If all slots are closed, remove the closed state when adding a new slot
    const isCurrentlyClosed =
      currentSlots.length > 0 && currentSlots[0]?.closed;

    const newSlots = [
      ...(isCurrentlyClosed ? [] : currentSlots),
      {
        open: "09:00",
        close: "17:00",
        closed: false,
        id: Date.now() + Math.random(), // Unique ID for better animation
      },
    ];
    setValue(`openingHours.${day}`, newSlots);
  };

  const removeTimeSlot = (day, index) => {
    const currentSlots = openingHours[day] || [];
    const newSlots = currentSlots.filter((_, i) => i !== index);

    if (newSlots.length === 0) {
      // If no slots left, set as closed
      setValue(`openingHours.${day}`, [
        { open: "09:00", close: "17:00", closed: true },
      ]);
    } else {
      setValue(`openingHours.${day}`, newSlots);
    }
  };

  const updateTimeSlot = (day, index, field, value) => {
    const currentSlots = openingHours[day] || [];
    const newSlots = currentSlots.map((slot, i) =>
      i === index ? { ...slot, [field]: value } : slot
    );
    setValue(`openingHours.${day}`, newSlots);
  };

  const toggleClosed = (day) => {
    initializeDay(day);
    const currentSlots = openingHours[day] || [];
    const isCurrentlyClosed =
      currentSlots.length > 0 && currentSlots[0]?.closed;

    if (isCurrentlyClosed) {
      // Opening the restaurant - add a default time slot
      setValue(`openingHours.${day}`, [
        { open: "09:00", close: "17:00", closed: false },
      ]);
    } else {
      // Closing the restaurant - set as closed
      setValue(`openingHours.${day}`, [
        { open: "09:00", close: "17:00", closed: true },
      ]);
    }
  };

  // Validate time slot (close time should be after open time)
  const validateTimeSlot = (open, close) => {
    if (!open || !close) return true;
    return close > open;
  };

  // Get day status for summary
  const getDayStatus = (day) => {
    const daySlots = openingHours[day] || [];

    if (daySlots.length === 0) {
      return { status: "not-set", text: "Not set", color: "text-gray-500" };
    }

    if (daySlots[0]?.closed) {
      return { status: "closed", text: "Closed", color: "text-red-500" };
    }

    const slots = daySlots.filter((slot) => !slot.closed);
    if (slots.length === 0) {
      return { status: "closed", text: "Closed", color: "text-red-500" };
    }

    return {
      status: "open",
      text: `${slots.length} time slot(s)`,
      color: "text-green-500",
    };
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const dayCardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
      },
    },
  };

  const timeSlotVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 20,
      },
    },
    exit: {
      opacity: 0,
      x: 20,
      transition: {
        duration: 0.2,
      },
    },
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}>
      <motion.h2
        className={`text-xl font-semibold mb-6 ${
          darkMode ? "text-white" : "text-gray-900"
        }`}>
        Opening Hours 🕒
      </motion.h2>

      <motion.p
        className={`text-sm mb-6 ${
          darkMode ? "text-gray-400" : "text-gray-600"
        }`}>
        Set your restaurant's operating hours. You can add multiple time slots
        for days with breaks in between.
      </motion.p>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-4">
        {days.map((day) => {
          const daySlots = openingHours[day.key] || [];
          const isClosed = daySlots.length > 0 && daySlots[0]?.closed;
          const openSlots = daySlots.filter((slot) => !slot.closed);
          const dayStatus = getDayStatus(day.key);
          const isExpanded = expandedDay === day.key;

          return (
            <motion.div
              key={day.key}
              variants={dayCardVariants}
              className={`p-4 rounded-lg border transition-all ${
                darkMode
                  ? "bg-gray-800 border-gray-700 hover:border-gray-600"
                  : "bg-white border-gray-200 hover:border-gray-300"
              } ${isExpanded ? "ring-2 ring-orange-500 ring-opacity-50" : ""}`}>
              {/* Day Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{day.emoji}</span>
                  <div>
                    <label
                      className={`font-medium ${
                        darkMode ? "text-white" : "text-gray-900"
                      }`}>
                      {day.label}
                    </label>
                    <motion.p
                      className={`text-xs font-medium ${dayStatus.color}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}>
                      {dayStatus.text}
                    </motion.p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  {/* Closed Toggle */}
                  <motion.label
                    className="flex items-center space-x-2 cursor-pointer"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}>
                    <input
                      type="checkbox"
                      checked={isClosed}
                      onChange={() => {
                        toggleClosed(day.key);
                        if (isClosed) {
                          setExpandedDay(day.key); // Expand when opening
                        }
                      }}
                      className="rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                    />
                    <span
                      className={`text-sm ${
                        darkMode ? "text-gray-300" : "text-gray-700"
                      }`}>
                      Closed
                    </span>
                  </motion.label>

                  {/* Expand/Collapse Button */}
                  {!isClosed && openSlots.length > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="small"
                      onClick={() =>
                        setExpandedDay(isExpanded ? null : day.key)
                      }
                      className={
                        darkMode ? "bg-gray-700 border-gray-600 text-white" : ""
                      }>
                      {isExpanded ? "Collapse" : "Expand"}
                    </Button>
                  )}

                  {/* Add Slot Button - Only show when not closed */}
                  {!isClosed && (
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}>
                      <Button
                        type="button"
                        variant="primary"
                        size="small"
                        onClick={() => {
                          addTimeSlot(day.key);
                          setExpandedDay(day.key); // Expand when adding slot
                        }}>
                        <FiPlus className="w-3 h-3 mr-1" />
                        Add Slot
                      </Button>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Closed State */}
              {isClosed ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className={`flex items-center space-x-2 p-3 rounded-lg ${
                    darkMode
                      ? "bg-red-900/20 text-red-300"
                      : "bg-red-50 text-red-700"
                  }`}>
                  <FiAlertCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Closed all day</span>
                </motion.div>
              ) : (
                <AnimatePresence>
                  {/* No Time Slots Set */}
                  {openSlots.length === 0 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className={`text-center py-4 rounded-lg ${
                        darkMode
                          ? "bg-gray-700 text-gray-400"
                          : "bg-gray-100 text-gray-500"
                      }`}>
                      <FiClock className="mx-auto w-6 h-6 mb-2" />
                      <p className="text-sm">No opening hours set</p>
                      <p className="text-xs">
                        Add your first time slot to get started
                      </p>
                    </motion.div>
                  )}

                  {/* Time Slots */}
                  {(isExpanded || openSlots.length === 1) &&
                    openSlots.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                        <AnimatePresence>
                          {openSlots.map((slot, index) => {
                            const isValidTime = validateTimeSlot(
                              slot.open,
                              slot.close
                            );

                            return (
                              <motion.div
                                key={slot.id || index}
                                variants={timeSlotVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                className="flex items-center space-x-3">
                                <div className="flex items-center space-x-2 flex-1">
                                  {/* Open Time */}
                                  <div className="relative flex-1">
                                    <FiClock
                                      className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                                        darkMode
                                          ? "text-gray-400"
                                          : "text-gray-500"
                                      }`}
                                    />
                                    <input
                                      type="time"
                                      value={slot.open}
                                      onChange={(e) =>
                                        updateTimeSlot(
                                          day.key,
                                          index,
                                          "open",
                                          e.target.value
                                        )
                                      }
                                      className={`w-full pl-10 pr-3 py-2 rounded-lg border transition-colors ${
                                        darkMode
                                          ? "bg-gray-700 border-gray-600 text-white focus:ring-orange-500 focus:border-orange-500"
                                          : "bg-white border-gray-300 text-gray-900 focus:ring-orange-500 focus:border-orange-500"
                                      } ${
                                        !isValidTime ? "border-red-500" : ""
                                      }`}
                                    />
                                  </div>

                                  <span
                                    className={`${
                                      darkMode
                                        ? "text-gray-400"
                                        : "text-gray-500"
                                    }`}>
                                    to
                                  </span>

                                  {/* Close Time */}
                                  <div className="relative flex-1">
                                    <FiClock
                                      className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                                        darkMode
                                          ? "text-gray-400"
                                          : "text-gray-500"
                                      }`}
                                    />
                                    <input
                                      type="time"
                                      value={slot.close}
                                      onChange={(e) =>
                                        updateTimeSlot(
                                          day.key,
                                          index,
                                          "close",
                                          e.target.value
                                        )
                                      }
                                      className={`w-full pl-10 pr-3 py-2 rounded-lg border transition-colors ${
                                        darkMode
                                          ? "bg-gray-700 border-gray-600 text-white focus:ring-orange-500 focus:border-orange-500"
                                          : "bg-white border-gray-300 text-gray-900 focus:ring-orange-500 focus:border-orange-500"
                                      } ${
                                        !isValidTime ? "border-red-500" : ""
                                      }`}
                                    />
                                  </div>

                                  {/* Validation Indicator */}
                                  {isValidTime && slot.open && slot.close && (
                                    <motion.div
                                      initial={{ scale: 0 }}
                                      animate={{ scale: 1 }}
                                      className="text-green-500">
                                      <FiCheck className="w-5 h-5" />
                                    </motion.div>
                                  )}
                                </div>

                                {/* Remove Button - Show if more than one slot or validation error */}
                                {(openSlots.length > 1 || !isValidTime) && (
                                  <motion.button
                                    type="button"
                                    onClick={() =>
                                      removeTimeSlot(day.key, index)
                                    }
                                    className={`p-2 rounded-full transition-colors ${
                                      darkMode
                                        ? "text-red-400 hover:bg-red-900/20"
                                        : "text-red-600 hover:bg-red-50"
                                    }`}
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}>
                                    <FiX className="w-4 h-4" />
                                  </motion.button>
                                )}
                              </motion.div>
                            );
                          })}
                        </AnimatePresence>

                        {/* Time Validation Error */}
                        {openSlots.some(
                          (slot) => !validateTimeSlot(slot.open, slot.close)
                        ) && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`p-2 rounded-lg text-sm ${
                              darkMode
                                ? "bg-red-900/20 text-red-300"
                                : "bg-red-50 text-red-700"
                            }`}>
                            <div className="flex items-center space-x-2">
                              <FiAlertCircle className="w-4 h-4" />
                              <span>
                                Closing time must be after opening time
                              </span>
                            </div>
                          </motion.div>
                        )}
                      </motion.div>
                    )}
                </AnimatePresence>
              )}
            </motion.div>
          );
        })}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-6 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="small"
          onClick={() => {
            days.forEach((day) => {
              setValue(`openingHours.${day.key}`, [
                { open: "09:00", close: "22:00", closed: false },
              ]);
            });
          }}
          className={darkMode ? "bg-gray-700 border-gray-600 text-white" : ""}>
          Set All Days 9AM-10PM
        </Button>

        <Button
          type="button"
          variant="outline"
          size="small"
          onClick={() => {
            days.forEach((day) => {
              setValue(`openingHours.${day.key}`, [
                { open: "09:00", close: "17:00", closed: true },
              ]);
            });
          }}
          className={darkMode ? "bg-gray-700 border-gray-600 text-white" : ""}>
          Close All Days
        </Button>

        <Button
          type="button"
          variant="outline"
          size="small"
          onClick={() => setExpandedDay(null)}
          className={darkMode ? "bg-gray-700 border-gray-600 text-white" : ""}>
          Collapse All
        </Button>
      </motion.div>
    </motion.section>
  );
};

export default OpeningHoursSection;
