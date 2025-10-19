import httpStatus from 'http-status';
import prisma from '../../utils/prisma'; // Assuming prisma client is set up
import AppError from '../../errors/AppError';
import { TakingPoints } from './takingpoint.interface';

// Create a new taking point record
const createTakingPoints = async (payload: any) => {
  // Validate the payload using the Zod schema
  // Check if the target user exists
  // Create the TakingPoints record
  const result = await prisma.takingPoints.create({
    data: {
      userId: payload.userId,
      cleanlinessLevel: payload.cleanlinessLevel,
      workLevel: payload.workLevel,
      sleepSchedule: payload.sleepSchedule,
      cleaningHabit: payload.cleaningHabit,
      anyThingElse:payload.anyThingElse,
      financialHabit: payload.financialHabit,
      cookingHabit: payload.cookingHabit,
      decorationStyle: payload.decorationStyle,
      communicationStyle: payload.communicationStyle,
      mediaType: payload.mediaType,
      cleanlinessRate: payload.cleanlinessRate,
      cookingDescription: payload.cookingDescription,
      houseMateRelation: payload.houseMateRelation,
      financialHabitDescription: payload.financialHabitDescription,
      communicationStyleDescription: payload.communicationStyleDescription,
      petFriendlyDescription: payload.petFriendlyDescription,
      hostFriend: payload.hostFriend,
      workRoutine: payload.workRoutine,
      sleepDescription: payload.sleepDescription,
      vapingProduct: payload.vapingProduct,
      consumeAlcohol: payload.consumeAlcohol,
      drugDescription: payload.drugDescription,
      potentialDescription: payload.potentialDescription,
      regardingHealth: payload.regardingHealth,
      relagiouseDescription: payload.relagiouseDescription,
      haveAllergies: payload.haveAllergies,
      politicalValues: payload.politicalValues,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });

  return { result, message: 'Taking points added successfully.' };
};

// Get all taking points
const getAllTakingPoints = async () => {
  const takingPoints = await prisma.takingPoints.findMany({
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

  return takingPoints;
};

// Get taking points by userId (all records for a specific user)
const getTakingPointsByUserId = async (userId: string) => {
  const takingPoints = await prisma.takingPoints.findMany({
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



  return takingPoints;
};

// Update taking points (Optional: if update functionality is needed)
const updateTakingPoints = async (id: string, payload: any) => {
  const updatedTakingPoints = await prisma.takingPoints.update({
    where: { id },
    data: {
      ...payload,
      updatedAt: new Date(),
    },
  });

  return {
    updatedTakingPoints,
    message: 'Taking points updated successfully.',
  };
};

const deleteTakingPoints = async (id: string) => {
  const isDataExist = await prisma.takingPoints.findUnique({
    where: {
      id: id,
    },
  });
  if (!isDataExist) {
    throw new AppError(httpStatus.NOT_FOUND, 'Taking point not found');
  }
  const res = await prisma.takingPoints.delete({
    where: {
      id: id,
    },
  });
  return res;
};
export const takingPointServices = {
  createTakingPoints,
  getAllTakingPoints,
  getTakingPointsByUserId,
  updateTakingPoints,
  deleteTakingPoints,
};
