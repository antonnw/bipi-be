import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class PostFeedbackDTO {
  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsArray()
  @IsOptional()
  screenshots: { name: string; url: string; notes: string }[];

  @IsString()
  @IsNotEmpty()
  email: string;
}
