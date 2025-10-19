import httpStatus from 'http-status';
import prisma from '../../utils/prisma';
import AppError from '../../errors/AppError';
import { Lifestyle } from '@prisma/client';
import { IUser } from '../User/user.interface';

// Create a new lifestyle entry
const createLifestyle = async (payload: Lifestyle, user: IUser) => {
  const isUserExist = await prisma.user.findUnique({
    where: { id: user.id },
  });

  if (!isUserExist) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found');
  }
  payload.userId = isUserExist.id;
  if (!isUserExist) throw new AppError(httpStatus.NOT_FOUND, 'User not found');

  const result = await prisma.lifestyle.create({
    data: payload,
  });

  return { result, message: 'Lifestyle entry added successfully.' };
};

// Get all lifestyle entries
const getAllLifestyles = async () => {
  const lifestyles = await prisma.lifestyle.findMany();

  return lifestyles;
};

// Get lifestyle entry by userId
const getLifestyleByUserId = async (userId: string) => {
  const lifestyle = await prisma.lifestyle.findUnique({
    where: { userId },
    include: { user: true },
  });

  if (!lifestyle)
    throw new AppError(
      httpStatus.NOT_FOUND,
      'Lifestyle entry not found for this user',
    );

  return lifestyle;
};

// Update lifestyle entry
const updateLifestyle = async (userId: string, payload: Partial<Lifestyle>) => {
  const existingLifestyle = await prisma.lifestyle.findUnique({
    where: { userId },
  });

  if (!existingLifestyle)
    throw new AppError(httpStatus.NOT_FOUND, 'Lifestyle entry not found');

  const updatedLifestyle = await prisma.lifestyle.update({
    where: { userId },
    data: payload,
  });

  return { updatedLifestyle, message: 'Lifestyle entry updated successfully.' };
};

// Delete lifestyle entry
const deleteLifestyle = async (id: string) => {
 

  
  const result = await prisma.lifestyle.delete({
    where: { id:id },
  });

  return { result, message: 'Lifestyle entry deleted successfully.' };
};

const getLifeStyleById=async (id: string) =>{
  const result = await prisma.lifestyle.findUnique({
    where: { id },
    include: { user: true },
  });
  return result
}
export const lifestyleServices = {
  createLifestyle,
  getAllLifestyles,
  getLifestyleByUserId,
  updateLifestyle,
  deleteLifestyle,
  getLifeStyleById
};
