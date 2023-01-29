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
  image: { filename: string; base64: string; imageCaption: string };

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
