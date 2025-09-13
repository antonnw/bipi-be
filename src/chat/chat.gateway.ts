import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable } from '@nestjs/common';
import { ChatService } from './chat.service';

@WebSocketGateway({ cors: true }) // Enable CORS for frontend connection
@Injectable()
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private readonly chatService: ChatService) {}

  // Store connected users (Optional)
  private connectedUsers: Record<string, string> = {};

  handleConnection(client: Socket) {
    // console.log(`Client connected: ${client.id}`);

    const userId = Array.isArray(client.handshake.query.userId)
      ? client.handshake.query.userId[0] // Ambil elemen pertama jika berupa array
      : client.handshake.query.userId;

    if (!userId) {
      console.error(`Invalid userId for socket ID: ${client.id}`);
      console.error(`Invalid userId for socket ID: ${client.id}`);
      client.disconnect();
      return;
    }

    this.connectedUsers[client.id] = userId;
    client.join(userId);
    // console.log(`User ${userId} connected with socket ID: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    // console.log(`Client disconnected: ${client.id}`);

    const userId = this.connectedUsers[client.id];

    if (userId) {
      // console.log(`User disconnected: ${userId} (Socket ID: ${client.id})`);
      delete this.connectedUsers[client.id]; // Hapus userId dari daftar
    }
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(
    @MessageBody()
    data: { senderId: string; receiverId: string; message: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { senderId, receiverId, message } = data;

    try {
      // Simpan pesan ke database
      await this.chatService.saveMessage(senderId, receiverId, message);

      // Ambil pesan terbaru antara kedua pengguna
      const messages = await this.chatService.getMessages(senderId, receiverId);
      await this.getUpdatedMessage(messages, senderId, receiverId);
    } catch (error) {
      console.error('Error handling message:', error.message);
    }
  }

  @SubscribeMessage('getMessages')
  async handleGetMessages(
    @MessageBody() data: { userId1: string; userId2: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { userId1, userId2 } = data;

    try {
      const messages = await this.chatService.getMessages(userId1, userId2);

      client.emit('messagesUpdated', messages);
    } catch (error) {
      console.error('Error fetching messages:', error.message);
    }
  }

  @SubscribeMessage('updateMessage')
  async handleHideMessage(
    @MessageBody() data: { messageId: string; userId: string, action: 'HIDE' | 'DELETE' },
    @ConnectedSocket() client: Socket,
  ) {
    const { messageId, userId, action } = data;
    try {
      const { updatedMessage } = await this.chatService.hideMessage(
        messageId,
        userId,
        action,
      );

      const messages = await this.chatService.getMessages(updatedMessage.senderId, updatedMessage.receiverId);
      await this.getUpdatedMessage(messages, updatedMessage.senderId, updatedMessage.receiverId);
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  async getUpdatedMessage(messages: any, senderId: string, receiverId: string) {
    this.server.to(senderId).emit('messagesUpdated', messages);
    this.server.to(receiverId).emit('messagesUpdated', messages);
    
    const sender = await this.chatService.getUserById(senderId);
    const receiver = await this.chatService.getUserById(receiverId);

    const senderChatList = await this.chatService.getUserChatList(sender);
    const receiverChatList = await this.chatService.getUserChatList(receiver);

    this.server.to(senderId).emit('userChatListUpdated', senderChatList);
    this.server.to(receiverId).emit('userChatListUpdated', receiverChatList);
  } 
}
