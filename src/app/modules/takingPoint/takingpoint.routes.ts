import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { takingPointValidation } from './takingpoint.validation';
import { takingPointsController } from './takingpoint.controller';
import auth from '../../middlewares/auth';
import { UserRoleEnum } from '@prisma/client';


const router = express.Router();

// Route to create a new taking point record
router.post(
  '/create',
 // validateRequest(takingPointValidation.TakingPointsValidationSchema), // Validate using the Zod schema
  takingPointsController.createTakingPoints,
);

// Route to get all taking point records (for admin or authorized users)
router.get('/', takingPointsController.getAllTakingPoints);

// Route to get taking point records by a specific userId
router.get('/get-my-taking', auth(UserRoleEnum.ADMIN, UserRoleEnum.USER), takingPointsController.getTakingPointsByUserId);
router.get('/user/:id', auth(UserRoleEnum.ADMIN, UserRoleEnum.USER), takingPointsController.getTakingPointsById);

// Optional: Route to update a taking point record (if needed)
router.put('/:id', takingPointsController.updateTakingPoints);

// Optional: Route to delete a taking point record (if needed)
router.delete('/:id', takingPointsController.deleteTakingPoints);

export const takingPointsRoutes = router;
