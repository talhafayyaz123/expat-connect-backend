import express from "express";
import validateRequest from "../../middlewares/validateRequest";
import { UserValidation } from "./user.validation";
import { userController } from "./user.controller";
import auth from "../../middlewares/auth";
import { UserRoleEnum } from "@prisma/client";
import { fileUploader } from "../../helpers/fileuploader";


const router = express.Router();

// *!register user
router.post(
  "/register",
  validateRequest(UserValidation.CreateUserValidationSchema),
  userController.createUser
);
router.post("/contact-us",userController.contactUs)
router.post(
  "/make-admin",
  validateRequest(UserValidation.CreateUserValidationSchema),
  auth(UserRoleEnum.ADMIN, UserRoleEnum.SUPERADMIN),
  userController.makeAdmin
);
// *!get all  user
router.get("/",auth(UserRoleEnum.ADMIN,UserRoleEnum.SUPERADMIN,UserRoleEnum.USER), userController.getUsers);

router.get("/active-bussines-type", userController.getActiveUsersWithIndustry);

// *!profile user
router.put(
  "/profile",
fileUploader.uploadSingle,
  auth(UserRoleEnum.ADMIN, UserRoleEnum.USER),
  userController.updateProfile
);

// *!update  user
router.put("/:id", userController.updateUser);


router.put(
  "/edit-bio/:id",userController.editBioById,
);

router.get("/get-all-users",userController.allUsers)
router.put("/member/:userId",userController.approvedMember)
router.put("/hide-unhide/:userId",userController.BlockUser)
router.delete("/delete/:userId",userController.deleteUser)
router.get("/user/:userId",userController.getSingleUser)

export const userRoutes = router;
