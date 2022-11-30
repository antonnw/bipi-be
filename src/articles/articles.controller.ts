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
  Query,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { User } from '@prisma/client';

import { GetUser } from 'src/common/decorators';
import { JwtGuard } from 'src/common/guards';
import { LoggerService } from 'src/logger/logger.service';
import { ArticlesService } from './articles.service';
import { CreateArticleDto, UpdateArticleDto, CommentArticleDto } from './dto';

@Controller('articles')
export class ArticlesController {
  constructor(
    private readonly articlesService: ArticlesService,
    private loggerService: LoggerService,
  ) {}

  // @UseGuards(JwtGuard)
  // @Post()
  // async create(
  //   @GetUser() user: User,
  //   @Body() dto: CreateArticleDto,
  //   @Req() request: Request,
  //   @Res() response: Response,
  // ) {
  //   const serviceData = await this.articlesService.create(dto, user);

  //   await this.loggerService.logToDatabase(
  //     request,
  //     serviceData.res,
  //     serviceData.activity,
  //     'Article',
  //     'create',
  //     serviceData['errorNotes'],
  //     user,
  //   );

  //   return response.status(serviceData.res.code).json(serviceData.res);
  // }

  @Get()
  async findAll(
    @Req() request: Request,
    @Query() query,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.findAll(query);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'findAll',
      serviceData['errorNotes'],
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

  // @UseGuards(JwtGuard)
  // @Patch(':id')
  // async update(
  //   @GetUser() user: User,
  //   @Param('id') id: string,
  //   @Body() dto: UpdateArticleDto,
  //   @Req() request: Request,
  //   @Res() response: Response,
  // ) {
  //   const serviceData = await this.articlesService.update(id, dto, user);

  //   await this.loggerService.logToDatabase(
  //     request,
  //     serviceData.res,
  //     serviceData.activity,
  //     'Article',
  //     'update',
  //     serviceData['errorNotes'],
  //     user,
  //   );

  //   return response.status(serviceData.res.code).json(serviceData.res);
  // }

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
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get('/categories')
  async getCategories(@Req() request: Request, @Res() response: Response) {
    const serviceData = await this.articlesService.getCategories();

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'getCategories',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get('/tags')
  async getTags(@Req() request: Request, @Query() query, @Res() response: Response) {
    const serviceData = await this.articlesService.getTags(query);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'getTags',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get()
  async getCountries(@Req() request: Request, @Res() response: Response) {
    const serviceData = await this.articlesService.getCountries();

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'getCountries',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get()
  async getCities(
    @Req() request: Request,
    @Query() query: { countryId: string },
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.getCities(query);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'getCities',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Post(':id/like')
  async likeArticle(
    @GetUser() user: User,
    @Param('id') id: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.likeArticle(id, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'like',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Post(':id/bookmark')
  async bookmarkArticle(
    @GetUser() user: User,
    @Param('id') id: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.bookmarkArticle(id, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'bookmark',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Post(':id/comment')
  async commentArticle(
    @GetUser() user: User,
    @Param('id') id: string,
    @Req() request: Request,
    @Body() dto: CommentArticleDto,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.commentArticle(
      id,
      user,
      dto,
    );

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'comment',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Patch('comment/:id')
  async updateComment(
    @GetUser() user: User,
    @Param('id') id: string,
    @Req() request: Request,
    @Body() dto: CommentArticleDto,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.updateComment(
      id,
      dto,
      user,
    );

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'update comment',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Post('comment/:id/like')
  async likeComment(
    @GetUser() user: User,
    @Param('id') id: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.likeComment(id, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'like comment',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
