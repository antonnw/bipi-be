import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class ActivitiesDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  type: string;

  @IsNotEmpty()
  @IsString()
  currency: string;

  @IsNotEmpty()
  @IsString()
  price: string;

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
