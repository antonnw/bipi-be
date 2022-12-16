import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsEmail,
  IsMimeType,
} from 'class-validator';
import { Express } from 'express';
export class UpdateProfileDto {
  @IsOptional()
  @IsMimeType()
  image: Express.Multer.File;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  username: string;

  @IsNotEmpty()
  birthDate: Date;

  @IsString()
  @IsNotEmpty()
  bio: string;

  @IsString()
  @IsNotEmpty()
  occupation: string;
}
