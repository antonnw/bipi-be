import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  UseGuards,
  Req,
  Res,
  Param,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { User } from '@prisma/client';

import { GetUser } from 'src/common/decorators';
import { JwtGuard } from 'src/common/guards';
import { LoggerService } from 'src/logger/logger.service';
import { HotelsService } from './hotels.service';
import { CreateHotelDto, UpdateHotelDto } from './dto';

@Controller('hotels')
export class HotelsController {
  constructor(
    private readonly hotelsService: HotelsService,
    private loggerService: LoggerService,
  ) {}

  @UseGuards(JwtGuard)
  @Post()
  async create(
    @GetUser() user: User,
    @Body() dto: CreateHotelDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.hotelsService.create(dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Hotel',
      'create',
      serviceData.res['error'] ?? null,
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get()
  async findAll(@Req() request: Request, @Res() response: Response) {
    const serviceData = await this.hotelsService.findAll();

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Hotel',
      'findAll',
      serviceData.res['error'] ?? null,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.hotelsService.findOne(id);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Hotel',
      'findOne',
      serviceData.res['error'] ?? null,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Patch(':id')
  async update(
    @GetUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateHotelDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.hotelsService.update(id, dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Hotel',
      'update',
      serviceData.res['error'] ?? null,
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Delete(':id')
  async remove(
    @GetUser() user: User,
    @Param('id') id: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.hotelsService.remove(id, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Hotel',
      'delete',
      serviceData.res['error'] ?? null,
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
