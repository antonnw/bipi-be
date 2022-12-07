import { OmitType } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

import { CreateTourismDto } from './create-tourism.dto';

export class UpdateTourismDto extends OmitType(CreateTourismDto, [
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
