import React, { useState, useEffect } from "react";
import { getAllDocuments, updateDocument } from "../firebase/firestoreDb";

function AdminPanel() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("basic"); // For modal tabs

  // Fetch all restaurants from Firestore
  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const restaurantsData = await getAllDocuments("restaurants");
      setRestaurants(restaurantsData);
    } catch (error) {
      console.error("Error fetching restaurants:", error);
      alert("Error fetching restaurants: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  // Verify a restaurant
  const verifyRestaurant = async (restaurantId) => {
    try {
      setUpdating(true);
      await updateDocument("restaurants", restaurantId, {
        isVerified: true,
        updatedAt: new Date(),
      });

      // Update local state
      setRestaurants((prev) =>
        prev.map((rest) =>
          rest.id === restaurantId
            ? { ...rest, isVerified: true, updatedAt: new Date() }
            : rest
        )
      );

      if (selectedRestaurant?.id === restaurantId) {
        setSelectedRestaurant((prev) => ({
          ...prev,
          isVerified: true,
          updatedAt: new Date(),
        }));
      }

      alert("Restaurant verified successfully!");
    } catch (error) {
      console.error("Error verifying restaurant:", error);
      alert("Error verifying restaurant: " + error.message);
    } finally {
      setUpdating(false);
    }
  };

  // Unverify a restaurant
  const unverifyRestaurant = async (restaurantId) => {
    try {
      setUpdating(true);
      await updateDocument("restaurants", restaurantId, {
        isVerified: false,
        updatedAt: new Date(),
      });

      // Update local state
      setRestaurants((prev) =>
        prev.map((rest) =>
          rest.id === restaurantId
            ? { ...rest, isVerified: false, updatedAt: new Date() }
            : rest
        )
      );

      if (selectedRestaurant?.id === restaurantId) {
        setSelectedRestaurant((prev) => ({
          ...prev,
          isVerified: false,
          updatedAt: new Date(),
        }));
      }

      alert("Restaurant unverified successfully!");
    } catch (error) {
      console.error("Error unverifying restaurant:", error);
      alert("Error unverifying restaurant: " + error.message);
    } finally {
      setUpdating(false);
    }
  };

  // Filter and search restaurants
  const filteredRestaurants = restaurants.filter((restaurant) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "verified" && restaurant.isVerified) ||
      (filter === "unverified" && !restaurant.isVerified);

    const matchesSearch =
      restaurant.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      restaurant.ownerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      restaurant.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      restaurant.cuisineType?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Format timestamp for display
  const formatDate = (timestamp) => {
    if (!timestamp) return "N/A";
    try {
      if (timestamp.toDate) {
        return timestamp.toDate().toLocaleString();
      }
      return new Date(timestamp).toLocaleString();
    } catch (error) {
      return "Invalid Date";
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (!bytes) return "N/A";
    if (bytes < 1024) return bytes + " bytes";
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / 1048576).toFixed(1) + " MB";
  };

  // Render modal content based on active tab
  const renderModalContent = () => {
    if (!selectedRestaurant) return null;

    switch (activeTab) {
      case "basic":
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-3">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p>
                    <strong>Name:</strong> {selectedRestaurant.name}
                  </p>
                  <p>
                    <strong>Email:</strong> {selectedRestaurant.email}
                  </p>
                  <p>
                    <strong>Phone:</strong> {selectedRestaurant.phone}
                  </p>
                  <p>
                    <strong>Website:</strong>{" "}
                    {selectedRestaurant.website || "N/A"}
                  </p>
                </div>
                <div>
                  <p>
                    <strong>Cuisine Type:</strong>{" "}
                    {selectedRestaurant.cuisineType}
                  </p>
                  <p>
                    <strong>Price Range:</strong>{" "}
                    {selectedRestaurant.priceRange}
                  </p>
                  <p>
                    <strong>Capacity:</strong> {selectedRestaurant.capacity}
                  </p>
                  <p>
                    <strong>Average Rating:</strong>{" "}
                    {selectedRestaurant.averageRating || 0}
                  </p>
                </div>
              </div>
              <div className="mt-4">
                <p>
                  <strong>Description:</strong>
                </p>
                <p className="text-gray-700 bg-gray-50 p-3 rounded mt-1">
                  {selectedRestaurant.description}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-3">Owner Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <p>
                  <strong>Owner Name:</strong> {selectedRestaurant.ownerName}
                </p>
                <p>
                  <strong>Owner Email:</strong> {selectedRestaurant.ownerEmail}
                </p>
                <p>
                  <strong>Owner ID:</strong>{" "}
                  <code className="text-xs">{selectedRestaurant.ownerId}</code>
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-3">
                Status & Verification
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <p>
                  <strong>Status:</strong>
                  <span
                    className={`ml-2 px-2 py-1 rounded text-sm ${
                      selectedRestaurant.status === "active"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}>
                    {selectedRestaurant.status}
                  </span>
                </p>
                <p>
                  <strong>Verified:</strong>
                  <span
                    className={`ml-2 px-2 py-1 rounded text-sm ${
                      selectedRestaurant.isVerified
                        ? "bg-green-100 text-green-800"
                        : "bg-orange-100 text-orange-800"
                    }`}>
                    {selectedRestaurant.isVerified ? "Yes" : "No"}
                  </span>
                </p>
                <p>
                  <strong>Total Reviews:</strong>{" "}
                  {selectedRestaurant.totalReviews || 0}
                </p>
                <p>
                  <strong>Price Range Index:</strong>{" "}
                  {selectedRestaurant.priceRangeIndex || 2}
                </p>
              </div>
            </div>
          </div>
        );

      case "location":
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-3">Address</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <p>
                  <strong>Street:</strong>{" "}
                  {selectedRestaurant.address?.street || "N/A"}
                </p>
                <p>
                  <strong>City:</strong>{" "}
                  {selectedRestaurant.address?.city || "N/A"}
                </p>
                <p>
                  <strong>State:</strong>{" "}
                  {selectedRestaurant.address?.state || "N/A"}
                </p>
                <p>
                  <strong>Zip Code:</strong>{" "}
                  {selectedRestaurant.address?.zipCode || "N/A"}
                </p>
                <p>
                  <strong>Country:</strong>{" "}
                  {selectedRestaurant.address?.country || "N/A"}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-3">Coordinates</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <p>
                  <strong>Latitude:</strong>{" "}
                  {selectedRestaurant.coordinates?.latitude || "N/A"}
                </p>
                <p>
                  <strong>Longitude:</strong>{" "}
                  {selectedRestaurant.coordinates?.longitude || "N/A"}
                </p>
              </div>
            </div>

            {selectedRestaurant.searchKeywords && (
              <div>
                <h3 className="text-lg font-semibold mb-3">Search Keywords</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedRestaurant.searchKeywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case "hours":
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-3">Opening Hours</h3>
            {selectedRestaurant.openingHours &&
              Object.entries(selectedRestaurant.openingHours).map(
                ([day, slots]) => (
                  <div key={day} className="border-b pb-2">
                    <h4 className="font-medium text-gray-800">{day}</h4>
                    {slots.map((slot, index) => (
                      <div key={index} className="ml-4 text-sm text-gray-600">
                        {slot.closed ? (
                          <span className="text-red-600">Closed</span>
                        ) : (
                          <span>
                            {slot.open} - {slot.close}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )
              )}
          </div>
        );

      case "features":
        return (
          <div>
            <h3 className="text-lg font-semibold mb-3">Features & Amenities</h3>
            {selectedRestaurant.features &&
            selectedRestaurant.features.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                {selectedRestaurant.features.map((feature, index) => (
                  <div
                    key={index}
                    className="bg-green-50 border border-green-200 rounded p-2">
                    <span className="text-green-800">✓ {feature}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No features listed</p>
            )}
          </div>
        );

      case "images":
        return (
          <div>
            <h3 className="text-lg font-semibold mb-3">Restaurant Images</h3>
            {selectedRestaurant.images &&
            selectedRestaurant.images.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {selectedRestaurant.images.map((image, index) => (
                  <div
                    key={image.id}
                    className="border rounded-lg overflow-hidden">
                    <img
                      src={image.url}
                      alt={image.name}
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        e.target.src =
                          "https://via.placeholder.com/300x200?text=Image+Not+Found";
                      }}
                    />
                    <div className="p-3">
                      <p className="text-sm font-medium truncate">
                        {image.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatFileSize(image.size)}
                      </p>
                      {image.isCover && (
                        <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mt-1">
                          Cover Image
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No images uploaded</p>
            )}
          </div>
        );

      case "menu":
        return (
          <div>
            <h3 className="text-lg font-semibold mb-3">Menu Items</h3>
            {selectedRestaurant.menuItems &&
            selectedRestaurant.menuItems.length > 0 ? (
              <div className="space-y-4">
                {selectedRestaurant.menuItems.map((item, index) => (
                  <div key={item.id} className="border rounded-lg p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                      {item.image && (
                        <div className="flex-shrink-0">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-32 h-32 object-cover rounded"
                            onError={(e) => {
                              e.target.src =
                                "https://via.placeholder.com/128x128?text=No+Image";
                            }}
                          />
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <h4 className="text-lg font-semibold">{item.name}</h4>
                          <span className="text-lg font-bold text-green-600">
                            Rs. {item.price}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          Category: {item.category}
                        </p>
                        <p className="text-gray-700">{item.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No menu items added</p>
            )}
          </div>
        );

      case "timestamps":
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-3">Timestamps</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p>
                  <strong>Created:</strong>
                </p>
                <p className="text-gray-700">
                  {formatDate(selectedRestaurant.createdAt)}
                </p>
              </div>
              <div>
                <p>
                  <strong>Updated:</strong>
                </p>
                <p className="text-gray-700">
                  {formatDate(selectedRestaurant.updatedAt)}
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading restaurants...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Restaurant Admin Panel</h1>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Total Restaurants</h3>
          <p className="text-2xl">{restaurants.length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Verified</h3>
          <p className="text-2xl text-green-600">
            {restaurants.filter((r) => r.isVerified).length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Pending</h3>
          <p className="text-2xl text-orange-600">
            {restaurants.filter((r) => !r.isVerified).length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Active</h3>
          <p className="text-2xl text-blue-600">
            {restaurants.filter((r) => r.status === "active").length}
          </p>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by name, owner, email, or cuisine..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="p-2 border border-gray-300 rounded">
              <option value="all">All Restaurants</option>
              <option value="verified">Verified Only</option>
              <option value="unverified">Pending Verification</option>
            </select>
            <button
              onClick={fetchRestaurants}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Restaurants List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Restaurant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Owner
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cuisine
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Verification
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRestaurants.map((restaurant) => (
                <tr
                  key={restaurant.id}
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => {
                    setSelectedRestaurant(restaurant);
                    setActiveTab("basic");
                  }}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {restaurant.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {restaurant.email}
                    </div>
                    <div className="text-xs text-gray-400">
                      {restaurant.images?.length || 0} images,{" "}
                      {restaurant.menuItems?.length || 0} menu items
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {restaurant.ownerName}
                    </div>
                    <div className="text-sm text-gray-500">
                      {restaurant.ownerEmail}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 max-w-xs truncate">
                      {restaurant.cuisineType}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        restaurant.status === "active"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}>
                      {restaurant.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        restaurant.isVerified
                          ? "bg-green-100 text-green-800"
                          : "bg-orange-100 text-orange-800"
                      }`}>
                      {restaurant.isVerified ? "Verified" : "Pending"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {!restaurant.isVerified ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          verifyRestaurant(restaurant.id);
                        }}
                        disabled={updating}
                        className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600 disabled:opacity-50">
                        {updating ? "Verifying..." : "Verify"}
                      </button>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          unverifyRestaurant(restaurant.id);
                        }}
                        disabled={updating}
                        className="bg-orange-500 text-white px-3 py-1 rounded text-sm hover:bg-orange-600 disabled:opacity-50">
                        {updating ? "Updating..." : "Unverify"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredRestaurants.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No restaurants found matching your criteria.
          </div>
        )}
      </div>

      {/* Restaurant Detail Modal */}
      {selectedRestaurant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[95vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">
                  {selectedRestaurant.name}
                </h2>
                <button
                  onClick={() => setSelectedRestaurant(null)}
                  className="text-gray-500 hover:text-gray-700 text-2xl">
                  ✕
                </button>
              </div>

              {/* Tabs */}
              <div className="border-b border-gray-200 mb-6">
                <nav className="-mb-px flex space-x-8 overflow-x-auto">
                  {[
                    { id: "basic", label: "Basic Info" },
                    { id: "location", label: "Location" },
                    { id: "hours", label: "Opening Hours" },
                    { id: "features", label: "Features" },
                    {
                      id: "images",
                      label: `Images (${
                        selectedRestaurant.images?.length || 0
                      })`,
                    },
                    {
                      id: "menu",
                      label: `Menu (${
                        selectedRestaurant.menuItems?.length || 0
                      })`,
                    },
                    { id: "timestamps", label: "Timestamps" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                        activeTab === tab.id
                          ? "border-blue-500 text-blue-600"
                          : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                      }`}>
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>

              {/* Tab Content */}
              <div className="min-h-[400px]">{renderModalContent()}</div>

              {/* Action Buttons */}
              <div className="flex gap-4 mt-6 pt-4 border-t">
                {!selectedRestaurant.isVerified ? (
                  <button
                    onClick={() => verifyRestaurant(selectedRestaurant.id)}
                    disabled={updating}
                    className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50">
                    {updating ? "Verifying..." : "Verify Restaurant"}
                  </button>
                ) : (
                  <button
                    onClick={() => unverifyRestaurant(selectedRestaurant.id)}
                    disabled={updating}
                    className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 disabled:opacity-50">
                    {updating ? "Updating..." : "Unverify Restaurant"}
                  </button>
                )}
                <button
                  onClick={() => setSelectedRestaurant(null)}
                  className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPanel;
