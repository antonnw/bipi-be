import {
  IsBoolean,
  IsNotEmpty,
  IsString,
  IsArray,
  IsObject,
  IsNotEmptyObject,
  IsOptional,
  IsInt,
  IsDateString,
} from 'class-validator';

import { GuestTripDto, LodgingDto, TransportationDto } from './';
import { AttachmentTripDto } from './attachment-trip.dto';

export class CreateTripDto {
  @IsNotEmpty()
  @IsString()
  itineraryId: string;

  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsString()
  subtitle: string;

  @IsNotEmpty()
  @IsDateString()
  startDate: Date;

  @IsNotEmpty()
  @IsString()
  startDateTimezone: string;

  @IsNotEmpty()
  @IsDateString()
  endDate: Date;

  @IsNotEmpty()
  @IsString()
  endDateTimezone: string;

  @IsNotEmpty()
  @IsString()
  categoryTrip: string;

  @IsNotEmpty()
  @IsString()
  color: string;

  @IsNotEmpty()
  @IsInt()
  totalGuest: number;

  @IsOptional()
  @IsString()
  notes: string;

  @IsOptional()
  @IsString()
  attachment: string;

  @IsArray()
  @IsNotEmpty()
  guestTrip: GuestTripDto[];

  @IsArray()
  @IsNotEmpty()
  extensionsData: any[];

  @IsArray()
  @IsNotEmpty()
  attachmentTrip: AttachmentTripDto[];
}
