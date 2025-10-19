import { PrismaClient } from '@prisma/client';
import { IBlog } from './Blog.interface';
import { Request } from 'express';
import { fileUploader } from '../../helpers/fileuploader';
import prisma from '../../utils/prisma';
import AppError from '../../errors/AppError';
import httpStatus from 'http-status';



 const createBlog = async(req:Request)=>{

  const files = req.file as any;
  
  let payload = JSON.parse(req.body.data);

if(!files||!payload){
  throw new AppError(httpStatus.LENGTH_REQUIRED,"invalid input");

}

    const uploadImage = await fileUploader.uploadToDigitalOcean(files);
    payload.banner = uploadImage?.Location || '';
  
  payload.author = req.user.id;

 
  const result = await prisma.blog.create({
    data: {
      banner: payload.banner,
      title: payload.title,
      content: payload.content,
      authorId: payload.author,
      country: payload.country,
      services: payload.services,
    },
  });

  return result;
// Add other methods like update, delete, find, etc.
};



const updateBlog = async (req: Request) => {
  const files = req.file as any;
  let payload = JSON.parse(req.body.data);

  if (files) {
    const uploadImage = await fileUploader.uploadToDigitalOcean(files);
    payload.banner = uploadImage?.Location || '';
  }

  // Ensure the user ID is assigned to the payload
  payload.author = req.user.userId;

  // Extract the blog ID from the request (e.g., from params or body)
  const blogId = req.params.id || payload.id;

  if (!blogId) {
    throw new Error('Blog ID is required for updating.');
  }

  const result = await prisma.blog.update({
    where: { id: blogId },
    data: payload,
  });

  return result;
};

const getAllBlogs = async (query: any) => {
  const { page = 1, limit = 10, country, service } = query; // Default to page 1, 10 blogs per page, and no category filter

  const skip = (page - 1) * limit;

  const where: any = {};
  if (service) {
    // Prisma does not directly support regex, use `contains` for case-insensitive partial matches
    where.services = { contains: service, mode: 'insensitive' };
  }
  if (country) {
    where.OR = [
      { country: { contains: country, mode: 'insensitive' } },
      { country: 'allCountries'}, // Include posts for allCountries
    ];
  }

  const blogs = await prisma.blog.findMany({
    where,
    skip,
    take: Number(limit),
    orderBy: { createdAt: 'desc' },
    include: {
      author: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
        },
      },
    },
  });

  const totalBlogs = await prisma.blog.count({ where });

  return {
    totalBlogs,
    currentPage: Number(page),
    totalPages: Math.ceil(totalBlogs / limit),
    blogs,
  };
};

const getBlogById = async (id: string) => {
  const result = await prisma.blog.findUnique({
    where: { id },
    include: {
      author: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });



  return result;
};

const deleteBlog = async (id: string) => {
  const result = await prisma.blog.delete({
    where: { id },
  });

  if (!result) {
    throw new Error('Blog not found');
  }

  return result;
};

export const BlogService = {
  createBlog,
  updateBlog,
  getAllBlogs,
  getBlogById,
  deleteBlog
};
