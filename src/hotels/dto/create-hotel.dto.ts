import {
  IsNotEmpty,
  IsString,
  IsObject,
  IsNotEmptyObject,
  IsOptional,
  IsNumber,
} from 'class-validator';

export class CreateHotelDto {
  // Create Merchant
  @IsString()
  @IsOptional()
  userEmail: string;

  @IsString()
  @IsNotEmpty()
  country: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  phone1: string;

  @IsString()
  @IsOptional()
  phone2: string;

  @IsString()
  @IsOptional()
  phone3: string;

  @IsString()
  @IsNotEmpty()
  npwp: string;

  @IsString()
  @IsOptional()
  address: string;

  @IsString()
  @IsOptional()
  zipCode: string;

  @IsObject()
  @IsNotEmptyObject()
  @IsNotEmpty()
  image: { filename: string; base64: string };

  @IsString()
  @IsNotEmpty()
  picName: string;

  @IsString()
  @IsNotEmpty()
  picPhone: string;

  @IsString()
  @IsNotEmpty()
  picEmail: string;

  // Create Hotel Merchant

  @IsNumber()
  @IsOptional()
  star: number;

  @IsOptional()
  avgRating: number;

  @IsOptional()
  basePrice: number;
}
