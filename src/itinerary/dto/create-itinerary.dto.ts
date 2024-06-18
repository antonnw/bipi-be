import {
  IsNotEmpty,
  IsString,
  IsArray,
  IsOptional,
  IsObject,
} from 'class-validator';

import { CreateTripDto } from './';

export class CreateItineraryDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  startDate: Date;

  @IsNotEmpty()
  endDate: Date;

  @IsOptional()
  @IsArray()
  trips: CreateTripDto[];

  @IsOptional()
  @IsString()
  color: string;

  @IsOptional()
  @IsString()
  destinationCountry: string;

  @IsOptional()
  @IsObject()
  thumbnail: { name: string; base64: string };
}
