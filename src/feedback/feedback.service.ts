import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { PrismaClient, User } from '@prisma/client';

import { errorHandler, getUtcDateTime, serviceData } from 'src/common/utils';
import { PaginationTypes } from 'src/types';

import * as messages from 'src/common/messages.json';
import { PostFeedbackDTO } from './dto';

@Injectable()
export class FeedbackService {
  constructor(@Inject('bipi') private readonly prisma: PrismaClient) {}

  async findAll(query: PaginationTypes) {
    try {
      const list = await this.prisma.feedback.findMany({
        where: { isDeleted: false },
        include: {
          feedbackAttachment: true,
        },
        skip: parseInt(query.page)
          ? (parseInt(query.page) - 1) * parseInt(query.limit)
          : 0,
        take: parseInt(query.limit),
      });

      return serviceData(
        messages.eng.feedback['get-feedback-success'],
        HttpStatus.OK,
        list,
      );
    } catch (error) {
      return errorHandler(messages.eng.feedback['get-feedback-fail'], error);
    }
  }

  async findOne(id: string) {
    try {
      const data = await this.prisma.feedback.findFirstOrThrow({
        where: { id },
        include: { feedbackAttachment: true },
      });

      return serviceData(
        messages.eng.feedback['get-feedback-success'],
        HttpStatus.OK,
        data,
      );
    } catch (error) {
      console.error(error);
      return errorHandler(messages.eng.feedback['get-feedback-fail'], error);
    }
  }

  async create(dto: PostFeedbackDTO) {
    const { subject, description, screenshots, email } = dto;
    try {
      const feedback = await this.prisma.feedback.create({
        data: {
          subject,
          description,
          createdBy: email,
          createdAt: getUtcDateTime(),
        },
      });

      if (feedback && screenshots && screenshots.length > 0) {
        await Promise.all(
          screenshots.map(async (data, index) => {
            return await this.prisma.feedbackAttachment.create({
              data: {
                feedbackId: feedback.id,
                name: data.name || 'attachment_' + subject + (index + 1),
                url: data.url || '-',
                notes: data.notes || '',
                createdBy: email,
                createdAt: getUtcDateTime(),
              },
            });
          }),
        );
      }

      const createdFeedback = await this.prisma.feedback.findFirst({
        where: { id: feedback.id },
      });

      return serviceData(
        messages.eng.feedback['create-feedback-success'],
        HttpStatus.CREATED,
        createdFeedback,
      );
    } catch (error) {
      return errorHandler(messages.eng.feedback['create-feedback-fail'], error);
    }
  }

  async remove(id: string, user: User) {
    try {
      const isExist = await this.prisma.feedback.findFirst({ where: { id } });

      if (!isExist) {
        return serviceData(
          messages.eng.feedback['remove-feedback-fail'],
          HttpStatus.BAD_REQUEST,
          { message: 'feedback data not found' },
        );
      }

      const removed = await this.prisma.feedback.update({
        where: { id },
        data: {
          isDeleted: true,
          deletedAt: getUtcDateTime(),
          deletedBy: user.id,
        },
      });

      return serviceData(
        messages.eng.feedback['remove-feedback-success'],
        HttpStatus.CREATED,
        removed,
      );
    } catch (error) {
      return errorHandler(messages.eng.feedback['remove-feedback-fail'], error);
    }
  }

  async update(id: string, dto: PostFeedbackDTO, user: User) {
    try {
      const find = await this.prisma.feedback.findFirstOrThrow({
        where: { id },
      });

      const { subject, description, screenshots } = dto;

      const update = await this.prisma.feedback.update({
        where: { id },
        data: {
          subject,
          description,
          updatedAt: getUtcDateTime(),
          updatedBy: user.id,
        },
      });

      if (update && screenshots) {
        const remove = await this.prisma.feedbackAttachment.deleteMany({
          where: { feedbackId: find.id },
        });

        if (screenshots.length > 0) {
          await Promise.all(
            screenshots.map(async (data, index) => {
              return await this.prisma.feedbackAttachment.create({
                data: {
                  feedbackId: id,
                  name: data.name || 'attachment_' + subject + (index + 1),
                  url: data.url || '-',
                  notes: data.notes || '',
                  createdBy: user.id,
                  createdAt: getUtcDateTime(),
                },
              });
            }),
          );
        }
      }

      return serviceData(
        messages.eng.feedback['update-feedback-success'],
        HttpStatus.CREATED,
        update,
      );
    } catch (error) {
      return errorHandler(messages.eng.feedback['update-feedback-fail'], error);
    }
  }
}
