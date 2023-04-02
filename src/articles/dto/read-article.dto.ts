import { IsNotEmpty, IsString } from 'class-validator';

export class ReadArticleDto {
  @IsString()
  @IsNotEmpty()
  userId: string;
}
