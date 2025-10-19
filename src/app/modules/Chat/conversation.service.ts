import { PrismaClient } from '@prisma/client';
import {
  IConversation,
  IMessage,
  IMessagePayload,
  IConversationService,
} from './conversation.interface';
import { ObjectId } from "mongodb";

const prisma = new PrismaClient();

export const conversationService = {
  /**
   * Creates a new conversation with participants
   */
  createConversation: async (
    participants: string[],
  ): Promise<IConversation | null> => {
    if (!participants || participants.length !== 2) {
      throw new Error('A conversation must have exactly two participants.');
    }

    const [user1, user2] = participants;

    // 🔍 Check if a conversation with EXACTLY these two participants exists
    const existingConversation = await prisma.conversation.findFirst({
      where: {
        AND: [
          { participants: { hasEvery: [user1, user2] } }, // Both users must be in the conversation
          { participants: { equals: [user1, user2] } }, // Ensure no extra users exist
        ],
      },
    });

    if (existingConversation) {
      console.log('🔍 Conversation already exists:', existingConversation.id);
      return existingConversation; // Return the existing conversation
    }

    // 🆕 Create a new conversation if not found
    return await prisma.conversation.create({
      data: {
        participants,
        deletedFor: [], // Always set as empty array
      },
    });
  },

  /**
   * Sends a message in a conversation
   */
  sendMessage: async (payload: IMessagePayload): Promise<IMessage> => {
    // 🔹 Check if the conversation exists before sending a message
    const createdMessage = await prisma.message.create({
      data: {
        ...payload,
        deletedFor: [],
      },
    });
    return createdMessage;
  },

  /**
   * Retrieves messages from a conversation, excluding those deleted for the user
   */
  getMessages: async (conversationId: string, userId: string): Promise<IMessage[]> => {
  
    const messages= await prisma.message.findMany({
      where: {
        conversationId,
        NOT: {
          deletedFor: {
            has: userId,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

       // If there are messages, mark them as seen
   /* if (messages.length > 0) {
  
    await prisma.message.updateMany({
      where: {
        id: { in: messages.map((msg) => msg.id) },
      },
      data: {
        isSeen: true,
      },
    });
  }  */
  return messages;
  },

  /**
   * Retrieves a conversation by ID, including messages
   */
  getConversationById: async (
    conversationId: string,
    userId?: string,
  ): Promise<IConversation | null> => {
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        messages: true, // 🔹 Include messages in the response
      },
    });
    if (conversation && userId && conversation.deletedFor.includes(userId)) {
      return null;
    }
    return conversation;
  },

  /**
   * Get all conversations of the current user
   */
getUserConversations: async (userId: string) => {
  const allConversations = await prisma.conversation.findMany({
      where: {
        participants: {
          has: userId,
        }
      },
      include: {
        messages: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 1, 
        },
      },
    });

    // Filter out conversations where deletedFor contains the userId
    const conversations = allConversations.filter(conversation => 
      !conversation.deletedFor.includes(userId)
    );

  // For each conversation, count unread messages from the other user
  const result = [];
  for (const conv of conversations) {
    const otherUserId = conv.participants.find((id: string) => id !== userId);
    if (!otherUserId) continue;

    // Count unread messages from the other user, not deleted for this user
    const allUnread = await prisma.message.findMany({
      where: {
        conversationId: conv.id,
        isSeen: false,
        senderId: otherUserId
      }
    });
    // Filter out messages deleted for this user
    const unreadCount = allUnread.filter(msg => !msg.deletedFor.includes(userId)).length;

    result.push({
      ...conv,
      unreadCount,
    });
  }
  return result;
},

  /**
   * Restore all conversations for a user by removing their userId from deletedFor
   */
  restoreUserConversations: async (participantUserId: string, currentUserId: string) => {
    // Step 1: Find all conversations where the participantUserId exists in participants and currentUserId is in deletedFor
    const conversationsToRestore = await prisma.conversation.findMany({
      where: {
        participants: { has: participantUserId },
        deletedFor: { has: currentUserId },
      },
    });

    // Step 2: Update each conversation to remove currentUserId from deletedFor array
    for (const conv of conversationsToRestore) {
      await prisma.conversation.update({
        where: { id: conv.id },
        data: {
          deletedFor: {
            // Remove currentUserId from deletedFor array
            set: conv.deletedFor.filter((id: string) => id !== currentUserId),
          },
        },
      });
    }

    // Step 3: Return the number of conversations restored
    return { restored: conversationsToRestore.length };
},


  deleteMessageById: async (messageId: string): Promise<IMessage | null> => {
    return await prisma.message.delete({ where: { id: messageId } });
  },

  deleteMessagesByIds: async (
    messageIds: string[],
  ): Promise<{ count: number }> => {
    return await prisma.message.deleteMany({
      where: { id: { in: messageIds } },
    });
  },

  /**
   * Soft delete a message for a user (add userId to deletedFor array)
   */
  softDeleteMessageForUser: async (messageId: string, userId: string): Promise<IMessage | null> => {
    return await prisma.message.update({
      where: { id: messageId },
      data: {
        deletedFor: {
          push: userId,
        },
      },
    });
  },

  /**
   * Soft delete multiple messages for a user (add userId to deletedFor array for each)
   */
  softDeleteMessagesForUser: async (messageIds: string[], userId: string, conversationId?: string) => {
    let result = { count: 0 };

    // Only run updateMany if messageIds is a non-empty array
    if (Array.isArray(messageIds) && messageIds.length > 0) {
      result = await prisma.message.updateMany({
        where: { id: { in: messageIds } },
        data: {
          deletedFor: {
            push: userId,
          },
        },
      });
    }

    // If conversationId is provided, also soft delete the conversation for the user
    if (conversationId) {
      await conversationService.softDeleteConversationForUser(conversationId, userId);
    }
    return result;
  },

  /**
   * Soft delete a conversation for a user (add userId to deletedFor array)
   */
  softDeleteConversationForUser: async (conversationId: string, userId: string) => {
    return await prisma.conversation.update({
      where: { id: conversationId },
      data: {
        deletedFor: {
          push: userId,
        },
      },
    });
  },

  /**
   * count all unread messages for the current user
   */
 getUnreadMessagesCount: async (userId: string) => {
  const allUnread = await prisma.message.findMany({
    where: {
      isSeen: false,
      senderId: { not: userId }
    },
    orderBy: { createdAt: 'desc' },
  });
  // Filter out messages deleted for this user
  return allUnread.filter(msg => !msg.deletedFor.includes(userId)).length;
},

  /**
   * Get unread message count per conversation for the current user
   */
 getUnreadMessagesCountByConversation: async (userId: string) => {
  // Get all conversations where the user is a participant
  const allConversations = await prisma.conversation.findMany({
    where: {
      participants: { has: userId }
    },
    select: { id: true, deletedFor: true } 
  });

  // Filter out conversations where deletedFor contains the userId
  const activeConversations = allConversations.filter(conversation =>
    !conversation.deletedFor.includes(userId)
  );

    let totalUnread = 0;

  // For each conversation, count unread messages for the user
  const unreadCounts: Record<string, number> = {};
  for (const convo of activeConversations) {
    const allUnread = await prisma.message.findMany({
      where: {
        conversationId: convo.id,
        isSeen: false,
        senderId: { not: userId }
      }
    });
    // Filter out messages deleted for this user and add to total
    totalUnread += allUnread.filter(msg => !msg.deletedFor.includes(userId)).length;
  }
   return totalUnread;
}, 

  /**
   * Mark all unread messages as seen for a conversation, for the current user
   */
  markConversationMessagesAsSeen: async (conversationId: string, userId: string) => {
    // Find the conversation
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
    });
    if (!conversation) throw new Error('Conversation not found');
    // Find the other participant
    const otherUserId = conversation.participants.find((id: string) => id !== userId);
    if (!otherUserId) throw new Error('Other participant not found');
    // Find all messages in this conversation, sent by other user, not seen
    const messagesToUpdate = await prisma.message.findMany({
      where: {
        conversationId,
        senderId: otherUserId,
        isSeen: false,
      },
      select: { id: true, deletedFor: true },
    });
    // Filter out messages deleted for this user
    const messageIds = messagesToUpdate
      .filter(m => !m.deletedFor.includes(userId))
      .map(m => m.id);
    // Mark them as seen
    if (messageIds.length > 0) {
      await prisma.message.updateMany({
        where: { id: { in: messageIds } },
        data: { isSeen: true },
      });
    }
    return { updated: messageIds.length };
  },

};
 