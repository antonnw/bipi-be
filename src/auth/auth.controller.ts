import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';

import { AuthService } from './auth.service';
import { LoginDto } from './dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @Post('login')
  signin(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('register')
  signup(@Body() dto: LoginDto) {
    return this.authService.register(dto);
  }
}
