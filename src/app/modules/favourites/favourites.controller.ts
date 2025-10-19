import httpStatus from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { favoriteService } from './favourties.services';


// Add or remove an item from the wishlist (toggle)
const toggleWishlist = catchAsync(async (req, res) => {
  const { userId } = req.body; 
  const { user } = req; 
  const result = await favoriteService.toggleWishlist({ userId }, user);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: result.message,
    data: result.result,
  });
});

// Get all wishlist items of the current user
const getUserWishlists = catchAsync(async (req, res) => {
  const { user } = req;  // Current logged-in user
  const result = await favoriteService.getAllWishlists();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'All wishlist items retrieved successfully.',
    data: result,
  });
});

// Get a specific wishlist item by ID
const getWishlistById = catchAsync(async (req, res) => {
   const {id}=req.user;
  const result = await favoriteService.getWishlistById(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Wishlist item retrieved successfully.',
    data: result,
  });
});

// Delete a specific wishlist item
const deleteWishlist = catchAsync(async (req, res) => {
  const { id } = req.params;  // Wishlist item ID from the URL params

  // Call the service function to handle deletion
  const result = await favoriteService.deleteWishlist(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Wishlist item deleted successfully.',
    data: result,
  });
});

export const favoriteController = {
  toggleWishlist,
  getUserWishlists,
  getWishlistById,
  deleteWishlist,
};
