import {
  Controller,
  Get,
  Patch,
  Delete,
  UseGuards,
  Req,
  Res,
  Param,
  Query,
} from '@nestjs/common';
import { query, Request, Response } from 'express';
import { User } from '@prisma/client';

import { GetUser } from 'src/common/decorators';
import { JwtGuard } from 'src/common/guards';
import { NotificationsService } from './notifications.service';
import { LoggerService } from 'src/logger/logger.service';

@Controller('notifications')
export class NotificationsController {
  constructor(
    private NotificationsService: NotificationsService,
    private loggerService: LoggerService,
  ) {}

  @UseGuards(JwtGuard)
  @Get()
  async findAll(
    @GetUser() user: User,
    @Req() request: Request,
    @Query() query,
    @Res() response: Response,
  ) {
    const serviceData = await this.NotificationsService.findAll(query, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Notification',
      'findAll',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Patch('/:id')
  async readNotification(
    @GetUser() user: User,
    @Req() request: Request,
    @Res() response: Response,
    @Param() params: { id: string },
  ) {
    const serviceData = await this.NotificationsService.readNotification(
      params.id,
      user,
    );

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Notification',
      'readNotification',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Patch('/action/readAll')
  async readAllNotifications(
    @GetUser() user: User,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.NotificationsService.readAllNotifications(
      user,
    );

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Notification',
      'readAllNotification',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Delete('/:id')
  async remove(
    @GetUser() user: User,
    @Req() request: Request,
    @Res() response: Response,
    @Param() params: { id: string },
  ) {
    const serviceData = await this.NotificationsService.remove(params.id, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Notification',
      'delete',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Delete('/action/removeAllReaded')
  async removeAllReaded(
    @GetUser() user: User,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.NotificationsService.removeAllReaded(user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Notification',
      'removeAllReaded',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
