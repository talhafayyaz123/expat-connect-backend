
import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { userFilterableFields } from "./user.costant";
import { userService } from "./user.services";
import pickValidFields from "../../utils/pickValidFields";
import { JwtPayload } from "jsonwebtoken";
import { IUser } from "./user.interface";

const createUser = catchAsync(async (req, res) => {
  if (req.body.confirm_password) {
    delete req.body.confirm_password;
  }
  
  // Proceed with creating the user in the database
  const result = await userService.createUserIntoDb(req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User Registered successfully!",
    data: result,
  });
});
const makeAdmin = catchAsync(async (req, res) => {
  const result = await userService.makeAdmin(req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "make admin successfully!",
    data: result,
  });
});



// get all user form db
const getUsers = catchAsync(async (req, res) => {
const user=req.user
  const filters = pickValidFields(req.query, userFilterableFields);
  const options = pickValidFields(req.query, ['limit', 'page', 'sortBy', 'sortOrder'])

  const result = await userService.getUsersFromDb(filters, options,user);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Users retrieve successfully!",
    data: result,
  });
});

const getActiveUsersWithIndustry = catchAsync(async (req, res) => {
  const users = await userService.getActiveUsersWithIndustry();
  console.log(users, "Zainnnnnnnnnnnnnnnn")
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Active users with industry retrieved successfully!',
    data: users,
  });
});


// get all user form db
const updateProfile = catchAsync(async (req, res) => {


  const result = await userService.updateProfile(req);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Profile updated successfully!",
    data: result,
  });
});


// *! update user role and account status
const updateUser = catchAsync(async (req, res) => {
const id = req.params.id;
  const result = await userService.updateUserIntoDb( req.body,id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User updated successfully!",
    data: result,
  });
});



// Approve a user by admin
const approveUser = catchAsync(async (req, res) => {
  const { userId } = req.params;

  const result = await userService.approveUser(userId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: result.message,
    data: result.updatedUser,
  });
});
// Approve a user by admin
const allUsers = catchAsync(async (req, res) => {
  const { userId } = req.params;
  const result = await userService.allUsers();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User updated successfully!",
    data: result,
  });
});
// const allUsers = catchAsync(async (req, res) => {
//   const result = await userService.allUsers(req.query);
//   sendResponse(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: "Users fetched successfully!",
//     data: result,
//   });
// });
const approvedMember = catchAsync(async (req, res) => {
  const { userId } = req.params;
  const result = await userService.approvedMember(userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User updated successfully!",
    data: result,
  });
});
const BlockUser = catchAsync(async (req, res) => {
  const { userId } = req.params;
  const result = await userService.BlockUser(userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "action successfully!",
    data: result,
  });
});
const deleteUser = catchAsync(async (req, res) => {
  const { userId } = req.params;
  const result = await userService.deleteUser(userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "action successfully!",
    data: result,
  });
});
const getSingleUser = catchAsync(async (req, res) => {
  const { userId } = req.params;
  const result = await userService.getSingleUser(userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "action successfully!",
    data: result,
  });
});
const contactUs = catchAsync(async (req, res) => {
  const payload=req.body
  const result = await userService.contactUs(payload);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "action successfully!",
    data: result,
  });
});

const editBioById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { bio } = req.body;
  const result = await userService.editBioUser(id, bio);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bio updated successfully!',
    data: result,
  });
});

export const userController = {
  createUser,
  getUsers,
  updateProfile,
  updateUser,
  makeAdmin,
  approveUser,
  allUsers,
  approvedMember,
  BlockUser,
  deleteUser,
  getSingleUser,
  contactUs,
  editBioById,
  getActiveUsersWithIndustry,
};
