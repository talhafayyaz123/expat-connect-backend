import express from 'express';
import { ConversationController } from './conversation.controller';
import auth from '../../middlewares/auth';
import { UserRoleEnum } from '@prisma/client';

const router = express.Router();

// Create a new conversation
router.post(
  '/',
  auth(UserRoleEnum.USER, UserRoleEnum.ADMIN),
  ConversationController.createConversation,
);

// Send a message in a conversation
router.post(
  '/message',
  auth(UserRoleEnum.USER, UserRoleEnum.ADMIN),
  ConversationController.sendMessage,
);

// Retrieve messages from a conversation
router.get(
  '/:conversationId/messages',
  auth(UserRoleEnum.USER, UserRoleEnum.ADMIN),
  ConversationController.getMessages,
);

// 🆕 count unread conversations of the current user
router.get(
  '/unread',
  auth(UserRoleEnum.USER, UserRoleEnum.ADMIN),
  ConversationController.getUnreadMessagesCount,
);


// Retrieve a conversation by ID (including messages)
router.get(
  '/:conversationId',
  auth(UserRoleEnum.USER, UserRoleEnum.ADMIN),
  ConversationController.getConversationById,
);

// 🆕 Get all conversations of the current user
router.get(
  '/',
  auth(UserRoleEnum.USER, UserRoleEnum.ADMIN),
  ConversationController.getUserConversations,
);

// Mark all unread messages as seen for a conversation
router.get(
  '/:conversationId/mark-seen',
  auth(UserRoleEnum.USER, UserRoleEnum.ADMIN),
  ConversationController.markConversationMessagesAsSeen,
);


router.delete(
  '/message/:messageId',
  auth(UserRoleEnum.USER, UserRoleEnum.ADMIN),
  ConversationController.deleteMessage,
);

// Delete multiple messages
router.post(
  '/messages/delete-all',
  auth(UserRoleEnum.USER, UserRoleEnum.ADMIN),
  ConversationController.deleteMultipleMessages,
);

export const conversationRoutes = router;
