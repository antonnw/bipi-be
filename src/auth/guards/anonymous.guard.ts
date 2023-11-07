import { AuthGuard } from '@nestjs/passport';

export class AnonymousGuard extends AuthGuard('jwt') {
  handleRequest(err, user, info, context) {
    return user;
  }
}
