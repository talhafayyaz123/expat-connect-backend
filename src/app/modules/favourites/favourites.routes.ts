import express from 'express';
import { favoriteController } from './favourites.controller';
import validateRequest from '../../middlewares/validateRequest';
import { FavoritesValidation } from './favourites.validation';
import auth from '../../middlewares/auth';
import { UserRoleEnum } from '@prisma/client';

const router = express.Router();

// *! Add or remove item from the wishlist (toggle)
router.post(
  '/toggle',
  auth(UserRoleEnum.ADMIN, UserRoleEnum.USER),
  favoriteController.toggleWishlist,
);

// *! Get all wishlist items of the current logged-in user
// router.get('/',auth(), favoriteController.getUserWishlists);

// *! Get a specific wishlist item by ID
router.get('/',auth(UserRoleEnum.ADMIN, UserRoleEnum.USER), favoriteController.getWishlistById);

// *! Delete a specific wishlist item
router.delete('/:id', favoriteController.deleteWishlist);

export const favoritesRoutes = router;
