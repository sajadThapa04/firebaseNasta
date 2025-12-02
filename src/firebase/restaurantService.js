// src/firebase/restaurantService.js
import { httpsCallable } from 'firebase/functions';
import { functions } from './firebase';

// Initialize Cloud Functions
const createRestaurantCF = httpsCallable(functions, 'createRestaurant');
const updateRestaurantCF = httpsCallable(functions, 'updateRestaurant');
const getRestaurantCF = httpsCallable(functions, 'getRestaurant');
const getRestaurantsByOwnerCF = httpsCallable(functions, 'getRestaurantsByOwner');
const deleteRestaurantCF = httpsCallable(functions, 'deleteRestaurant');

/**
 * Convert File objects to base64 for Cloud Functions
 */
const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve({
            dataUrl: reader.result,
            type: file.type,
            name: file.name,
            size: file.size
        });
        reader.onerror = error => reject(error);
    });
};

/**
 * Create restaurant using Cloud Function 
 */
const createRestaurantWithImages = async (restaurantData, user) => {
    try {
        console.log('Starting restaurant creation via Cloud Function...');

        // Prepare image files for upload
        const imageFiles = {};

        // Convert restaurant images
        if (restaurantData.images && restaurantData.images.length > 0) {
            imageFiles.restaurantImages = await Promise.all(
                restaurantData.images.map(fileToBase64)
            );
        }

        // Convert menu item images
        if (restaurantData.menuItems && restaurantData.menuItems.length > 0) {
            const menuItemsWithImages = restaurantData.menuItems.filter(item => item.image);
            imageFiles.menuItemImages = await Promise.all(
                menuItemsWithImages.map(async (item) => ({
                    ...item,
                    imageData: await fileToBase64(item.image)
                }))
            );
        }

        // Remove File objects from data before sending to Cloud Function
        const cleanRestaurantData = {
            ...restaurantData,
            images: undefined, // Remove File objects
            menuItems: restaurantData.menuItems?.map(item => ({
                ...item,
                image: undefined // Remove File objects
            })) || []
        };

        // Call Cloud Function
        const result = await createRestaurantCF({
            restaurantData: cleanRestaurantData,
            imageFiles
        });

        console.log('Cloud Function response:', result);
        return result.data;

    } catch (error) {
        console.error('Error calling createRestaurant Cloud Function:', error);

        let errorMessage = 'Failed to create restaurant';

        if (error.code === 'unauthenticated') {
            errorMessage = 'Please log in to create a restaurant';
        } else if (error.code === 'permission-denied') {
            errorMessage = 'You do not have permission to create restaurants';
        } else if (error.code === 'invalid-argument') {
            errorMessage = 'Invalid restaurant data provided';
        } else if (error.details?.message) {
            errorMessage = error.details.message;
        } else if (error.message) {
            errorMessage = error.message;
        }

        throw new Error(errorMessage);
    }
};

/**
 * Update restaurant using Cloud Function
 */
const updateRestaurant = async (restaurantId, updates, user, newImages = {}) => {
    try {
        const imageFiles = {};

        // Convert new images if provided
        if (newImages.restaurantImages && newImages.restaurantImages.length > 0) {
            imageFiles.restaurantImages = await Promise.all(
                newImages.restaurantImages.map(fileToBase64)
            );
        }

        if (newImages.menuItemImages && newImages.menuItemImages.length > 0) {
            imageFiles.menuItemImages = await Promise.all(
                newImages.menuItemImages.map(async (item) => ({
                    ...item,
                    imageData: await fileToBase64(item.image)
                }))
            );
        }

        const result = await updateRestaurantCF({
            restaurantId,
            updates,
            imageFiles
        });

        return result.data;

    } catch (error) {
        console.error('Error calling updateRestaurant Cloud Function:', error);

        let errorMessage = 'Failed to update restaurant';

        if (error.code === 'unauthenticated') {
            errorMessage = 'Please log in to update a restaurant';
        } else if (error.code === 'permission-denied') {
            errorMessage = 'You can only update your own restaurants';
        } else if (error.code === 'not-found') {
            errorMessage = 'Restaurant not found';
        } else if (error.details?.message) {
            errorMessage = error.details.message;
        } else if (error.message) {
            errorMessage = error.message;
        }

        throw new Error(errorMessage);
    }
};

/**
 * Get restaurant by ID using Cloud Function
 */
const getRestaurant = async (restaurantId) => {
    try {
        const result = await getRestaurantCF({ restaurantId });
        return result.data;

    } catch (error) {
        console.error('Error calling getRestaurant Cloud Function:', error);

        let errorMessage = 'Failed to get restaurant';

        if (error.code === 'not-found') {
            errorMessage = 'Restaurant not found';
        } else if (error.code === 'invalid-argument') {
            errorMessage = 'Invalid restaurant ID';
        } else if (error.details?.message) {
            errorMessage = error.details.message;
        } else if (error.message) {
            errorMessage = error.message;
        }

        throw new Error(errorMessage);
    }
};

/**
 * Get restaurants by owner using Cloud Function
 */
const getRestaurantsByOwner = async (ownerId, options = {}) => {
    try {
        const result = await getRestaurantsByOwnerCF({
            ...options,
            ownerId
        });
        return result.data;

    } catch (error) {
        console.error('Error calling getRestaurantsByOwner Cloud Function:', error);

        let errorMessage = 'Failed to get restaurants';

        if (error.code === 'unauthenticated') {
            errorMessage = 'Please log in to view your restaurants';
        } else if (error.details?.message) {
            errorMessage = error.details.message;
        } else if (error.message) {
            errorMessage = error.message;
        }

        throw new Error(errorMessage);
    }
};

/**
 * Delete restaurant using Cloud Function
 */
const deleteRestaurant = async (restaurantId) => {
    try {
        const result = await deleteRestaurantCF({ restaurantId });
        return result.data;

    } catch (error) {
        console.error('Error calling deleteRestaurant Cloud Function:', error);

        let errorMessage = 'Failed to delete restaurant';

        if (error.code === 'unauthenticated') {
            errorMessage = 'Please log in to delete a restaurant';
        } else if (error.code === 'permission-denied') {
            errorMessage = 'You can only delete your own restaurants';
        } else if (error.code === 'not-found') {
            errorMessage = 'Restaurant not found';
        } else if (error.details?.message) {
            errorMessage = error.details.message;
        } else if (error.message) {
            errorMessage = error.message;
        }

        throw new Error(errorMessage);
    }
};

/**
 * Get all restaurants with filtering and pagination
 */
const getAllRestaurants = async (filters = {}, limit = 20, startAfter = null) => {
    try {
        // This would call a separate Cloud Function for public restaurant listings
        // For now, we'll implement a basic version
        const { queryDocuments } = await import('./firebaseDatabase');

        const whereConditions = [];

        // Add filters
        if (filters.cuisineType) {
            whereConditions.push(['cuisineType', '==', filters.cuisineType]);
        }

        if (filters.priceRange) {
            whereConditions.push(['priceRange', '==', filters.priceRange]);
        }

        if (filters.city) {
            whereConditions.push(['address.city', '==', filters.city]);
        }

        // Only show approved and active restaurants
        whereConditions.push(['status', '==', 'approved']);
        whereConditions.push(['isActive', '==', true]);

        const result = await queryDocuments('restaurants', {
            where: whereConditions,
            orderBy: [['createdAt', 'desc']],
            limit: limit,
            startAfter: startAfter
        });

        return result;

    } catch (error) {
        console.error('Error getting restaurants:', error);
        throw new Error('Failed to load restaurants');
    }
};

/**
 * Search restaurants by name or cuisine
 */
const searchRestaurants = async (searchTerm, filters = {}, limit = 20) => {
    try {
        // This would call a Cloud Function for search
        // For now, we'll implement a basic client-side search
        const { queryDocuments } = await import('./firebaseDatabase');

        const whereConditions = [
            ['status', '==', 'approved'],
            ['isActive', '==', true]
        ];

        // Note: This is a basic implementation
        // For production, you'd want to use Algolia or similar for search
        const restaurants = await queryDocuments('restaurants', {
            where: whereConditions,
            orderBy: [['createdAt', 'desc']],
            limit: limit
        });

        // Client-side filtering (basic)
        const searchLower = searchTerm.toLowerCase();
        const filtered = restaurants.documents.filter(restaurant =>
            restaurant.name.toLowerCase().includes(searchLower) ||
            restaurant.cuisineType.toLowerCase().includes(searchLower) ||
            restaurant.searchKeywords?.some(keyword => keyword.includes(searchLower))
        );

        return {
            documents: filtered,
            hasMore: false,
            totalCount: filtered.length
        };

    } catch (error) {
        console.error('Error searching restaurants:', error);
        throw new Error('Failed to search restaurants');
    }
};

/**
 * Toggle restaurant favorite status
 */
const toggleFavorite = async (restaurantId, userId) => {
    try {
        // This would call a Cloud Function to handle favorites
        // For now, we'll implement a basic version
        const { getDocument, updateDocument } = await import('./firebaseDatabase');

        const restaurant = await getDocument('restaurants', restaurantId);
        const userFavorites = await getDocument('userFavorites', userId);

        const currentFavorites = userFavorites?.restaurantIds || [];
        const isCurrentlyFavorited = currentFavorites.includes(restaurantId);

        let newFavorites;
        let newFavoriteCount;

        if (isCurrentlyFavorited) {
            // Remove from favorites
            newFavorites = currentFavorites.filter(id => id !== restaurantId);
            newFavoriteCount = Math.max(0, (restaurant.favoriteCount || 0) - 1);
        } else {
            // Add to favorites
            newFavorites = [...currentFavorites, restaurantId];
            newFavoriteCount = (restaurant.favoriteCount || 0) + 1;
        }

        // Update user favorites
        await updateDocument('userFavorites', userId, {
            restaurantIds: newFavorites,
            updatedAt: new Date()
        });

        // Update restaurant favorite count
        await updateDocument('restaurants', restaurantId, {
            favoriteCount: newFavoriteCount,
            updatedAt: new Date()
        });

        return {
            isFavorited: !isCurrentlyFavorited,
            favoriteCount: newFavoriteCount
        };

    } catch (error) {
        console.error('Error toggling favorite:', error);
        throw new Error('Failed to update favorites');
    }
};

/**
 * Get user's favorite restaurants
 */
const getUserFavorites = async (userId) => {
    try {
        const { getDocument, getAllDocuments } = await import('./firebaseDatabase');

        const userFavorites = await getDocument('userFavorites', userId);
        const favoriteIds = userFavorites?.restaurantIds || [];

        if (favoriteIds.length === 0) {
            return [];
        }

        // Get all favorite restaurants
        const favorites = await getAllDocuments('restaurants', {
            where: [
                ['id', 'in', favoriteIds],
                ['status', '==', 'approved'],
                ['isActive', '==', true]
            ]
        });

        return favorites;

    } catch (error) {
        console.error('Error getting user favorites:', error);
        throw new Error('Failed to load favorites');
    }
};

/**
 * Submit a review for a restaurant
 */
const submitReview = async (restaurantId, reviewData, user) => {
    try {
        // This would call a Cloud Function for reviews
        const { addDocument, updateDocument, getDocument } = await import('./firebaseDatabase');

        const review = {
            restaurantId,
            userId: user.uid,
            userEmail: user.email,
            userName: user.displayName || 'Anonymous',
            rating: reviewData.rating,
            comment: reviewData.comment,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        // Add review
        const reviewResult = await addDocument('reviews', review);

        // Update restaurant rating and review count
        const restaurant = await getDocument('restaurants', restaurantId);
        const currentReviews = await getAllDocuments('reviews', {
            where: [['restaurantId', '==', restaurantId]]
        });

        const totalRating = currentReviews.reduce((sum, rev) => sum + rev.rating, 0) + reviewData.rating;
        const averageRating = totalRating / (currentReviews.length + 1);

        await updateDocument('restaurants', restaurantId, {
            rating: parseFloat(averageRating.toFixed(1)),
            reviewCount: currentReviews.length + 1,
            updatedAt: new Date()
        });

        return {
            ...reviewResult,
            averageRating: parseFloat(averageRating.toFixed(1)),
            reviewCount: currentReviews.length + 1
        };

    } catch (error) {
        console.error('Error submitting review:', error);
        throw new Error('Failed to submit review');
    }
};

/**
 * Get reviews for a restaurant
 */
const getRestaurantReviews = async (restaurantId, limit = 10) => {
    try {
        const { queryDocuments } = await import('./firebaseDatabase');

        const result = await queryDocuments('reviews', {
            where: [['restaurantId', '==', restaurantId]],
            orderBy: [['createdAt', 'desc']],
            limit: limit
        });

        return result;

    } catch (error) {
        console.error('Error getting reviews:', error);
        throw new Error('Failed to load reviews');
    }
};

//  export everything
export {
    createRestaurantWithImages,
    updateRestaurant,
    getRestaurant,
    getRestaurantsByOwner,
    deleteRestaurant,
    getAllRestaurants,
    searchRestaurants,
    toggleFavorite,
    getUserFavorites,
    submitReview,
    getRestaurantReviews
};