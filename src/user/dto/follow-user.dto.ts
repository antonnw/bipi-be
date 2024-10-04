import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class FollowUserDTO {
  @IsString()
  @IsNotEmpty()
  targetUserId: string;

  @IsString()
  @IsOptional()
  targetUsername: string;
}
