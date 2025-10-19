import { userSearchAbleFields } from './user.costant';
import config from '../../../config';
import httpStatus from 'http-status';
import prisma from '../../utils/prisma';
import { Prisma, User, UserRoleEnum, UserStatus } from '@prisma/client';
import AppError from '../../errors/AppError';
import * as bcrypt from 'bcrypt';
import { IUser, IUserFilterRequest } from './user.interface';
import { IPaginationOptions } from '../../interface/pagination.type';
import { calculatePagination } from '../../utils/calculatePagination';
import { Request } from 'express';
import { fileUploader } from '../../helpers/fileuploader';
import { JwtPayload } from 'jsonwebtoken';
import { calculateAge } from '../../utils/updateAge';
import contactUsEmail from '../../utils/contactUs';
// // Create a new user in the database.
// const createUserIntoDb = async (payload: User) => {
//   const existingUser = await prisma.user.findFirst({
//     where: { email: payload.email },
//   });

//   if (existingUser) {
//     if (existingUser.isPayment) {
//       throw new AppError(
//         400,
//         `User with email ${payload.email} already exists and has completed payment.`,
//       );
//     }

//     // If payment is false, update the existing user and proceed
//     const hashedPassword: string = await bcrypt.hash(
//       payload.password,
//       Number(config.bcrypt_salt_rounds),
//     );

//     const updatedUser = await prisma.user.update({
//       where: { id: existingUser.id },
//       data: { ...payload, password: hashedPassword },
//       select: {
//         id: true,
//         firstName: true,
//         lastName: true,
//         email: true,
//         role: true,
//         createdAt: true,
//         updatedAt: true,
//       },
//     });

//     return updatedUser;
//   }

//   // If no existing user, create a new one
//   const hashedPassword: string = await bcrypt.hash(
//     payload.password,
//     Number(config.bcrypt_salt_rounds),
//   );

//   const newUser = await prisma.user.create({
//     data: { ...payload, password: hashedPassword },
//     select: {
//       id: true,
//       firstName: true,
//       lastName: true,
//       email: true,
//       role: true,
//       createdAt: true,
//       updatedAt: true,
//     },
//   });

//   return newUser;
// };

const createUserIntoDb = async (payload: User) => {
  // Check if user already exists
  const existingUser = await prisma.user.findFirst({
    where: { email: payload.email },
  });

  if (existingUser) {
    if (existingUser.isPayment) {
      throw new AppError(
        409,
        `User with email ${payload.email} already exists and has completed payment.`
      );
    } else {
      throw new AppError(
        402,
        `User with email ${payload.email} already exists but payment is pending.`
      );
    }
  }

  // If no existing user, create a new one
  const hashedPassword: string = await bcrypt.hash(
    payload.password,
    Number(config.bcrypt_salt_rounds),
  );

  const newUser = await prisma.user.create({
    data: { ...payload, password: hashedPassword },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return newUser;
};

const getUsersFromDb = async (
  params: IUserFilterRequest,
  options: IPaginationOptions,
  user: JwtPayload,
) => {
  const { page, limit, skip } = calculatePagination(options);
  const { searchTerm, startTravel, endTravel, fromAge, toAge, gender, memberSeeking, ...filterData } = params;
  console.log(params,"ZainNNNnnnnnnnn")

  const andConditions: Prisma.UserWhereInput[] = [
    { status: UserStatus.ACTIVE },
    { isDeleted: false },
    { summitVerify: true },
    { NOT: { id: user.id } }, // Exclude current user
  ];

  let genderArray: string[] = [];

  if (gender && gender !== '') {
    genderArray = gender.split(',').map((gndr: string) => gndr.trim());
    andConditions.push({
      gender: { in: genderArray },
    });
  }
  let genderSeekingArray: string[] = [];
  if (memberSeeking && memberSeeking != "") {
    genderSeekingArray = memberSeeking.split(",").map((seeking: string) => seeking.trim());
    andConditions.push({
      memberSeeking: { in: genderSeekingArray },
    });
  }
  

  // Generic search (text fields like name, email)
  if (searchTerm) {
    andConditions.push({
      OR: userSearchAbleFields.map(field => ({
        [field]: {
          contains: searchTerm,
          mode: "insensitive",
        },
      })),
    });
  }

  // Filters for specific fields
  Object.keys(filterData).forEach(key => {
    const value = filterData[key];
    if (value) {
      if (key === "monthlyBudget") {
        andConditions.push({
          lifestyle: { monthlyBudget: { lte: Number(value) } },
        });
      } else if (key === "age") {
        andConditions.push({ age: Number(value) });
      } else if (key === "travelType") {
        andConditions.push({
          destination: {
            some: { travelType: { equals: value, mode: "insensitive" } },
          },
        });
        } else if (key === "destinationCountry") {
        andConditions.push({
          country: { equals: value, mode: "insensitive" }
        });
      } else if (key === "industry") {
        andConditions.push({
          lifestyle: { industry: { equals: value, mode: "insensitive" } },
        });
      } else if (key === "haveRoom") {
        andConditions.push({ haveRoom: value == "true" });
      } else if (key === "summitVerify") {
        andConditions.push({ summitVerify: value == "true" });
      } else {
        andConditions.push({ [key]: { equals: value, mode: "insensitive" } });
      }
    }
  });

  // Age range filter
  if (fromAge) {
    andConditions.push({ age: { gte: Number(fromAge) } });
  }

  if (toAge) {
    andConditions.push({ age: { lte: Number(toAge) } });
  }

  // Travel date range filter
  if (startTravel || endTravel) {
    andConditions.push({
      destination: {
        some: {
          TravelBegins: {
            gte: startTravel ? new Date(startTravel) : undefined,
            lte: endTravel ? new Date(endTravel) : undefined,
          },
        },
      },
    });
  }

  // Final where condition
  const whereConditions: Prisma.UserWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  // Query users
  const result = await prisma.user.findMany({
    where: whereConditions,
    skip,
    take: limit,
    orderBy:
      options.sortBy && options.sortOrder
        ? { [options.sortBy]: options.sortOrder }
        : { createdAt: "desc" },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      gender: true,
      memberSeeking: true,
      summitMember: true,
      summitVerify: true,
      dob: true,
      zodiac: true,
      age: true,
      city: true,
      country: true,
      phoneNumber: true,
      isDeleted: true,
      haveRoom: true,
      state: true,
      profileImage: true,
      role: true,
      status: true,
      destination: {
        select: {
          destinationCountry: true,
          destinationCity: true,
          travelType: true,
          TravelBegins: true,
        },
      },
      lifestyle: {
        select: {
          monthlyBudget: true,
          maritalStatus: true,
          industry: true,
        },
      },
    },
  });

  const total = await prisma.user.count({
    where: whereConditions,
  });

  return {
    meta: { page, limit, total },
    data: result,
  };
};





const getActiveUsersWithIndustry = async () => {
  const users = await prisma.user.findMany({
    where: {
      status: 'ACTIVE',
      isDeleted: false,
      summitVerify: true,
      lifestyle: {
        AND: [
          {
            industry: {
              not: '',
            },
          },
          {
            industry: {
              not: null,
            },
          },
        ],
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      status: true,
      lifestyle: {
        select: {
          industry: true,
        },
      },
      // ...add more fields as needed
    },
  });

  return users;
};


// update profile by user won profile uisng token or email and id
const updateProfile = async (req: Request) => {
  const user = req.user as IUser;

  const userInfo = await prisma.user.findUnique({
    where: {
      email: user.email,
      id: user.id,
    },
  });

  if (!userInfo) {
    throw new AppError(404, 'User not found');
  }
  const file = req.file;
  const data = req.body.data;
  let payload;
  if (data) {
    payload = JSON.parse(data);
  }
  let image;
  if (file) {
    image = await fileUploader.uploadToDigitalOcean(file);
  }

  if (payload && payload.dob) {
    payload.dob = new Date(payload.dob);
    payload.age = await calculateAge(payload.dob);
  }

  // Update the user profile with the new information
  const result = await prisma.user.update({
    where: {
      email: userInfo.email,
    },
    data: {
      firstName: payload?.firstName || userInfo.firstName,
      lastName: payload?.lastName || userInfo.lastName,
      dob: payload?.dob || userInfo.dob,
      zodiac: payload?.zodiac || userInfo.zodiac,
      country: payload?.country || userInfo.country,
      city: payload?.city || userInfo.city,
      state: payload?.state || userInfo.state,
      age: payload?.age || userInfo.age,
      profileImage: image?.Location || userInfo.profileImage,
      haveRoom: payload?.haveRoom,
      summitMember: payload?.summitMember || userInfo.summitMember,
      bio: req.body?.userBio || userInfo.bio,
      gender: payload?.gender || userInfo.gender,
      memberSeeking: payload?.memberSeeking || userInfo.memberSeeking,
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      age: true,
      dob: true,
      zodiac: true,
      city: true,
      country: true,
      state: true,
      email: true,
      profileImage: true,
      haveRoom: true,
      gender: true,
      memberSeeking: true,
      summitMember: true,
      bio: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!result)
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      'Failed to update user profile',
    );

  return result;
};

// update user data into database by id fir admin
const updateUserIntoDb = async (payload: User, id: string) => {
  const userInfo = await prisma.user.findUniqueOrThrow({
    where: {
      id: id,
    },
  });
  if (payload.dob) {
    payload.dob = new Date(payload.dob);
    payload.age = await calculateAge(payload.dob);
  }
  if (!userInfo)
    throw new AppError(httpStatus.NOT_FOUND, 'User not found with id: ' + id);

  const result = await prisma.user.update({
    where: {
      id: userInfo.id,
    },
    data: payload,
    select: {
      id: true,
      age: true,
      firstName: true,
      lastName: true,
      email: true,
      profileImage: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!result)
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      'Failed to update user profile',
    );

  return result;
};

// make admin
const makeAdmin = async (payload: IUser) => {
  const hashedPassword: string = await bcrypt.hash(
    payload.password,
    Number(config.bcrypt_salt_rounds),
  );
  payload.password = hashedPassword;
  payload.role = UserRoleEnum.ADMIN;
  const result = await prisma.user.create({
    data: payload,
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return result;
};

// Approve a user by admin
const approveUser = async (userId: string) => {
  // Find the user
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found');
  }

  // if (user.status === UserStatus.ACTIVE) {
  //   throw new AppError(httpStatus.BAD_REQUEST, 'User is already approved');
  // }

  // Update user status to "ACTIVE"
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      status: UserStatus.ACTIVE,
    },
  });

  return { updatedUser, message: 'User approved successfully.' };
};
// update code tet
const allUsers = async () => {
  const result = await prisma.user.findMany({
    where: { role: UserRoleEnum.USER, isDeleted: false },
  });
  return result;
};

// const allUsers = async (query: any) => {
//   const { page, limit } = query;

//   const skip = (Number(page) - 1) * Number(limit);

//   const where: Prisma.UserWhereInput = {
//     role: UserRoleEnum.USER,
//     isDeleted: false,
//   };

//   const users = await prisma.user.findMany({
//     include: {
//       destination: true,
//       lifestyle: true,
//     },
//     where,
//     skip,
//     take: Number(limit),
//     orderBy: {
//       createdAt: 'desc',
//     },
//   });

//   const total = await prisma.user.count({ where });

//   return {
//     meta: {
//       page: Number(page),
//       limit: Number(limit),
//       total,
//     },
//     data: users,
//   };
// };

const approvedMember = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found');
  }
  const result = await prisma.user.update({
    where: { id: userId },
    data: {
      summitVerify: true,
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      summitVerify: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return result;
};

const BlockUser = async (userId: string) => {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found');
  }
  if (user.status === UserStatus.ACTIVE) {
    await prisma.user.update({
      where: { id: user.id },
      data: { status: UserStatus.BLOCKED },
    });
  }
  if (user.status === UserStatus.BLOCKED) {
    await prisma.user.update({
      where: { id: user.id },
      data: { status: UserStatus.ACTIVE },
    });
  }
  return { message: 'User status updated successfully.' };
};
const deleteUser = async (userId: string) => {
  const result = await prisma.user.update({
    where: { id: userId },
    data: { isDeleted: true },
  });

  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found');
  }
  return { message: 'User deleted successfully.' };
};
const getSingleUser = async (id: string) => {
  const result = await prisma.user.findFirst({
    where: { id: id },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      planName: true,
      email: true,
      summitMember: true,
      bio: true,
      summitVerify: true,
      dob: true,
      zodiac: true,
      age: true,
      country: true,
      phoneNumber: true,
      isDeleted: true,
      haveRoom: true,
      state: true,
      city: true,
      isPayment: true,
      profileImage: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return result;
};

//Info@expatglobalgroup.com
const contactUs = async (payload: { name: string; email: string; text: string }) => {
  const subject = "Support Request";

  // Constructing the HTML body for the email
  const htmlContent = `
    <p><strong>Name:</strong> ${payload.name}</p>
    <p><strong>Email:</strong> ${payload.email}</p>
    <p><strong>Message:</strong> ${payload.text}</p>
  `;

  try {

    // Sending the email
    await contactUsEmail(
      subject,
      'Info@expatglobalgroup.com',
      htmlContent,
    );
    console.log("Support request email sent successfully.");
  } catch (error) {
    console.error("Failed to send support request email:", error);
  }
};
//test


const editBioUser = async (userId: string, bio: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found');
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { bio },
    select: {
      id: true,
      bio: true,
      updatedAt: true,
    },
  });

  return updatedUser;
};


export const userService = {
  createUserIntoDb,
  getUsersFromDb,
  updateProfile,
  updateUserIntoDb,
  makeAdmin,
  approveUser,
  allUsers,
  approvedMember,
  BlockUser,
  deleteUser,
  getSingleUser,
  contactUs,
  editBioUser,
  getActiveUsersWithIndustry,
};
