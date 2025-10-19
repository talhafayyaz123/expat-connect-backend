import express from 'express';
import { BlogController } from './Blog.controller';
import { fileUploader } from '../../helpers/fileuploader';
import auth from '../../middlewares/auth';
import { UserRoleEnum } from '@prisma/client';

const router = express.Router();

router.post('/',auth(UserRoleEnum.ADMIN,UserRoleEnum.USER), fileUploader.uploadBlog, BlogController.createBlog);
// Add other routes like PUT, DELETE, GET etc.
router.put('/update/:id',auth(UserRoleEnum.ADMIN,UserRoleEnum.USER), fileUploader.uploadBlog, BlogController.updateBlog);
//get all blog
router.get('/', BlogController.getAllBlogs);
// get blog by id 

router.get('/:id', BlogController.getBlogById);
router.delete('/:id', BlogController.deleteBlog);

export const blogRouter=router;
