import { Destination } from '@prisma/client';
import httpStatus from 'http-status';
import prisma from '../../utils/prisma';
import AppError from '../../errors/AppError';
import { UserStatus } from '@prisma/client';

const toggleWishlist = async (payload: { userId: string }, user: any) => {
  const isUserExist = await prisma.user.findUnique({
    where: {
      id: payload.userId,
    },
  });

  if (!isUserExist) throw new AppError(httpStatus.NOT_FOUND, 'User not found');

  // Check if the wishlist item already exists
  const existingWishlist = await prisma.favorites.findFirst({
    where: {
      userId: user.id,
      buddyId: payload.userId,
    },
  });

  if (existingWishlist) {
    // If it exists, remove it
    const result = await prisma.favorites.delete({
      where: {
        id: existingWishlist.id,
      },
    });
    return { result, message: 'Wishlist item removed successfully.' };
  } else {
    // If it doesn't exist, add it
    const result = await prisma.favorites.create({
      data: {
        userId: user.id,
        buddyId: payload.userId,
      },
    });
    return { result, message: 'Wishlist item added successfully.' };
  }
};

const getAllWishlists = () => {
  return prisma.favorites.findMany({
    include: {
      user: true,
      buddy: true,
    },
  });
};
// const getWishlistById = async (id: string) => {
//   const favorites = await prisma.favorites.findMany({
//     where: { userId: id, user: { status: ACTIVE } },
//     include: {
//       buddy: {
//         select: {
//           profileImage: true,
//           age: true,
//           haveRoom: true,
//           firstName: true,
//           lastName: true,
//           destination: {
//             select: {
//               TravelBegins: true,
//               destinationCountry: true,
//               travelType: true,
//             },
//           },
//           lifestyle: {
//             select: {
//               industry: true,
//             },
//           },
//           id: true,
//         },
//       },
//     },
//   });

//   // Simplify the response
//   return favorites.map(favorite => ({
//     userId: favorite.buddy?.id,
//     profileImage: favorite.buddy?.profileImage,
//     age: favorite.buddy?.age,
//     lastName: favorite.buddy?.lastName,
//     firstName: favorite.buddy?.firstName,
  
//     Accommodations: favorite.buddy?.haveRoom,
//     destinations: favorite.buddy?.destination?.map((dest:any) => ({
//       travelBegins: dest.TravelBegins,
//       destinationCountry: dest.destinationCountry,
//       travelType:dest.travelType
//     })) || [],
//     industry: favorite.buddy?.lifestyle?.industry,
//   }));
// };

const getWishlistById = async (id: string) => {
  const favorites = await prisma.favorites.findMany({
    where: {
      userId: id,
      user: { status: UserStatus.ACTIVE },
      // buddy: { status: UserStatus.ACTIVE },
    },
    include: {
      buddy: {
        select: {
          // id: true,
          profileImage: true,
          age: true,
          haveRoom: true,
          firstName: true,
          lastName: true,
          status: true,
          destination: {
            select: {
              TravelBegins: true,
              destinationCountry: true,
              travelType: true,
            },
          },
          lifestyle: {
            select: {
              industry: true,
            },
          },
          id: true,
        },
      },
    },
  });
  // Format the response
  return favorites.map(favorite => ({
    status: favorite.buddy?.status,
    userId: favorite.buddy?.id,
    profileImage: favorite.buddy?.profileImage,
    age: favorite.buddy?.age,
    lastName: favorite.buddy?.lastName,
    firstName: favorite.buddy?.firstName,
    Accommodations: favorite.buddy?.haveRoom,
    destinations:
      favorite.buddy?.destination?.map((dest: any) => ({
        travelBegins: dest.TravelBegins,
        destinationCountry: dest.destinationCountry,
        travelType: dest.travelType,
      })) || [],
    industry: favorite.buddy?.lifestyle?.industry,
  }));
};


const updateWishlist = (id: string, payload: { userId?: string }) => {
  return prisma.user.update({
    where: { id },
    data: payload,
  });
};

const deleteWishlist = async (id: string) => {
  const isWishlistExist = await prisma.favorites.findUnique({
    where: { id },
  });

  if (!isWishlistExist) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      'Wishlist not found with the id ' + id,
    );
  }

  return await prisma.favorites.delete({
    where: { id },
  });
};

const getWishlistsByUser = async (userId: string) => {
  return await prisma.favorites.findMany({
    where: { userId },
    include: {
      user: {
        include: {
          destination: true,
        },
      },
    },
  });
};

export const favoriteService = {
  toggleWishlist,
  getAllWishlists,
  getWishlistById,
  updateWishlist,
  deleteWishlist,
  getWishlistsByUser,
};
