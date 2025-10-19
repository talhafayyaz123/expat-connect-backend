import httpStatus from 'http-status';
import prisma from '../../utils/prisma';
import AppError from '../../errors/AppError';
import { Testimonial } from './testimonial.interface';

// Create a new testimonial
const createTestimonial = async (payload: Testimonial) => {
  // Check if the target user exists
  const isUserExist = await prisma.user.findUnique({
    where: {
      id: payload.userId,
    },
  });

  if (!isUserExist) throw new AppError(httpStatus.NOT_FOUND, 'User not found');

  // Create a new testimonial
  const result = await prisma.testimonial.create({
    data: {
      userId: payload.userId, // The ID of the user submitting the testimonial
      content: payload.content, // Content of the testimonial
      rating: payload.rating, // Rating (1-5 scale or your chosen scale)
    },
  });

  return { result, message: 'Testimonial added successfully.' };
};

// Get all testimonials (Optional - admin or anyone who has access to all)
const getAllTestimonials = async () => {
  const testimonials = await prisma.testimonial.findMany({
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
        },
      }, // Include related user info in each testimonial
    },
  });

  return testimonials;
};

// Get testimonials by userId (all testimonials for a specific user)
const getTestimonialsByUserId = async (userId: string) => {
  const testimonials = await prisma.testimonial.findMany({
    where: { userId },
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });

  if (testimonials.length === 0) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      'No testimonials found for this user',
    );
  }

  return testimonials;
};

// Update a testimonial by its ID
const updateTestimonial = async (
  testimonialId: string,
  payload: { content?: string; rating?: number },
) => {
  // Check if the testimonial exists
  const existingTestimonial = await prisma.testimonial.findUnique({
    where: {
      id: testimonialId,
    },
  });

  if (!existingTestimonial) {
    throw new AppError(httpStatus.NOT_FOUND, 'Testimonial not found');
  }

  // Update the testimonial
  const updatedTestimonial = await prisma.testimonial.update({
    where: { id: testimonialId },
    data: {
      ...payload,
    },
  });

  return { updatedTestimonial, message: 'Testimonial updated successfully.' };
};

// Delete a testimonial by its ID
const deleteTestimonial = async (testimonialId: string) => {
  // Check if the testimonial exists
  const existingTestimonial = await prisma.testimonial.findUnique({
    where: {
      id: testimonialId,
    },
  });

  if (!existingTestimonial) {
    throw new AppError(httpStatus.NOT_FOUND, 'Testimonial not found');
  }

  // Delete the testimonial
  const result = await prisma.testimonial.delete({
    where: {
      id: testimonialId,
    },
  });

  return { result, message: 'Testimonial deleted successfully.' };
};

export const testimonialServices = {
  createTestimonial,
  getAllTestimonials,
  getTestimonialsByUserId,
  updateTestimonial,
  deleteTestimonial,
};
