import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class TokenReset {
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
