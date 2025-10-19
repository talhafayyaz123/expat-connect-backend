import { Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { conversationService } from './conversation.service';
import { IUser } from '../User/user.interface';
import { IMessagePayload } from './conversation.interface';

export const ConversationController = {
  createConversation: catchAsync(async (req: Request, res: Response) => {
    const { participants } = req.body;

    const result = await conversationService.createConversation(participants);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: 'Conversation created successfully!',
      data: result,
    });
  }),

  sendMessage: catchAsync(async (req: Request, res: Response) => {
    const user = req.user as IUser;
    const { conversationId, text } = req.body;

    if (!conversationId || !text) {
      throw new Error('Conversation ID and text are required.');
    }

    const messagePayload: IMessagePayload = {
      conversationId,
      text,
      senderId: user.id as string,
    };
    const result = await conversationService.sendMessage(messagePayload);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: 'Message sent successfully!',
      data: result,
    });
  }),

  getMessages: catchAsync(async (req: Request, res: Response) => {
    const { conversationId } = req.params;
    const user = req.user as IUser;
    if (!user.id) throw new Error('User ID is required');
    const result = await conversationService.getMessages(conversationId, user.id);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Messages retrieved successfully!',
      data: result,
    });
  }),

  getConversationById: catchAsync(async (req: Request, res: Response) => {
    const { conversationId } = req.params;
    const user = req.user as IUser;
    const result = await conversationService.getConversationById(conversationId, user.id);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Conversation retrieved successfully!',
      data: result,
    });
  }),
  getUserConversations: catchAsync(async (req: Request, res: Response) => {
    const user = req.user as IUser;
    const isUser = req.query.is_user as string | undefined;
    if (!user.id) throw new Error('User ID is required');
    if (isUser && typeof isUser === 'string') {
      await conversationService.restoreUserConversations(isUser, user.id);
    }

    const result = await conversationService.getUserConversations(
      user.id as string,
    );
    
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'User conversations retrieved successfully!',
      data: result,
    });
  }),
  getUnreadMessagesCount: catchAsync(async (req: Request, res: Response) => {
    const user = req.user as IUser;
    if (!user.id) throw new Error('User ID is required');
    const result = await conversationService.getUnreadMessagesCountByConversation(user.id);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Unread messages retrieved successfully!',
      data: result,
    });
  }),
  deleteMessage: catchAsync(async (req: Request, res: Response) => {
    const { messageId } = req.params;
    const user = req.user as IUser;
    if (!user.id) throw new Error('User ID is required');
    const result = await conversationService.softDeleteMessageForUser(messageId, user.id);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Message deleted successfully!',
      data: result,
    });
  }),

  deleteMultipleMessages: catchAsync(async (req: Request, res: Response) => {
    const { messageIds, conversationId } = req.body;
    const user = req.user as IUser;
    if (!user.id) throw new Error('User ID is required');
    const result = await conversationService.softDeleteMessagesForUser(messageIds, user.id, conversationId);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: `${result.count || 0} messages deleted successfully!`,
      data: result,
    });
  }),

  /**
   * Mark all unread messages as seen for a conversation, for the current user
   */
  markConversationMessagesAsSeen: catchAsync(async (req: Request, res: Response) => {
    const user = req.user as IUser;
    const { conversationId } = req.params;
    if (!user.id) throw new Error('User ID is required');
    const result = await conversationService.markConversationMessagesAsSeen(conversationId, user.id);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Messages marked as seen!',
      data: result,
    });
  }),
};
