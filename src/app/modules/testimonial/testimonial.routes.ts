import express from 'express';
import { testimonialController } from './testimonial.controller'; // Adjust path as necessary
import validateRequest from '../../middlewares/validateRequest';
import { testimonialSchema } from './testimonial.validation';

const router = express.Router();

// Route to create a new testimonial
router.post(
  '/create',
  validateRequest(testimonialSchema.testimonialValidationSchema),
  testimonialController.createTestimonial,
);

// Route to get all testimonials (for admin or authorized users)
router.get('/', testimonialController.getAllTestimonials);

// Route to get testimonials by a specific userId
router.get('/:userId', testimonialController.getTestimonialsByUserId);

// Route to update a testimonial (Optional functionality)
router.put('/:id', testimonialController.updateTestimonial);

// Route to delete a testimonial (Optional functionality)
router.delete('/:id', testimonialController.deleteTestimonial);

export const testimonialRoutes = router;
