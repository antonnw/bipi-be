import { Inject, Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class ChatService {
  constructor(@Inject('bipi') private readonly prisma: PrismaClient) {}

  async saveMessage(senderId: string, receiverId: string, message: string) {
    return this.prisma.message.create({
      data: {
        senderId,
        receiverId,
        message,
      },
    });
  }

  async getMessages(user1Id: string, user2Id: string) {
    return this.prisma.message.findMany({
      where: {
        OR: [
          { senderId: user1Id, receiverId: user2Id },
          { senderId: user2Id, receiverId: user1Id },
        ],
      },
      orderBy: { createdAt: 'asc' },
    });
  }
}
