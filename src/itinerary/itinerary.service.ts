import { Injectable, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { User } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

import {
  errorHandler,
  serviceData,
  getUtcDateTime,
  convertTimeZone,
  Constants,
} from 'src/common/utils';

import * as messages from 'src/common/messages.json';
import {
  ActivitiesDto,
  CreateItineraryDto,
  CreateTripDto,
  CulinaryDto,
  LodgingDto,
  TransportationDto,
  UploadFileDto,
} from './dto';
import { QueryItineraryTypes } from './types';
import { AssetsDirEnum, TripCategory } from 'src/common/enum';
import { FileHandlerService } from 'src/file-hander/file-handler.service';

@Injectable()
export class ItineraryService {
  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
    private fileHandler: FileHandlerService,
  ) {}

  async findAll(query?: QueryItineraryTypes) {
    try {
      const itineraries = await this.prisma.itinerary.findMany({
        where: {
          isDeleted: false,
          ...(query && query.userId && { userId: query.userId }),
        },
        select: {
          id: true,
          name: true,
          code: true,
          startDate: true,
          endDate: true,
          color: true,
          createdAt: true,
          createdBy: true,
          user: {
            select: {
              id: true,
              email: true,
              username: true,
              traveler: {
                select: {
                  name: true,
                  phone: true,
                  gender: true,
                  birthDate: true,
                },
              },
            },
          },
          itineraryTrip: {
            select: {
              id: true,
              title: true,
              subTitle: true,
              categoryTrip: true,
              color: true,
              startDate: true,
              endDate: true,
              notes: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: parseInt(query.limit),
      });

      return serviceData(
        messages.eng.itinerary['get-itineraries-success'],
        HttpStatus.OK,
        itineraries,
      );
    } catch (error) {
      return errorHandler(
        messages.eng.itinerary['get-itineraries-fail'],
        error,
      );
    }
  }

  async findOne(id: string) {
    try {
      const itinerary = await this.prisma.itinerary.findFirstOrThrow({
        where: { id, isDeleted: false },
        select: {
          id: true,
          name: true,
          code: true,
          startDate: true,
          endDate: true,
          destinationCountry: true,
          createdAt: true,
          createdBy: true,
          itineraryTrip: {
            select: {
              id: true,
              title: true,
              subTitle: true,
              categoryTrip: true,
              startDate: true,
              endDate: true,
              startDateTz: true,
              endDateTz: true,
              startCityorCountry: true,
              endCityorCountry: true,
              notes: true,
              createdAt: true,
              tripAttachment: {
                select: {
                  id: true,
                  name: true,
                  url: true,
                  notes: true,
                },
              },
              tripGuest: {
                select: {
                  id: true,
                  name: true,
                  title: true,
                  phoneNumber: true,
                  email: true,
                  gender: true,
                  birthDate: true,
                },
              },
              tripTransportation: {
                select: {
                  id: true,
                  name: true,
                  type: true,
                  departTerminal: true,
                  departGate: true,
                  arriveTerminal: true,
                  arriveGate: true,
                  seat: true,
                  notes: true,
                },
              },
              tripAccomodation: {
                select: {
                  id: true,
                  name: true,
                  type: true,
                  address: true,
                  checkIn: true,
                  checkOut: true,
                  roomNumber: true,
                  notes: true,
                },
              },
              tripAttraction: {
                select: {
                  id: true,
                  name: true,
                  type: true,
                  address: true,
                  price: true,
                  currency: true,
                  notes: true,
                },
              },
              tripCulinary: {
                select: {
                  id: true,
                  name: true,
                  type: true,
                  address: true,
                  price: true,
                  notes: true,
                },
              },
            },
          },
          user: {
            select: {
              id: true,
              email: true,
              username: true,
              traveler: {
                select: {
                  name: true,
                  phone: true,
                  gender: true,
                  birthDate: true,
                },
              },
            },
          },
        },
      });

      return serviceData(
        messages.eng.itinerary['get-itineraries-success'],
        HttpStatus.OK,
        itinerary,
      );
    } catch (error) {
      return errorHandler(messages.eng.itinerary['get-itinerary-fail'], error);
    }
  }

  async findTripByItinerary(itineraryId: string) {
    try {
      const trips = await this.prisma.itineraryTrip.findMany({
        where: { itineraryId },
        select: {
          id: true,
          title: true,
          subTitle: true,
          startDate: true,
          endDate: true,
          startDateTz: true,
          endDateTz: true,
          categoryTrip: true,
          totalGuest: true,
          notes: true,
          color: true,
          createdAt: true,
        },
      });

      return serviceData(
        messages.eng.itinerary['get-trips-success'],
        HttpStatus.OK,
        trips,
      );
    } catch (error) {
      return errorHandler(messages.eng.itinerary['get-trips-fail'], error);
    }
  }

  async createItinerary(dto: CreateItineraryDto, user: User) {
    try {
      const normalizedStartDate = this.normalizeDate(new Date(dto.startDate));
      const normalizedEndDate = this.normalizeDate(new Date(dto.endDate));

      const checkItineraryByDate = await this.prisma.itinerary.findMany({
        where: {
          isDeleted: false,
          userId: user.id,
          OR: [
            {
              startDate: { lte: normalizedEndDate },
              endDate: { gte: normalizedStartDate },
            },
            {
              startDate: {
                lte: normalizedEndDate,
                gte: normalizedStartDate,
              },
            },
            {
              endDate: {
                lte: normalizedEndDate,
                gte: normalizedStartDate,
              },
            },
          ],
        },
      });

      if (checkItineraryByDate.length > 0) {
        return serviceData('Date duplicated..', HttpStatus.FORBIDDEN, null, {
          message: 'the date you choose is already have itinerary',
        });
      }

      const itinerary = await this.prisma.itinerary.create({
        data: {
          name: dto.name,
          code: this.generateCodeItinerary(),
          userId: user.id,
          startDate: new Date(dto.startDate),
          endDate: new Date(dto.endDate),
          color: dto.color ? dto.color : null,
          destinationCountry: dto.destinationCountry,
          createdBy: user.id,
          createdAt: getUtcDateTime(),
          updatedAt: null,
        },
      });

      if (dto.trips && dto.trips.length > 0) {
        await Promise.all(
          dto.trips.map(async (trip) => {
            return await this.prisma.itineraryTrip.create({
              data: {
                title: trip.title,
                itineraryId: itinerary.id,
                subTitle: trip.subtitle,
                startDate: new Date(trip.startDate),
                endDate: new Date(trip.endDate),
                startDateTz: trip.startDateTimezone,
                endDateTz: trip.endDateTimezone,
                categoryTrip: trip.categoryTrip,
                totalGuest: trip.totalGuest,
                color: trip.color,
                notes: trip.notes,
                createdAt: new Date(),
                createdBy: user.id,
                updatedAt: null,
              },
            });
          }),
        );
      }

      const newItinerary = await this.prisma.itinerary.findFirstOrThrow({
        where: { id: itinerary.id },
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
          createdAt: true,
          createdBy: true,
          itineraryTrip: {
            select: {
              id: true,
              title: true,
              subTitle: true,
              categoryTrip: true,
              startDate: true,
              endDate: true,
              startDateTz: true,
              endDateTz: true,
              notes: true,
              createdAt: true,
            },
          },
          user: {
            select: {
              id: true,
              email: true,
              username: true,
              traveler: {
                select: {
                  name: true,
                  phone: true,
                  gender: true,
                  birthDate: true,
                },
              },
            },
          },
        },
      });

      return serviceData(
        messages.eng.itinerary['create-itinerary-success'],
        HttpStatus.CREATED,
        newItinerary,
      );
    } catch (error) {
      return errorHandler(
        messages.eng.itinerary['create-itinerary-fail'],
        error,
      );
    }
  }

  async removeItinerary(id: string, user: User) {
    try {
      const itinerary = await this.prisma.itinerary.update({
        where: { id },
        data: {
          isDeleted: true,
          deletedAt: getUtcDateTime(),
          deletedBy: user.id,
        },
      });

      await this.prisma.itineraryTrip.updateMany({
        where: { itineraryId: itinerary.id },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
          deletedBy: user.id,
        },
      });

      return serviceData(
        messages.eng.itinerary['remove-itinerary-success'],
        HttpStatus.OK,
      );
    } catch (error) {
      return errorHandler(
        messages.eng.itinerary['remove-itinerary-fail'],
        error,
      );
    }
  }

  async updateItinerary(id: string, dto: CreateItineraryDto, user: User) {
    try {
      const itinerary = await this.prisma.itinerary.update({
        where: { id },
        data: {
          name: dto.name,
          startDate: new Date(dto.startDate),
          endDate: new Date(dto.endDate),
          updatedAt: getUtcDateTime(),
          updatedBy: user.id,
        },
      });

      const updatedItinerary = await this.prisma.itinerary.findFirstOrThrow({
        where: { id: itinerary.id },
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
          createdAt: true,
          createdBy: true,
          user: {
            select: {
              id: true,
              email: true,
              username: true,
              traveler: {
                select: {
                  name: true,
                  phone: true,
                  gender: true,
                  birthDate: true,
                },
              },
            },
          },
          itineraryTrip: {
            select: {
              id: true,
              title: true,
              subTitle: true,
              startDate: true,
              endDate: true,
              notes: true,
              createdAt: true,
            },
          },
        },
      });

      return serviceData(
        'Update Article Success',
        HttpStatus.OK,
        updatedItinerary,
      );
    } catch (error) {
      return errorHandler(
        messages.eng.itinerary['update-itinerary-fail'],
        error,
      );
    }
  }

  async createTrip(dto: CreateTripDto, user: User) {
    try {
      const trip = await this.prisma.itineraryTrip.create({
        data: {
          itineraryId: dto.itineraryId,
          title: dto.title,
          subTitle: dto.subtitle,
          startDate: new Date(dto.startDate),
          endDate: new Date(dto.endDate),
          startDateTz: dto.startDateTimezone,
          endDateTz: dto.endDateTimezone,
          categoryTrip: dto.categoryTrip,
          totalGuest: dto.totalGuest,
          notes: dto.notes,
          color: dto.color,
          createdAt: new Date(),
          createdBy: user.id,
          updatedAt: null,
        },
      });

      const newTrip = await this.prisma.itineraryTrip.findFirstOrThrow({
        where: { id: trip.id },
        select: {
          id: true,
          title: true,
          subTitle: true,
          startDate: true,
          endDate: true,
          color: true,
          totalGuest: true,
          notes: true,
          createdAt: true,
          createdBy: true,
        },
      });

      if (dto.guestTrip && dto.guestTrip.length > 0) {
        await Promise.all(
          dto.guestTrip.map(async (guest) => {
            return await this.prisma.tripGuest.create({
              data: {
                itineraryTripId: newTrip.id,
                name: guest.guest_name,
                title: guest.guest_title,
                email: guest.guest_email,
                phoneNumber: guest.guest_phone,
                gender: guest.guest_title === 'Mr' ? 'Male' : 'Female',
                identificationType: guest.guest_id_type,
                identificationNumber: guest.guest_id_number,
                identificationValidUntil: null,
                birthDate: new Date(guest.guest_birthdate),
                notes: '-',
                createdAt: new Date(),
                createdBy: user.id,
              },
            });
          }),
        );
      }

      if (dto.attachmentTrip && dto.attachmentTrip.length > 0) {
        await Promise.all(
          dto.attachmentTrip.map(async (file) => {
            return await this.prisma.tripAttachment.create({
              data: {
                itineraryTripId: newTrip.id,
                name: file.name,
                url: file.url,
                notes: '-',
                createdAt: new Date(),
                createdBy: user.id,
              },
            });
          }),
        );
      }

      if (
        dto.categoryTrip === TripCategory.TRANSPORTATION &&
        dto.extensionsData.length > 0
      ) {
        await Promise.all(
          dto.extensionsData.map(async (payload: TransportationDto) => {
            return await this.prisma.tripTransportation.create({
              data: {
                itineraryTripId: newTrip.id,
                name: payload.name,
                type: payload.type,
                departTerminal: payload.departTerminal,
                departGate: payload.departGate,
                arriveTerminal: payload.arriveTerminal,
                arriveGate: payload.arriveGate,
                seat: payload.seat,
                notes: payload.notes,
                travelAgencyName: payload?.travelAgencyName ?? null,
                travelAgencyPhone: payload?.travelAgencyPhone ?? null,
                travelAgencyEmail: payload?.travelAgencyEmail ?? null,
                travelAgencyContactName:
                  payload?.travelAgencyContactName ?? null,
                travelAgencyCode: payload?.travelAgencyConfirmationCode ?? null,
                travelAgencyUrl: payload?.travelAgencyUrl ?? null,
                createdAt: new Date(),
                createdBy: user.id,
              },
            });
          }),
        );
      }

      if (
        dto.categoryTrip === TripCategory.LODGING &&
        dto.extensionsData.length > 0
      ) {
        await Promise.all(
          dto.extensionsData.map(async (payload: LodgingDto) => {
            return await this.prisma.tripAccomodation.create({
              data: {
                itineraryTripId: newTrip.id,
                name: payload?.name,
                type: payload?.type,
                checkIn: new Date(payload.checkIn),
                checkOut: new Date(payload.checkOut),
                roomNumber: payload?.roomNumber,
                address: payload?.address,
                notes: payload?.notes,
                travelAgencyName: payload?.travelAgencyName ?? null,
                travelAgencyPhone: payload?.travelAgencyPhone ?? null,
                travelAgencyEmail: payload?.travelAgencyEmail ?? null,
                travelAgencyContactName:
                  payload?.travelAgencyContactName ?? null,
                travelAgencyCode: payload?.travelAgencyConfirmationCode ?? null,
                travelAgencyUrl: payload?.travelAgencyUrl ?? null,
                createdAt: new Date(),
                createdBy: user.id,
              },
            });
          }),
        );
      }

      if (
        dto.categoryTrip === TripCategory.ACTIVITIES &&
        dto.extensionsData.length > 0
      ) {
        await Promise.all(
          dto.extensionsData.map(async (payload: ActivitiesDto) => {
            return await this.prisma.tripAttraction.create({
              data: {
                itineraryTripId: newTrip.id,
                name: payload.name,
                type: payload.type,
                currency: payload.currency,
                price: payload.price,
                address: payload.address,
                notes: payload.notes,
                travelAgencyName: payload?.travelAgencyName ?? null,
                travelAgencyPhone: payload?.travelAgencyPhone ?? null,
                travelAgencyEmail: payload?.travelAgencyEmail ?? null,
                travelAgencyContactName:
                  payload?.travelAgencyContactName ?? null,
                travelAgencyCode: payload?.travelAgencyConfirmationCode ?? null,
                travelAgencyUrl: payload?.travelAgencyUrl ?? null,
                createdAt: new Date(),
                createdBy: user.id,
              },
            });
          }),
        );
      }

      if (
        dto.categoryTrip === TripCategory.CULINARY &&
        dto.extensionsData.length > 0
      ) {
        await Promise.all(
          dto.extensionsData.map(async (payload: CulinaryDto) => {
            return await this.prisma.tripCulinary.create({
              data: {
                itineraryTripId: newTrip.id,
                name: payload.name,
                type: payload.type,
                price: payload.price,
                currency: payload.currency,
                address: payload.address,
                notes: payload.notes,
                travelAgencyName: payload?.travelAgencyName ?? null,
                travelAgencyPhone: payload?.travelAgencyPhone ?? null,
                travelAgencyEmail: payload?.travelAgencyEmail ?? null,
                travelAgencyContactName:
                  payload?.travelAgencyContactName ?? null,
                travelAgencyCode: payload?.travelAgencyConfirmationCode ?? null,
                travelAgencyUrl: payload?.travelAgencyUrl ?? null,
                createdAt: new Date(),
                createdBy: user.id,
              },
            });
          }),
        );
      }

      return serviceData(
        messages.eng.itinerary['create-trip-success'],
        HttpStatus.CREATED,
        newTrip,
      );
    } catch (error) {
      return errorHandler(messages.eng.itinerary['create-trip-fail'], error);
    }
  }

  async uploadFile(dto: UploadFileDto, user: User) {
    const MAX_FILE_SIZE_MB = 2; // Misalnya, batas maksimum adalah 10 MB
    const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024; // Ubah ke bytes

    const fileSizeBytes = Buffer.byteLength(dto.base64Image, 'base64');
    if (fileSizeBytes > MAX_FILE_SIZE_BYTES) {
      return serviceData(
        'File size exceeds the maximum allowed limit',
        HttpStatus.BAD_REQUEST,
        '',
      );
    }

    const localDestination = AssetsDirEnum.ITINERARY_FILES_LOCAL;
    const remoteSubFolder = `${user.username}/${dto.itineraryId}`;
    const remoteDestination =
      AssetsDirEnum.ITINERARY_FILES_FTP + `${remoteSubFolder}/`;

    try {
      const generateFileName = this.fileHandler.handleAssetUpload(
        dto.base64Image,
        localDestination,
        dto.name,
      );

      const uploadReq = await this.fileHandler.uploadAssetFTP(
        generateFileName,
        localDestination,
        remoteDestination,
      );

      if (!uploadReq.success) {
        this.fileHandler.deleteAssetFile(localDestination + generateFileName);
        return serviceData(uploadReq.error, 553, '');
      }

      const fileName = generateFileName;
      const URL =
        Constants.FTP_ASSET_DOMAIN +
        `itinerary/${remoteSubFolder}/` +
        generateFileName;
      this.fileHandler.deleteAssetFile(localDestination + generateFileName);

      return serviceData('Upload File Success', HttpStatus.OK, {
        name: fileName,
        url: URL,
      });
    } catch (error) {
      return errorHandler(
        messages.eng.itinerary['upload-file-trip-fail'],
        error,
      );
    }
  }

  async deleteFile(dto: UploadFileDto, user: User) {
    const remoteSubFolder = `${user.username}/${dto.itineraryId}`;
    const remoteDestination =
      AssetsDirEnum.ITINERARY_FILES_FTP + `${remoteSubFolder}/`;

    try {
      const isFileExist = await this.fileHandler.checkAssetFTPExist(
        remoteDestination + dto.name,
      );
      if (!isFileExist) {
        return serviceData('File do not exists', 553, '');
      }

      const remove = await this.fileHandler.removeAssetFTP(
        `${remoteDestination}${dto.name}`,
      );

      return serviceData(remove.message, HttpStatus.OK, {
        message: `${remove.code} Delete ${dto.name} suceess`,
      });
    } catch (error) {
      return errorHandler(
        messages.eng.itinerary['delete-file-trip-fail'],
        error,
      );
    }
  }

  private normalizeDate(date: Date): Date {
    return new Date(date.toISOString().split('T')[0]);
  }

  private generateCodeItinerary(): string {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let code = '';

    // Generate first 3 letters
    for (let i = 0; i < 3; i++) {
      code += letters.charAt(Math.floor(Math.random() * letters.length));
    }

    // Generate next 3 digits
    for (let i = 0; i < 3; i++) {
      code += Math.floor(Math.random() * 10);
    }

    return code;
  }
}
