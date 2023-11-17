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
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { User } from '@prisma/client';

import { GetUser } from 'src/common/decorators';
import { JwtGuard } from 'src/common/guards';
import { LoggerService } from 'src/logger/logger.service';
import { ArticlesService } from './articles.service';
import { CreateArticleDto } from './dto';
import { ApiTags } from '@nestjs/swagger';

import { ActivityLog, ActivityDetail } from 'src/common/enum/activity-log.enum';
import { AnonymousGuard } from 'src/auth/guards';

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

    if (serviceData.res.code === HttpStatus.CREATED) {
      await this.loggerService.logActivity(
        ActivityLog.CREATE,
        user.id,
        ActivityLog.CREATE,
        user.id,
        serviceData.res['data'].id,
        ActivityDetail.CREATE_POST,
      );
    }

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

  @UseGuards(AnonymousGuard)
  @Get('articles')
  async findAll(
    @Req() request: Request,
    @Query() query,
    @Res() response: Response,
    @GetUser() user?: User,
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

    if (user && query?.search) {
      const category = query?.category === 'news' ? 'news' : 'article';

      await this.loggerService.logActivity(
        ActivityLog.SEARCH,
        user.id,
        ActivityLog.SEARCH,
        '',
        '',
        `<strong>${user.username}</strong> searching ${category} by <strong>${query.search}</strong>`,
        `${query.search} ${query.category}`,
      );
    }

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

  @UseGuards(JwtGuard)
  @Post('articles/:id/read')
  async readArticle(
    @GetUser() user: User,
    @Param('id') id: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.readArticle(id, user);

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

    if (serviceData.res.code === HttpStatus.OK) {
      await this.loggerService.logActivity(
        ActivityLog.UPDATE,
        user.id,
        ActivityLog.UPDATE,
        user.id,
        id,
        ActivityDetail.UPDATE_POST,
      );
    }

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

    if (serviceData.res.code === HttpStatus.OK) {
      await this.loggerService.logActivity(
        ActivityLog.DELETE,
        user.id,
        ActivityLog.DELETE,
        user.id,
        id,
        ActivityDetail.DELETE_POST,
      );
    }

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Patch('articles/restore/:id')
  async restore(
    @GetUser() user: User,
    @Param('id') id: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.articlesService.restore(id, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'restore',
      serviceData['errorNotes'],
      user,
    );

    if (serviceData.res.code === HttpStatus.OK) {
      await this.loggerService.logActivity(
        ActivityLog.RESTORE,
        user.id,
        ActivityLog.RESTORE,
        user.id,
        id,
      );
    }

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

    if (serviceData.res.code === HttpStatus.OK) {
      if (serviceData.res['data']?.isLike) {
        await this.loggerService.logActivity(
          ActivityLog.LIKED,
          user.id,
          ActivityLog.LIKED,
          '',
          articleId,
        );
      } else {
        await this.loggerService.logActivity(
          ActivityLog.LIKED,
          user.id,
          ActivityLog.UNLIKED,
          '',
          articleId,
        );
      }
    }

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

    if (serviceData.res.code === HttpStatus.OK) {
      if (serviceData.res['data']?.isBookmarked) {
        await this.loggerService.logActivity(
          ActivityLog.SAVED,
          user.id,
          ActivityLog.SAVED,
          '',
          articleId,
        );
      } else {
        await this.loggerService.logActivity(
          ActivityLog.SAVED,
          user.id,
          ActivityLog.UNSAVED,
          '',
          articleId,
        );
      }
    }

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
