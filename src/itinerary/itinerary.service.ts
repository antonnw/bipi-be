import { Injectable, HttpStatus, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient, User } from '@prisma/client';

// import { PrismaService } from '../prisma/prisma.service';

import {
  errorHandler,
  serviceData,
  getUtcDateTime,
  Constants,
  getFileName,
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
    // private prisma: PrismaService,
    @Inject('bipi') private readonly prisma: PrismaClient,
    private fileHandler: FileHandlerService,
  ) {}

  async findAll(query?: QueryItineraryTypes) {
    try {
      const itineraries = await this.prisma.itinerary.findMany({
        where: {
          isDeleted: false,
          ...(query && query.userId && { userId: query.userId }),
          ...(query &&
            query.createdBy && { user: { username: query.createdBy } }),
          ...(query &&
            query.q && {
              OR: [
                { name: { contains: query.q } },
                { destinationCountry: { contains: query.q } },
                { code: { contains: query.q } },
              ],
            }),
        },
        select: {
          id: true,
          name: true,
          code: true,
          startDate: true,
          endDate: true,
          color: true,
          destinationCountry: true,
          thumbnail: true,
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
                  image: true,
                  thumbnail: true,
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
              startDateTz: true,
              endDateTz: true,
              createdAt: true,
            },
          },
        },
        orderBy: {
          ...(query.popular === 'true'
            ? { totalViews: 'desc' }
            : { createdAt: 'desc' }),
        },
        skip: parseInt(query.page)
          ? (parseInt(query.page) - 1) * parseInt(query.limit)
          : 0,
        take: parseInt(query.limit),
      });

      const topCountry = await this.prisma.itinerary.groupBy({
        by: ['destinationCountry'],
        _count: {
          destinationCountry: true,
        },
        orderBy: {
          _count: {
            destinationCountry: 'desc',
          },
        },
        take: 5,
      });

      const topDestination = await Promise.all(
        topCountry.map(async (destination) => {
          const itineraries = await this.prisma.itinerary.findMany({
            where: { destinationCountry: destination.destinationCountry },
            orderBy: { createdAt: 'desc' },
            take: 5,
          });

          return {
            _count: destination._count.destinationCountry,
            destinationCountry: destination.destinationCountry,
            itineraries,
          };
        }),
      );

      const totalTrips = await this.prisma.itineraryTrip.count({
        where: { isDeleted: false },
      });
      const totalCreator = await this.prisma.itinerary
        .groupBy({
          // where: { isDeleted: false },
          by: ['userId'],
        })
        .then((res) => res.length);

      const totalDestinationByCountry = await this.prisma.itinerary
        .groupBy({
          // where: { isDeleted: false },
          by: ['destinationCountry'],
        })
        .then((res) => res.length);
      const totalCategory = await this.prisma.itineraryTrip
        .groupBy({
          where: { isDeleted: false },
          by: ['categoryTrip'],
        })
        .then((res) => res.length);

      const itinerariesInfo = {
        tripAdventure: totalTrips,
        itineraryCreator: totalCreator,
        destinationTrip: totalDestinationByCountry,
        totalCategory,
      };

      let response = null;

      if (query && query.isLandingPage === 'true') {
        response = {
          itineraries,
          topDestination,
          itinerariesInfo,
        };
      } else {
        response = itineraries;
      }

      return serviceData(
        messages.eng.itinerary['get-itineraries-success'],
        HttpStatus.OK,
        response,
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
          thumbnail: true,
          createdAt: true,
          createdBy: true,
          itineraryTrip: {
            where: { isDeleted: false },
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
              totalGuest: true,
              notes: true,
              color: true,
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
                  identificationType: true,
                  identificationNumber: true,
                  uniqueCode: true,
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
                  travelAgencyName: true,
                  travelAgencyEmail: true,
                  travelAgencyPhone: true,
                  travelAgencyContactName: true,
                  travelAgencyCode: true,
                  travelAgencyUrl: true,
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
                  travelAgencyName: true,
                  travelAgencyEmail: true,
                  travelAgencyPhone: true,
                  travelAgencyContactName: true,
                  travelAgencyCode: true,
                  travelAgencyUrl: true,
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
                  travelAgencyName: true,
                  travelAgencyEmail: true,
                  travelAgencyPhone: true,
                  travelAgencyContactName: true,
                  travelAgencyCode: true,
                  travelAgencyUrl: true,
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
                  travelAgencyName: true,
                  travelAgencyEmail: true,
                  travelAgencyPhone: true,
                  travelAgencyContactName: true,
                  travelAgencyCode: true,
                  travelAgencyUrl: true,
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
                  image: true,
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
        where: { itineraryId, isDeleted: false },
        select: {
          // id: true,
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

      const thumbnailLocalPath = AssetsDirEnum.ITINERARY_FILES_LOCAL;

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
          user: { connect: { id: user.id } },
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

      const thumbnailRemotePath =
        AssetsDirEnum.ITINERARY_FILES_FTP + `${user.username}/${itinerary.id}/`;

      const newItinerary = await this.prisma.itinerary.findFirstOrThrow({
        where: { id: itinerary.id },
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
          createdAt: true,
          createdBy: true,
        },
      });

      const uploadedFileName: string = this.fileHandler.handleAssetUpload(
        dto.thumbnail.base64,
        thumbnailLocalPath,
        dto.thumbnail.name,
      );

      const resultUploadFtp: any = await this.fileHandler.uploadAssetFTP(
        uploadedFileName,
        thumbnailLocalPath,
        thumbnailRemotePath,
      );

      if (resultUploadFtp.success) {
        await this.prisma.itinerary.update({
          where: { id: itinerary.id },
          data: {
            thumbnail:
              Constants.FTP_ASSET_DOMAIN +
              `itinerary/${user.username}/${itinerary.id}/` +
              uploadedFileName,
          },
        });

        this.fileHandler.deleteAssetFile(thumbnailLocalPath + uploadedFileName);
      }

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
    const thumbnailLocalPath = AssetsDirEnum.ITINERARY_FILES_LOCAL;
    const thumbnailRemotePath =
      AssetsDirEnum.ITINERARY_FILES_FTP + `${user.username}/${id}/`;
    let thumbnailName: string;

    try {
      const findItinerary = await this.prisma.itinerary.findFirst({
        where: { id },
      });

      if (!findItinerary) {
        return serviceData('Itinerary not found....', HttpStatus.NOT_FOUND, '');
      }

      const currentThumbnail: string = getFileName(findItinerary?.thumbnail);
      if (dto.thumbnail.name !== currentThumbnail) {
        thumbnailName = this.fileHandler.handleAssetUpload(
          dto.thumbnail.base64,
          thumbnailLocalPath,
          dto.thumbnail.name,
        );

        const resultUploadFtp: any = await this.fileHandler.uploadAssetFTP(
          thumbnailName,
          thumbnailLocalPath,
          thumbnailRemotePath,
        );

        /** dari kode dibawah ini masih belum djalankan karna upload ftp timeout */
        if (resultUploadFtp.success) {
          this.fileHandler.deleteAssetFile(thumbnailLocalPath + thumbnailName);

          const isFileExist = await this.fileHandler.checkAssetFTPExist(
            thumbnailRemotePath + currentThumbnail,
          );

          if (isFileExist) {
            this.fileHandler.removeAssetFTP(
              thumbnailRemotePath + currentThumbnail,
            );
          }
        }
      } else {
        if (currentThumbnail === '') {
          return serviceData(
            messages.eng.article['update-article-fail'],
            HttpStatus.BAD_REQUEST,
            { message: 'Fill the image please..' },
          );
        }
        thumbnailName =
          currentThumbnail; /* set nama thumbnail ke old jika tidak diupdate gambarnya  */
      }

      const thumbnailUrl =
        Constants.FTP_ASSET_DOMAIN +
        `itinerary/${user.username}/${id}/` +
        thumbnailName;

      const itinerary = await this.prisma.itinerary.update({
        where: { id },
        data: {
          name: dto.name,
          startDate: new Date(dto.startDate),
          endDate: new Date(dto.endDate),
          color: dto.color,
          destinationCountry: dto.destinationCountry,
          thumbnail:
            dto.thumbnail.name !== currentThumbnail
              ? thumbnailUrl
              : findItinerary.thumbnail,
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

  async removeTrip(id: string, user: User) {
    try {
      const trip = await this.prisma.itineraryTrip.findFirst({
        where: { id, isDeleted: false },
      });

      if (!trip) {
        return serviceData(
          messages.eng.itinerary['remove-trip-fail'],
          HttpStatus.BAD_REQUEST,
          { message: 'trip not found' },
        );
      }

      const removedTrip = await this.prisma.itineraryTrip.update({
        where: { id },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
          deletedBy: user.id,
        },
      });

      return serviceData(
        messages.eng.itinerary['remove-trip-success'],
        HttpStatus.CREATED,
        removedTrip,
      );
    } catch (error) {
      return errorHandler(messages.eng.itinerary['remove-trip-fail'], error);
    }
  }

  async updateTrip(id: string, dto: CreateTripDto, user: User) {
    try {
      await this.prisma.$transaction(async (tx) => {
        const getItineraryId = await tx.itineraryTrip.findFirst({
          where: { id },
        });

        const remotePath: string =
          AssetsDirEnum.ITINERARY_FILES_FTP +
          `${user.username}/${getItineraryId.itineraryId}/`;

        /** update process start */
        await tx.itineraryTrip.update({
          where: {
            id,
          },
          data: {
            title: dto.title,
            subTitle: dto.subtitle,
            categoryTrip: dto.categoryTrip,
            startDate: new Date(dto.startDate),
            endDate: new Date(dto.endDate),
            startDateTz: dto.startDateTimezone,
            endDateTz: dto.endDateTimezone,
            color: dto.color,
            notes: dto.notes,
            totalGuest: dto.totalGuest,
            updatedAt: new Date(),
            updatedBy: user.id,
          },
        });

        const getGuestByTripId = await this.prisma.tripGuest.findMany({
          where: { itineraryTripId: id },
        });

        if (dto.guestTrip.length > 0) {
          await Promise.all(
            dto.guestTrip.map(async (guest) => {
              const findMatchedGuestByUniqueCode = getGuestByTripId.find(
                (item) => item.uniqueCode === guest.guest_code,
              );

              if (findMatchedGuestByUniqueCode) {
                await tx.tripGuest.update({
                  where: { id: findMatchedGuestByUniqueCode.id },
                  data: {
                    title: guest.guest_title,
                    name: guest.guest_name,
                    phoneNumber: guest.guest_phone,
                    email: guest.guest_email,
                    gender: guest.guest_title === 'Mr' ? 'Male' : 'Female',
                    identificationType: guest.guest_id_type,
                    identificationNumber: guest.guest_id_number,
                    birthDate: new Date(guest.guest_birthdate),
                    updatedAt: new Date(),
                    updatedBy: user.id,
                  },
                });
              }
            }),
          );
        }

        if (dto.extensionsData.length > 0) {
          if (dto.categoryTrip === TripCategory.TRANSPORTATION) {
            const getData = await tx.tripTransportation.findFirst({
              where: { itineraryTripId: id },
            });

            await Promise.all(
              dto.extensionsData.map(async (data: TransportationDto) => {
                return await tx.tripTransportation.update({
                  where: { id: getData.id },
                  data: {
                    name: data.name,
                    type: data.type,
                    departTerminal: data.departTerminal,
                    departGate: data.departGate,
                    arriveTerminal: data.arriveTerminal,
                    arriveGate: data.arriveGate,
                    seat: data.seat,
                    notes: '-',
                    travelAgencyName: data.travelAgencyName
                      ? data.travelAgencyName
                      : null,

                    travelAgencyPhone: data.travelAgencyPhone
                      ? data.travelAgencyPhone
                      : null,

                    travelAgencyEmail: data.travelAgencyEmail
                      ? data.travelAgencyEmail
                      : null,

                    travelAgencyCode: data.travelAgencyConfirmationCode
                      ? data.travelAgencyConfirmationCode
                      : null,

                    travelAgencyContactName: data.travelAgencyContactName
                      ? data.travelAgencyContactName
                      : null,

                    travelAgencyUrl: data.travelAgencyUrl
                      ? data.travelAgencyUrl
                      : null,

                    updatedAt: new Date(),
                    updatedBy: user.id,
                  },
                });
              }),
            );
          }

          if (dto.categoryTrip === TripCategory.LODGING) {
            const getData = await tx.tripAccomodation.findFirst({
              where: { itineraryTripId: id },
            });

            await Promise.all(
              dto.extensionsData.map(async (data: LodgingDto) => {
                return await tx.tripAccomodation.update({
                  where: { id: getData.id },
                  data: {
                    name: data.name,
                    type: data.type,
                    checkIn: new Date(data.checkIn),
                    checkOut: new Date(data.checkOut),
                    address: data.address,
                    roomNumber: data.roomNumber,
                    notes: data.notes,
                    travelAgencyName: data.travelAgencyName
                      ? data.travelAgencyName
                      : null,

                    travelAgencyPhone: data.travelAgencyPhone
                      ? data.travelAgencyPhone
                      : null,

                    travelAgencyEmail: data.travelAgencyEmail
                      ? data.travelAgencyEmail
                      : null,

                    travelAgencyCode: data.travelAgencyConfirmationCode
                      ? data.travelAgencyConfirmationCode
                      : null,

                    travelAgencyContactName: data.travelAgencyContactName
                      ? data.travelAgencyContactName
                      : null,

                    travelAgencyUrl: data.travelAgencyUrl
                      ? data.travelAgencyUrl
                      : null,

                    updatedAt: new Date(),
                    updatedBy: user.id,
                  },
                });
              }),
            );
          }

          if (dto.categoryTrip === TripCategory.ACTIVITIES) {
            const getData = await tx.tripAttraction.findFirst({
              where: { itineraryTripId: id },
            });

            await Promise.all(
              dto.extensionsData.map(async (data: ActivitiesDto) => {
                return await tx.tripAttraction.update({
                  where: { id: getData.id },
                  data: {
                    name: data.name,
                    type: data.type,
                    address: data.address,
                    currency: data.currency,
                    price: data.price,
                    notes: data.notes,
                    travelAgencyName: data.travelAgencyName
                      ? data.travelAgencyName
                      : null,

                    travelAgencyPhone: data.travelAgencyPhone
                      ? data.travelAgencyPhone
                      : null,

                    travelAgencyEmail: data.travelAgencyEmail
                      ? data.travelAgencyEmail
                      : null,

                    travelAgencyCode: data.travelAgencyConfirmationCode
                      ? data.travelAgencyConfirmationCode
                      : null,

                    travelAgencyContactName: data.travelAgencyContactName
                      ? data.travelAgencyContactName
                      : null,

                    travelAgencyUrl: data.travelAgencyUrl
                      ? data.travelAgencyUrl
                      : null,

                    updatedAt: new Date(),
                    updatedBy: user.id,
                  },
                });
              }),
            );
          }

          if (dto.categoryTrip === TripCategory.CULINARY) {
            const getData = await tx.tripCulinary.findFirst({
              where: { itineraryTripId: id },
            });

            await Promise.all(
              dto.extensionsData.map(async (data: CulinaryDto) => {
                return await tx.tripCulinary.update({
                  where: { id: getData.id },
                  data: {
                    name: data.name,
                    type: data.type,
                    address: data.address,
                    currency: data.currency,
                    price: data.price,
                    notes: data.notes,
                    travelAgencyName: data.travelAgencyName
                      ? data.travelAgencyName
                      : null,

                    travelAgencyPhone: data.travelAgencyPhone
                      ? data.travelAgencyPhone
                      : null,

                    travelAgencyEmail: data.travelAgencyEmail
                      ? data.travelAgencyEmail
                      : null,

                    travelAgencyCode: data.travelAgencyConfirmationCode
                      ? data.travelAgencyConfirmationCode
                      : null,

                    travelAgencyContactName: data.travelAgencyContactName
                      ? data.travelAgencyContactName
                      : null,

                    travelAgencyUrl: data.travelAgencyUrl
                      ? data.travelAgencyUrl
                      : null,

                    updatedAt: new Date(),
                    updatedBy: user.id,
                  },
                });
              }),
            );
          }
        }

        if (dto.attachmentTrip.length > 0) {
          /** run this when trip files is updated with new ones */
          const checkOldFiles = await tx.tripAttachment.findMany({
            where: { itineraryTripId: id },
          });

          if (checkOldFiles.length > 0) {
            await tx.tripAttachment.deleteMany({
              where: {
                itineraryTripId: id,
              },
            });
          }

          await Promise.all(
            dto.attachmentTrip.map(async (file) => {
              return await tx.tripAttachment.create({
                data: {
                  itineraryTripId: id,
                  name: file.name,
                  url: file.url,
                  notes: '-',
                  createdAt: new Date(),
                  createdBy: user.id,
                },
              });
            }),
          );
        } else {
          /** run this when trip has file before but deleted by user. */
          const checkTripFiles = await tx.tripAttachment.findMany({
            where: {
              itineraryTripId: id,
            },
            select: {
              id: true,
              name: true,
              url: true,
            },
          });

          if (checkTripFiles.length > 0) {
            /** only delete on database, because on ftp already deleted with deleteFile function below */
            await tx.tripAttachment.deleteMany({
              where: {
                itineraryTripId: id,
              },
            });
          }
        }
      });

      return serviceData(
        messages.eng.itinerary['update-trip-success'],
        HttpStatus.CREATED,
      );
    } catch (error) {
      return errorHandler(messages.eng.itinerary['update-trip-fail'], error);
    }
  }

  async uploadFile(dto: UploadFileDto, user: User) {
    const MAX_FILE_SIZE_MB = 2;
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

    console.log(dto.name);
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

  async readItinerary(id: string) {
    try {
      const find = await this.prisma.itinerary.findUnique({ where: { id } });

      if (!find) {
        return serviceData(
          messages.eng.itinerary['read-itinerary-fail'],
          HttpStatus.NOT_FOUND,
          { message: 'Itinerary not found...' },
        );
      }

      const updateView = await this.prisma.itinerary.update({
        where: { id },
        data: {
          totalViews: { increment: 1 },
        },
      });

      return serviceData(
        messages.eng.itinerary['read-itinerary-success'],
        HttpStatus.OK,
      );
    } catch (error) {
      return errorHandler(messages.eng.itinerary['read-itinerary-fail'], error);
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
