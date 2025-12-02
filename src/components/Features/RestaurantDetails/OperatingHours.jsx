import React from "react";
import { motion } from "framer-motion";
import { FiClock, FiChevronDown, FiChevronUp } from "react-icons/fi";

function OperatingHours({ restaurant, darkMode }) {
  // Convert 24-hour time to 12-hour AM/PM format
  const convertTo12Hour = (time24) => {
    if (!time24) return "";

    // Handle cases where time might already be in 12-hour format
    if (
      time24.includes("AM") ||
      time24.includes("PM") ||
      time24.includes("am") ||
      time24.includes("pm")
    ) {
      return time24; // Return as is if already in 12-hour format
    }

    try {
      // Split hours and minutes
      const [hours, minutes] = time24.split(":");
      const hourInt = parseInt(hours, 10);
      const minuteInt = parseInt(minutes, 10);

      // Determine AM/PM
      const period = hourInt >= 12 ? "PM" : "AM";

      // Convert to 12-hour format
      const hour12 = hourInt % 12 || 12; // Convert 0, 12, 13, etc. to 12, 1, 1, etc.

      // Format with leading zero for minutes if needed
      const formattedMinutes = minuteInt < 10 ? `0${minuteInt}` : minuteInt;

      return `${hour12}:${formattedMinutes} ${period}`;
    } catch (error) {
      console.warn("Error converting time:", time24, error);
      return time24; // Return original if conversion fails
    }
  };

  const formatOperatingHours = (openingHours) => {
    if (!openingHours) return null;

    const days = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ];

    return days.map((day) => {
      const hours = openingHours[day];
      if (!hours || !Array.isArray(hours) || hours.length === 0) {
        return {
          day,
          timeSlots: [],
          display: "Closed",
          isClosed: true,
          hasMultipleSlots: false,
        };
      }

      const timeSlots = hours.map((slot, index) => {
        if (slot.closed) {
          return { display: "Closed", isClosed: true };
        }

        const openTime = convertTo12Hour(slot.open);
        const closeTime = convertTo12Hour(slot.close);

        return {
          display: `${openTime} - ${closeTime}`,
          isClosed: false,
          openTime,
          closeTime,
          rawOpen: slot.open,
          rawClose: slot.close,
        };
      });

      const hasMultipleSlots = timeSlots.length > 1;
      const display = hasMultipleSlots
        ? `${timeSlots.length} time slots`
        : timeSlots[0]?.display || "Closed";

      return {
        day,
        timeSlots,
        display,
        isClosed: timeSlots.every((slot) => slot.isClosed),
        hasMultipleSlots,
        isOpenToday: false, // Will be calculated later
      };
    });
  };

  const operatingHours = formatOperatingHours(restaurant.openingHours);
  const [expandedDay, setExpandedDay] = React.useState(null);

  if (!operatingHours) {
    return null;
  }

  // Get current day to highlight and check if open
  const getCurrentDayInfo = () => {
    const days = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const currentDayName = days[new Date().getDay()];
    const currentTime = new Date();
    const currentHours = currentTime.getHours();
    const currentMinutes = currentTime.getMinutes();
    const currentTimeInMinutes = currentHours * 60 + currentMinutes;

    // Check if restaurant is currently open
    const todayHours = operatingHours.find((day) => day.day === currentDayName);
    let isOpenNow = false;

    if (todayHours && !todayHours.isClosed) {
      isOpenNow = todayHours.timeSlots.some((slot) => {
        if (slot.isClosed) return false;

        const [openHours, openMinutes] = slot.rawOpen.split(":").map(Number);
        const [closeHours, closeMinutes] = slot.rawClose.split(":").map(Number);

        const openTimeInMinutes = openHours * 60 + openMinutes;
        const closeTimeInMinutes = closeHours * 60 + closeMinutes;

        return (
          currentTimeInMinutes >= openTimeInMinutes &&
          currentTimeInMinutes <= closeTimeInMinutes
        );
      });
    }

    return { currentDayName, isOpenNow };
  };

  const { currentDayName, isOpenNow } = getCurrentDayInfo();

  const toggleExpand = (day) => {
    setExpandedDay(expandedDay === day ? null : day);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 }}
      className={`rounded-2xl shadow-lg p-6 ${
        darkMode ? "bg-gray-800" : "bg-white"
      }`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <FiClock
            className={`w-5 h-5 ${
              darkMode ? "text-orange-400" : "text-orange-500"
            }`}
          />
          <h3
            className={`text-xl font-semibold ${
              darkMode ? "text-white" : "text-gray-900"
            }`}>
            Operating Hours
          </h3>
        </div>
        <div
          className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${
            isOpenNow
              ? darkMode
                ? "bg-green-500/20 text-green-400 border border-green-500/30"
                : "bg-green-100 text-green-700 border border-green-200"
              : darkMode
              ? "bg-red-500/20 text-red-400 border border-red-500/30"
              : "bg-red-100 text-red-700 border border-red-200"
          }`}>
          <div
            className={`w-2 h-2 rounded-full ${
              isOpenNow ? "bg-green-500" : "bg-red-500"
            }`}></div>
          <span>{isOpenNow ? "Open now" : "Closed now"}</span>
        </div>
      </div>

      <div className="space-y-2">
        {operatingHours.map(
          ({ day, timeSlots, display, isClosed, hasMultipleSlots }) => {
            const isToday = day === currentDayName;
            const isExpanded = expandedDay === day;

            return (
              <div
                key={day}
                className={`rounded-lg transition-all duration-200 ${
                  isToday
                    ? darkMode
                      ? "bg-orange-500/20 border border-orange-500/30"
                      : "bg-orange-100 border border-orange-200"
                    : darkMode
                    ? "bg-gray-700/50 hover:bg-gray-700"
                    : "bg-gray-50 hover:bg-gray-100"
                } ${hasMultipleSlots ? "cursor-pointer" : ""}`}
                onClick={
                  hasMultipleSlots ? () => toggleExpand(day) : undefined
                }>
                <div className="flex justify-between items-center p-3">
                  <div className="flex items-center space-x-3">
                    <span
                      className={`font-medium ${
                        isToday
                          ? darkMode
                            ? "text-orange-300"
                            : "text-orange-700"
                          : darkMode
                          ? "text-gray-300"
                          : "text-gray-600"
                      }`}>
                      {day}
                    </span>
                    {isToday && (
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          darkMode
                            ? "bg-orange-500 text-white"
                            : "bg-orange-500 text-white"
                        }`}>
                        Today
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-3">
                    <span
                      className={`font-semibold text-right ${
                        isClosed
                          ? darkMode
                            ? "text-red-400"
                            : "text-red-500"
                          : isToday
                          ? darkMode
                            ? "text-orange-300"
                            : "text-orange-600"
                          : darkMode
                          ? "text-green-400"
                          : "text-green-600"
                      }`}>
                      {display}
                    </span>

                    {hasMultipleSlots && (
                      <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.2 }}>
                        <FiChevronDown
                          className={`w-4 h-4 ${
                            darkMode ? "text-gray-400" : "text-gray-500"
                          }`}
                        />
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* Expanded time slots */}
                {isExpanded && hasMultipleSlots && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="px-3 pb-3 border-t border-gray-200 dark:border-gray-600">
                    <div className="pt-3 space-y-2">
                      {timeSlots.map((slot, index) => (
                        <div
                          key={index}
                          className={`flex justify-between items-center p-2 rounded ${
                            darkMode ? "bg-gray-600" : "bg-white"
                          }`}>
                          <span
                            className={`text-sm ${
                              darkMode ? "text-gray-300" : "text-gray-600"
                            }`}>
                            Slot {index + 1}
                          </span>
                          <span
                            className={`font-medium ${
                              slot.isClosed
                                ? darkMode
                                  ? "text-red-400"
                                  : "text-red-500"
                                : darkMode
                                ? "text-green-400"
                                : "text-green-600"
                            }`}>
                            {slot.display}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            );
          }
        )}
      </div>

      {/* Additional Info */}
      <div
        className={`mt-6 pt-4 border-t ${
          darkMode ? "border-gray-700" : "border-gray-200"
        }`}>
        <div
          className={`text-sm text-center ${
            darkMode ? "text-gray-400" : "text-gray-500"
          }`}>
          <div className="flex items-center justify-center space-x-2">
            <FiClock className="w-4 h-4" />
            <span>All times are in local time</span>
          </div>
          <div className="text-xs mt-1">
            {operatingHours.some((day) => day.hasMultipleSlots) &&
              "Click on days with multiple slots to see all time periods"}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default OperatingHours;
