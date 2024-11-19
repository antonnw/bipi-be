// eslint-disable-next-line prettier/prettier
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { Request, Response } from 'express';

import { PaginationTypes } from 'src/types';
import { FeedbackService } from './feedback.service';
import { LoggerService } from 'src/logger/logger.service';
import { JwtGuard } from 'src/common/guards';
import { PostFeedbackDTO } from './dto';
import { GetUser } from 'src/common/decorators';
import { User } from '@prisma/client';

@Controller('feedback')
export class FeedbackController {
  constructor(
    private feedbackService: FeedbackService,
    private loggerService: LoggerService,
  ) {}

  @UseGuards(JwtGuard)
  @Get()
  async findAll(
    @Req() request: Request,
    @Query() query: PaginationTypes,
    @Res() response: Response,
  ) {
    const serviceData = await this.feedbackService.findAll(query);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Feedback',
      'findAll',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.feedbackService.findOne(id);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Feedback',
      'findOne',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Post()
  async create(
    @Body() dto: PostFeedbackDTO,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.feedbackService.create(dto);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Feedback',
      'create feedback',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Delete(':id')
  async remove(
    @Param() id: string,
    @Req() request: Request,
    @Res() response: Response,
    @GetUser() user: User,
  ) {
    const serviceData = await this.feedbackService.remove(id, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Feedback',
      'remove feedback',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Patch(':id')
  async update(
    @Param() id: string,
    @Body() dto: PostFeedbackDTO,
    @Req() request: Request,
    @Res() response: Response,
    @GetUser() user: User,
  ) {
    const serviceData = await this.feedbackService.update(id, dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Feedback',
      'update feedback',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
