import { z } from 'zod';

// Define the Zod schema for the Testimonial interface
const testimonialValidationSchema = z.object({
  id: z.string().optional(), // ID is optional, if present, it should be a string
  userId: z.string().min(1, 'User ID is required'), // userId should be a non-empty string
  content: z.string().min(1, 'Content is required'), // content should be a non-empty string
  rating: z
    .number()
    .int()
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating must be at most 5')
});

// You can use the schema to validate data
export const testimonialSchema = {
  testimonialValidationSchema,
};
