import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { PrismaClient, User } from '@prisma/client';

import { errorHandler, serviceData } from 'src/common/utils';

import * as messages from 'src/common/messages.json';

@Injectable()
export class ChatService {
  constructor(@Inject('bipi') private readonly prisma: PrismaClient) {}

  async saveMessage(senderId: string, receiverId: string, message: string) {
    const filteredMessage = await this.filterBadWords(message);
    return await this.prisma.message.create({
      data: {
        senderId,
        receiverId,
        message: filteredMessage,
        raw_message: filteredMessage.includes('*') ? message : null,
      },
    });
  }

  async getMessages(user1Id: string, user2Id: string) {
    try {
      const data = await this.prisma.message.findMany({
        where: {
          OR: [
            { senderId: user1Id, receiverId: user2Id },
            { senderId: user2Id, receiverId: user1Id },
          ],
        },
        select: {
          id: true,
          message: true,
          createdAt: true,
          senderId: true,
          userSender: {
            select: {
              id: true,
              username: true,
              traveler: {
                select: {
                  id: true,
                  image: true,
                },
              },
            },
          },
          receiverId: true,
          userReceiver: {
            select: {
              id: true,
              username: true,
              traveler: {
                select: {
                  id: true,
                  image: true,
                },
              },
            },
          },
          isHidden: true,
          isDeleted: true,
        },
        orderBy: { createdAt: 'asc' },
      });

      // Transformasi data menjadi grup berdasarkan tanggal
      const groupedChats = data.reduce((groups, message) => {
        // Ambil lawan bicara
        const otherUser =
          message.userSender.id === user1Id
            ? message.userReceiver
            : message.userSender;

        const date = new Date(message.createdAt).toISOString().split('T')[0];

        // Jika grup tanggal belum ada, buat array baru
        if (!groups[date]) groups[date] = [];

        // Tambahkan pesan ke grup tanggal
        groups[date].push({
          id: message.id,
          userId: otherUser.id,
          senderId: message.senderId,
          userName: otherUser.username,
          photo: otherUser.traveler.image,
          message: message.message,
          isHidden: message.isHidden,
          isDeleted: message.isDeleted,
          createdAt: message.createdAt,
        });

        return groups;
      }, {});

      // Ubah ke array jika diperlukan
      const result = Object.entries(groupedChats).map(([date, messages]) => ({
        date,
        messages,
      }));

      return result;
      // return serviceData(
      //   messages.eng.chat['get-chat-list-success'],
      //   HttpStatus.OK,
      //   result,
      // );
    } catch (error) {
      return errorHandler(messages.eng.chat['get-chat-list-failed'], error);
    }
  }

  async getUserChatList(user: User) {
    try {
      const data = await this.prisma.message.findMany({
        where: {
          OR: [{ senderId: user.id }, { receiverId: user.id }],
        },
        orderBy: {
          createdAt: 'desc',
        },
        distinct: ['senderId', 'receiverId'], // Hilangkan duplikasi berdasarkan senderId dan receiverId
        select: {
          id: true,
          message: true,
          createdAt: true,
          senderId: true,
          userSender: {
            select: {
              id: true,
              username: true,
              traveler: {
                select: {
                  id: true,
                  image: true,
                },
              },
            },
          },
          receiverId: true,
          userReceiver: {
            select: {
              id: true,
              username: true,
              traveler: {
                select: {
                  id: true,
                  image: true,
                },
              },
            },
          },
          isHidden: true,
          isDeleted: true,
        },
        // take: 50,
      });

      /** data message without group by date */
      const chats = [];
      const seenUsers = new Set();

      for (const message of data) {
        const otherUser =
          message.senderId === user.id
            ? message.userReceiver
            : message.userSender;

        if (!seenUsers.has(otherUser.id)) {
          seenUsers.add(otherUser.id);

          chats.push({
            userId: otherUser.id,
            username: otherUser.username,
            photo: otherUser.traveler.image,
            message: message.message,
            isHidden: message.isHidden,
            isDeleted: message.isDeleted,
            createdAt: message.createdAt,
          });
        }
      }

      /** end data message without group by date */

      return serviceData(
        messages.eng.chat['get-user-chat-list-success'],
        HttpStatus.OK,
        chats,
      );
    } catch (error) {
      return errorHandler(
        messages.eng.chat['get-user-chat-list-failed'],
        error,
      );
    }
  }

  async getUserById(id: string) {
    return this.prisma.user.findFirst({ where: { id } });
  }

  async getMessagesByReceiverId(id: string) {
    try {
      const result = await this.prisma.message.findMany({
        where: {
          receiverId: id,
        },
        select: {
          id: true,
          message: true,
          createdAt: true,
          senderId: true,
          userSender: {
            select: {
              id: true,
              username: true,
              traveler: {
                select: {
                  id: true,
                  image: true,
                },
              },
            },
          },
          receiverId: true,
          userReceiver: {
            select: {
              id: true,
              username: true,
              traveler: {
                select: {
                  id: true,
                  image: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
      return result;
    } catch (error) {
      return errorHandler(messages.eng.chat['get-chat-list-failed'], error);
    }
  }

  async connectChatedUsers(
    dto: { message: string; targetUserId: string },
    user: User,
  ) {
    try {
      const { message, targetUserId } = dto;

      const checkHistoryChat = await this.prisma.message.findMany({
        where: {
          OR: [
            { senderId: user.id, receiverId: targetUserId },
            { senderId: targetUserId, receiverId: user.id },
          ],
        },
      });

      if (checkHistoryChat.length < 1) {
        await this.prisma.message.create({
          data: {
            senderId: user.id,
            receiverId: targetUserId,
            message,
            createdAt: new Date(),
          },
        });
      }

      return serviceData(
        messages.eng.chat['create-chat-room-success'],
        HttpStatus.OK,
        {},
      );
    } catch (error) {
      return errorHandler(messages.eng.chat['create-chat-room-failed'], error);
    }
  }

  async hideMessage(messageId: string, userId: string, action: 'HIDE' | 'DELETE') {
    const message = await this.prisma.message.findUnique({
      where: { id: messageId },
    });

    if (!message) throw new Error('Message not found');

    // hanya owner (sender) atau receiver yang boleh hide
    if (message.senderId !== userId && message.receiverId !== userId) {
      throw new Error('Not allowed to hide this message');
    }

    let updatedMessage = null

    if (action === 'HIDE') {
      updatedMessage = await this.prisma.message.update({
        where: { id: messageId },
        data: {
          isHidden: true,
          hiddenAt: new Date(),
        },
        select: {
          id: true,
          isHidden: true,
          hiddenAt: true,
          senderId: true,
          receiverId: true,
        },
      });
    }

    if (action === 'DELETE') {
      updatedMessage = await this.prisma.message.update({
        where: { id: messageId },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
        },
        select: {
          id: true,
          isDeleted: true,
          deletedAt: true,
          senderId: true,
          receiverId: true,
        },
      });
    }

    return { updatedMessage, messages };
  }

  async filterBadWords(message: string): Promise<string> {
      const words = await this.prisma.bannedWords.findMany();

      const normalize = (text: string) =>
        text
          .toLowerCase()
          .replace(/[@]/g, "a")
          .replace(/0/g, "o")
          .replace(/1/g, "i")
          .replace(/3/g, "e")
          .replace(/4/g, "a")
          .replace(/5/g, "s")
          .replace(/7/g, "t")
          .replace(/[^a-z]/g, ""); // buang semua non-huruf

      let filtered = message;

      for (const { word } of words) {
        const normalizedWord = normalize(word);
        const normalizedMsg = normalize(message);

        if (normalizedMsg.includes(normalizedWord)) {
          const pattern = word
            .split("")
            .map((ch) => ch + "[^a-zA-Z0-9]*") // allow anything antar huruf
            .join("");
          const regex = new RegExp(pattern, "gi");
          filtered = filtered.replace(regex, (match) => {
            return match[0] + "*".repeat(match.replace(/[^a-zA-Z0-9]/g, "").length - 1);
          });
        }
      }

    return filtered;
  }
}
