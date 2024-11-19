import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async saveMessage(senderId: string, receiverId: string, message: string) {
    return this.prisma.message.create({
      data: {
        senderId,
        receiverId,
        message,
      },
    });
  }
}
