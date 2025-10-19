import httpStatus from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { lifestyleServices } from './LifeStyle.service';

import { IUser } from '../User/user.interface';

// Create a new lifestyle entry
const createLifestyle = catchAsync(async (req, res) => {
  const user = req.user as IUser;
  const result = await lifestyleServices.createLifestyle(req.body,user );

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: result.message,
    data: result.result,
  });
});

// Get all lifestyle entries
const getAllLifestyles = catchAsync(async (req, res) => {
  const result = await lifestyleServices.getAllLifestyles();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'All lifestyles retrieved successfully.',
    data: result,
  });
});

// Get a lifestyle entry by userId
const getLifestyleByUserId = catchAsync(async (req, res) => {
  const { id } = req.user;
 //const id = req.params.id;
  const result = await lifestyleServices.getLifestyleByUserId(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `Lifestyle entry for user ${id} retrieved successfully.`,
    data: result,
  });
});
const getLifestyleByUser = catchAsync(async (req, res) => {
 // const { id } = req.user;
 const id = req.params.id;
  const result = await lifestyleServices.getLifestyleByUserId(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `Lifestyle entry for user ${id} retrieved successfully.`,
    data: result,
  });
});

// Update a lifestyle entry
const updateLifestyle = catchAsync(async (req, res) => {
  const { id } = req.user;
  const result = await lifestyleServices.updateLifestyle(id, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: result.message,
    data: result.updatedLifestyle,
  });
});

// Delete a lifestyle entry
const deleteLifestyle = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await lifestyleServices.deleteLifestyle(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: result.message,
    data: result.result,
  });
});
// Delete a lifestyle entry
const getLifeStyleById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await lifestyleServices.getLifeStyleById(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    data: result,
  });
});

export const lifestyleController = {
  createLifestyle,
  getAllLifestyles,
  getLifestyleByUserId,
  updateLifestyle,
  deleteLifestyle,
  getLifeStyleById,
  getLifestyleByUser
};
