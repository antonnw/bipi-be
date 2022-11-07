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
import { ArticlesService } from './articles.service';
import { CreateArticleDto, UpdateArticleDto } from './dto';

@Controller('articles')
export class ArticlesController {
  constructor(
    private readonly articlesService: ArticlesService,
    private loggerService: LoggerService,
  ) {}

  @UseGuards(JwtGuard)
  @Post()
  async create(
    @GetUser() user: User,
    @Body() dto: CreateArticleDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.create(dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'create',
      serviceData.res['error'] ?? null,
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get()
  async findAll(@Req() request: Request, @Res() response: Response) {
    const serviceData = await this.articlesService.findAll();

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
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
    const serviceData = await this.articlesService.findOne(id);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'findOne',
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Patch(':id')
  async update(
    @GetUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateArticleDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.update(id, dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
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
    const serviceData = await this.articlesService.remove(id, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'delete',
      serviceData.res['error'] ?? null,
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
