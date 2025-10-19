import express from 'express';
import { AuthRoutes } from '../modules/Auth/auth.routes';
import { userRoutes } from '../modules/User/user.route';
import { destinationRoutes } from '../modules/Destination/destination.routes';
import { favoritesRoutes } from '../modules/favourites/favourites.routes';
import { testimonialRoutes } from '../modules/testimonial/testimonial.routes';
import { lifestyleRoutes } from '../modules/LifeStyle/LifeStyle.routes';
import { selectionRoutes } from '../modules/Selection/Selection.routes';
import { paymentRoutes } from '../modules/Payment/Payment.routes';
import { takingPointsRoutes } from '../modules/takingPoint/takingpoint.routes';
import { blogRouter } from '../modules/Blog/Blog.routes';
import { conversationRoutes } from "../modules/Chat/conversation.routes";

const router = express.Router();

const moduleRoutes = [
  {
    path: '/auth',
    route: AuthRoutes,
  },
  {
    path: '/users',
    route: userRoutes,
  },
  {
    path: '/destination',
    route: destinationRoutes,
  },
  {
    path: '/favorites',
    route: favoritesRoutes,
  },
  {
    path: '/testimonial',
    route: testimonialRoutes,
  },
  {
    path: '/lifestyle',
    route: lifestyleRoutes,
  },
  {
    path: '/selection',
    route: selectionRoutes,
  },
  {
    path: '/payment',
    route: paymentRoutes,
  },
  {
    path: '/takingPoint',
    route: takingPointsRoutes,
  },
  {
    path: '/blog',
    route: blogRouter,
  },
  {
    path: '/conversations',
    route: conversationRoutes,
  },
];

moduleRoutes.forEach(route => router.use(route.path, route.route));

export default router;
