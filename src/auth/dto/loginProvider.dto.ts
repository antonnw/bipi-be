import { IsString } from 'class-validator';

export class LoginProviderDto {
  @IsString()
  email: string;

  @IsString()
  provider: string;

  @IsString()
  providerId: string;

  @IsString()
  name: string;

  @IsString()
  username: string;

  @IsString()
  photo: string;
}
