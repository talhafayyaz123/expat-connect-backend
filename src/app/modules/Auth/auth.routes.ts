import express from "express";
import validateRequest from "../../middlewares/validateRequest";
import { AuthController } from "./auth.controller";
import { UserValidation } from "../User/user.validation";
import auth from "../../middlewares/auth";
import { authValidation } from "./auth.validation";
import { UserRoleEnum } from "@prisma/client";
import { fileURLToPath } from "url";
import { fileUploader } from "../../helpers/fileuploader";

const router = express.Router();

// user login route
router.post(
  "/login",
  validateRequest(UserValidation.UserLoginValidationSchema),
  AuthController.loginUser
);

// user logout route
router.post("/logout", AuthController.logoutUser);


router.get(
  "/profile",
  auth(UserRoleEnum.ADMIN, UserRoleEnum.USER),
  AuthController.getMyProfile
);

router.put(
  "/change-password",
  auth(),
  validateRequest(authValidation.changePasswordValidationSchema),
  AuthController.changePassword
);


router.post(
  '/forgot-password',
  AuthController.forgotPassword
);

router.post(
  '/reset-password',
  AuthController.resetPassword
)
router.post(
  '/verify-forgot-password',
  AuthController.verifyForgotPasswordOtp
)

export const AuthRoutes = router;
