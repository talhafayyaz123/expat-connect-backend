import { z } from 'zod';
const TakingPointsValidationSchema = z.object({
  id: z.string().optional(), // id is optional now
  userId: z.string(), 
  cleanlinessLevel: z.number().int().min(1).max(10),
  workLevel: z.number().int().min(1).max(10),
  sleepSchedule: z.number().int().min(1).max(10),
  cleaningHabit: z.string(),
  financialHabit: z.string(),
  cookingHabit: z.string(),
  decorationStyle: z.string(),
  communicationStyle: z.string(),
  mediaType: z.string(),
  cleanlinessRate: z.string(),
  cookingDescription: z.string(),
  houseMateRelation: z.string(),
  financialHabitDescription: z.string(),
  communicationStyleDescription: z.string(),
  petFriendlyDescription: z.string(),
  hostFriend: z.string(),
  workRoutine: z.string(),
  sleepDescription: z.string(),
  vapingProduct: z.string(),
  consumeAlcohol: z.string(),
  drugDescription: z.string(),
  potentialDescription: z.string(),
  regardingHealth: z.string(),
  relagiouseDescription: z.string(),
  haveAllergies: z.string(),
  politicalValues: z.string(),
});

export const takingPointValidation = {
  TakingPointsValidationSchema,
};
