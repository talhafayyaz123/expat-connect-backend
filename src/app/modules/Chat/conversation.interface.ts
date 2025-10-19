export interface IConversation {
  id: string;
  participants: string[];
  createdAt: Date;
}

export interface IMessage {
  id: string;
  conversationId: string;
  text: string;
  senderId: string;
  createdAt: Date;
}

export interface IMessagePayload {
  conversationId: string;
  text: string;
  senderId: string;
}

export interface IConversationService {
  deleteMessageById(messageId: string): Promise<IMessage | null>;
  deleteMessagesByIds(messageIds: string[]): Promise<{ count: number }>;
}