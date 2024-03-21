import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class LodgingDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  type: string;

  @IsNotEmpty()
  @IsDateString()
  checkIn: Date;

  @IsNotEmpty()
  @IsDateString()
  checkOut: Date;

  @IsNotEmpty()
  @IsString()
  roomNumber: string;

  @IsNotEmpty()
  @IsString()
  address: string;

  @IsNotEmpty()
  @IsString()
  notes: string;

  @IsOptional()
  @IsString()
  travelAgencyName: string;

  @IsOptional()
  @IsString()
  travelAgencyPhone: string;

  @IsOptional()
  @IsString()
  travelAgencyEmail: string;

  @IsOptional()
  @IsString()
  travelAgencyContactName: string;

  @IsOptional()
  @IsString()
  travelAgencyConfirmationCode: string;

  @IsOptional()
  @IsString()
  travelAgencyUrl: string;
}
