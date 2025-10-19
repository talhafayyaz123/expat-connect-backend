import { z } from 'zod';

const FavoritesSchema = z.object({
  id: z.string().optional(), // Optional field, can be a string or undefined
  userId: z.string().min(1, 'UserId is required'), // Ensure non-empty string
  buddyId: z.string().min(1, 'BuddyId is required'), // Ensure non-empty string
  createdAt: z.date(), // Ensure it's a Date object
  updatedAt: z.date(), // Ensure it's a Date object
});
export const FavoritesValidation = {
  FavoritesSchema,
};
