import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsEmail,
  IsObject,
} from 'class-validator';
export class UpdateProfileDto {
  @IsOptional()
  @IsObject()
  image: { filename: string; base64: string };

  @IsString()
  @IsNotEmpty()
  countryId: string;

  @IsString()
  @IsNotEmpty()
  provinceId: string;

  @IsString()
  @IsNotEmpty()
  cityId: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  gender: string;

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
