import express from 'express';
// Adjust path as necessary
import validateRequest from '../../middlewares/validateRequest';
import { lifestyleController } from './LifeStyle.controller';
import auth from '../../middlewares/auth';
import { UserRoleEnum } from '@prisma/client';

const router = express.Router();

// Create a new lifestyle entry
router.post(
  '/create',
  //validateRequest(lifestyleSchema.lifestyleValidationSchema),
  auth(UserRoleEnum.ADMIN, UserRoleEnum.USER),
  lifestyleController.createLifestyle,
);

// Get all lifestyle entries
router.get('/', lifestyleController.getAllLifestyles);

// Get a lifestyle entry by userId
router.get('/my-lifestyle',auth(UserRoleEnum.ADMIN, UserRoleEnum.USER), lifestyleController.getLifestyleByUserId);
router.get('/user/:id',auth(UserRoleEnum.ADMIN, UserRoleEnum.USER), lifestyleController.getLifestyleByUser);
router.get('/:id', lifestyleController.getLifeStyleById);

// Update a lifestyle entry
router.put('/',auth(UserRoleEnum.ADMIN, UserRoleEnum.USER), lifestyleController.updateLifestyle);

// Delete a lifestyle entry
router.delete('/:id', lifestyleController.deleteLifestyle);

export const lifestyleRoutes = router;
