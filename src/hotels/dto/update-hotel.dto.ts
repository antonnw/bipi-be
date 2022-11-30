import { OmitType } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

import { CreateHotelDto } from './create-hotel.dto';

export class UpdateHotelDto extends OmitType(CreateHotelDto, [
  'image',
  'userEmail',
] as const) {
  @IsObject()
  @IsOptional()
  image?: { filename: string; base64: string };

  @IsString()
  @IsOptional()
  userEmail?: string;
}
