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
import { UpdateArticleDto, CreateArticleDto, ReadArticleDto } from './dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Articles')
@Controller()
export class ArticlesController {
  constructor(
    private readonly articlesService: ArticlesService,
    private loggerService: LoggerService,
  ) {}

  @UseGuards(JwtGuard)
  @Post('articles')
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
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get('articles/checkSlug')
  async checkSlug(
    @Query('slug') slug: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.checkSlug(slug);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'checkSlug',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get('articles')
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

  @Get('articles/:id')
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
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get('articles/:id/read')
  async readArticle(
    @Param('id') id: string,
    @Req() request: Request,
    @Body() dto: ReadArticleDto,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.readArticle(id, dto);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'readArticle',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Patch('articles/:id')
  async update(
    @GetUser() user: User,
    @Param('id') id: string,
    @Body() dto: CreateArticleDto,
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
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Delete('articles/:id')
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
  async getCategories(
    @Req() request: Request,
    @Query() query,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.getCategories(query);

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
  async getTags(
    @Req() request: Request,
    @Query() query,
    @Res() response: Response,
  ) {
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

  @Get('countries')
  async getCountries(
    @Req() request: Request,
    @Query() query: any,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.getCountries(query);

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

  @Get('provinces')
  async getProvinces(
    @Req() request: Request,
    @Query() query: any,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.getProvinces(query);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'getProvinces',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get('cities')
  async getCities(
    @Req() request: Request,
    @Query() query: any,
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
  @Post('articles/:articleId/like')
  async likeArticle(
    @GetUser() user: User,
    @Param('articleId') articleId: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.likeArticle(articleId, user);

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
  @Get('liked/articles')
  async getLikedArticles(
    @GetUser() user: User,
    @Req() request: Request,
    @Query() query: any,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.getLikedArticles(
      query,
      user,
    );

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'getLikedArticles',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Get('bookmarked/articles')
  async getBookmarkedArticles(
    @GetUser() user: User,
    @Req() request: Request,
    @Query() query: any,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.getBookmarkedArticles(
      query,
      user,
    );

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'getBookmarkedArticles',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Post('articles/:articleId/bookmark')
  async bookmarkArticle(
    @GetUser() user: User,
    @Param('articleId') articleId: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.bookmarkArticle(
      articleId,
      user,
    );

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
}
