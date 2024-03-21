import { IsNotEmpty, IsString, IsArray, IsOptional } from 'class-validator';

import { CreateTripDto } from './';

export class CreateItineraryDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  startDate: Date;

  @IsNotEmpty()
  endDate: Date;

  // @IsNotEmpty()
  @IsOptional()
  @IsArray()
  trips: CreateTripDto[];

  @IsOptional()
  @IsString()
  color: string;

  @IsOptional()
  @IsString()
  destinationCountry: string;
}
