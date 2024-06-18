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
  Query,
  Param,
} from '@nestjs/common';
import { Request, Response } from 'express';

import { User } from '@prisma/client';
import { GetUser } from 'src/common/decorators';
import { JwtGuard } from 'src/common/guards';

import { ItineraryService } from './itinerary.service';
import { LoggerService } from 'src/logger/logger.service';
import { CreateItineraryDto, CreateTripDto, UploadFileDto } from './dto';
import { QueryItineraryTypes } from './types';
import { AnonymousGuard } from 'src/auth/guards';

@Controller('itinerary')
export class ItineraryController {
  constructor(
    private itineraryService: ItineraryService,
    private loggerService: LoggerService,
  ) {}

  @UseGuards(JwtGuard)
  @Get()
  async findAll(
    @Req() request: Request,
    @Query() query: QueryItineraryTypes,
    @Res() response: Response,
  ) {
    const serviceData = await this.itineraryService.findAll(query);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Itinerary',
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
    const serviceData = await this.itineraryService.findOne(id);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Itinerary',
      'findOne',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get(':id/read')
  async read(
    @Param('id') id: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.itineraryService.readItinerary(id);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Itinerary',
      'readItinerary',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Get(':id/trips')
  async findTripsByItineraryId(
    @Param('id') id: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.itineraryService.findTripByItinerary(id);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Itinerary Trips',
      'find Trips By Itinereary Id',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Post()
  async createItinerary(
    @GetUser() user: User,
    @Body() dto: CreateItineraryDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.itineraryService.createItinerary(dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Itinerary',
      'createItinerary',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Delete(':id')
  async removeItinerary(
    @GetUser() user: User,
    @Param('id') id: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.itineraryService.removeItinerary(id, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Itinerary',
      'removeItinerary',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Patch(':id')
  async updateItnerary(
    @GetUser() user: User,
    @Param('id') id: string,
    @Body() dto: CreateItineraryDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.itineraryService.updateItinerary(
      id,
      dto,
      user,
    );

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Itinerary',
      'updateItinerary',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Post('trip')
  async createTrip(
    @GetUser() user: User,
    @Body() dto: CreateTripDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.itineraryService.createTrip(dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Trip',
      'createTrip',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Delete('trip/:id')
  async removeTrip(
    @GetUser() user: User,
    @Param('id') id: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.itineraryService.removeTrip(id, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Trip',
      'removeTrip',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Patch('trip/:id')
  async updateTrip(
    @Param('id') id: string,
    @Body() dto: CreateTripDto,
    @GetUser() user: User,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.itineraryService.updateTrip(id, dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Trip',
      'updateTrip',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Post('file/upload')
  async uploadFile(
    @GetUser() user: User,
    @Body() dto: UploadFileDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.itineraryService.uploadFile(dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Itinerary',
      'UploadFileItineraryTrip',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Post('file/delete')
  async deleteFile(
    @GetUser() user: User,
    @Body() dto: UploadFileDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.itineraryService.deleteFile(dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Itinerary',
      'DeleteFileItineraryTrip',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(AnonymousGuard)
  @Get('open/public')
  async findAllPub(
    @Req() request: Request,
    @Query() query: QueryItineraryTypes,
    @Res() response: Response,
  ) {
    const serviceData = await this.itineraryService.findAll(query);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Itinerary',
      'findAllPub',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(AnonymousGuard)
  @Get('open/public/:id')
  async findOnePub(
    @Param('id') id: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.itineraryService.findOne(id);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Itinerary',
      'findOnePub',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
