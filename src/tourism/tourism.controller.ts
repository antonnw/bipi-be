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
import { TourismService } from './tourism.service';
import { CreateTourismDto, UpdateTourismDto } from './dto';

@Controller('tourism')
export class TourismController {
  constructor(
    private readonly tourismService: TourismService,
    private loggerService: LoggerService,
  ) {}

  @UseGuards(JwtGuard)
  @Post()
  async create(
    @GetUser() user: User,
    @Body() dto: CreateTourismDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.tourismService.create(dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Tourism',
      'create',
      serviceData.res['error'] ?? null,
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get()
  async findAll(@Req() request: Request, @Res() response: Response) {
    const serviceData = await this.tourismService.findAll();

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Tourism',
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
    const serviceData = await this.tourismService.findOne(id);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Tourism',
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
    @Body() dto: UpdateTourismDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.tourismService.update(id, dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Tourism',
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
    const serviceData = await this.tourismService.remove(id, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Tourism',
      'delete',
      serviceData.res['error'] ?? null,
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
