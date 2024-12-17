import { Controller, Get, Query, Req, Res, UseGuards } from '@nestjs/common';
import { Request, Response } from 'express';

import { ChatService } from './chat.service';

import { LoggerService } from 'src/logger/logger.service';
import { JwtGuard } from 'src/common/guards';
import { PaginationTypes } from 'src/types';
import { GetUser } from 'src/common/decorators';
import { User } from '@prisma/client';

@Controller('chat')
export class ChatController {
  constructor(
    private chatService: ChatService,
    private loggerService: LoggerService,
  ) {}

  @UseGuards(JwtGuard)
  @Get()
  async findAll(
    @Req() request: Request,
    @Query() query: PaginationTypes,
    @Res() response: Response,
    @GetUser() user: User,
  ) {
    const serviceData = await this.chatService.getUserChatList(user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Chat',
      'findAllByUser',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
