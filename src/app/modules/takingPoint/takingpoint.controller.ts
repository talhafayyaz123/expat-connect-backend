import httpStatus from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { takingPointServices } from './takingpoint.services';

// Create a new taking point record
const createTakingPoints = catchAsync(async (req, res) => {
  const result = await takingPointServices.createTakingPoints(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: result.message,
    data: result.result,
  });
});

// Get all taking point records (admin or authorized user can use this)
const getAllTakingPoints = catchAsync(async (req, res) => {
  const result = await takingPointServices.getAllTakingPoints();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'All taking points retrieved successfully.',
    data: result,
  });
});

// Get all taking point records by userId (for a specific user)
const getTakingPointsByUserId = catchAsync(async (req, res) => {
  const { id } = req.user; // User ID from the URL params

  const result = await takingPointServices.getTakingPointsByUserId(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `Taking points for user ${id} retrieved successfully.`,
    data: result,
  });
});
const getTakingPointsById = catchAsync(async (req, res) => {
  const { id } = req.params; // User ID from the URL params
 
  const result = await takingPointServices.getTakingPointsByUserId(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `Taking points for user ${id} retrieved successfully.`,
    data: result,
  });
});

// Optional: Update a taking point record (if needed)
const updateTakingPoints = catchAsync(async (req, res) => {
  const { id } = req.params; // TakingPoints ID from the URL params

  const result = await takingPointServices.updateTakingPoints(id, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Taking point updated successfully.',
    data: result,
  });
});
const deleteTakingPoints = catchAsync(async (req, res) => {
  const { id } = req.params; // TakingPoints ID from the URL params

  const result = await takingPointServices.deleteTakingPoints(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Taking point deleted successfully.',
    data: result,
  });
});

export const takingPointsController = {
  createTakingPoints,
  getAllTakingPoints,
  getTakingPointsByUserId,
  updateTakingPoints,
  deleteTakingPoints,
  getTakingPointsById
};
