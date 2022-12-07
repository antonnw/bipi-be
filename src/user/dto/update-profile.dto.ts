import {
  IsBoolean,
  IsNotEmpty,
  IsObject,
  IsNotEmptyObject,
  IsString,
  IsEmail,
  IsDate,
} from 'class-validator';

export class UpdateProfileDto {
  @IsObject()
  @IsNotEmpty()
  @IsNotEmptyObject()
  image: { filename: string; base64: string };

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  username: string;

  @IsDate()
  @IsNotEmpty()
  birthDate: Date;

  @IsString()
  @IsNotEmpty()
  bio: string;
}
