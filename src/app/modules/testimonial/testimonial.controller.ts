import httpStatus from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { testimonialServices } from './testimonial.services';


// Create a new testimonial
const createTestimonial = catchAsync(async (req, res) => {

  const result = await testimonialServices.createTestimonial(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: result.message,
    data: result.result,
  });
});

// Get all testimonials (admin or authorized user can use this)
const getAllTestimonials = catchAsync(async (req, res) => {
  const result = await testimonialServices.getAllTestimonials();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'All testimonials retrieved successfully.',
    data: result,
  });
});

// Get all testimonials by userId (for a specific user)
const getTestimonialsByUserId = catchAsync(async (req, res) => {
  const { userId } = req.params;  // User ID from the URL params
  const result = await testimonialServices.getTestimonialsByUserId(userId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `Testimonials for user ${userId} retrieved successfully.`,
    data: result,
  });
});

// Update a testimonial (Optional functionality)
const updateTestimonial = catchAsync(async (req, res) => {
  const { id } = req.params;  // Testimonial ID from the URL params
  const { content, rating } = req.body;  // New testimonial data

  const result = await testimonialServices.updateTestimonial(id, { content, rating });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Testimonial updated successfully.',
    data: result,
  });
});

// Delete a specific testimonial
const deleteTestimonial = catchAsync(async (req, res) => {
  const { id } = req.params;  // Testimonial ID from the URL params

  const result = await testimonialServices.deleteTestimonial(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Testimonial deleted successfully.',
    data: result,
  });
});

export const testimonialController = {
  createTestimonial,
  getAllTestimonials,
  getTestimonialsByUserId,
  updateTestimonial,
  deleteTestimonial,
};
