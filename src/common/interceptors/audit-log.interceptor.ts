import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { LoggerService } from 'src/logger/logger.service';

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(private readonly loggerService: LoggerService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const httpContext = context.switchToHttp();
    const request = httpContext.getRequest();
    const response = httpContext.getResponse();

    const className = context.getClass().name;
    const handlerName = context.getHandler().name;
    const moduleName = className.replace('Controller', '');

    return next.handle().pipe(
      map(async (serviceData) => {
        if (serviceData && serviceData.res && serviceData.activity) {
          const user = request.user;

          // Log transaction to database
          await this.loggerService.logToDatabase(
            request,
            serviceData.res,
            serviceData.activity,
            moduleName,
            handlerName,
            serviceData['errorNotes'],
            user,
          );

          // Dynamically set HTTP status code
          if (serviceData.res.code) {
            response.status(serviceData.res.code);
          }

          // Return only the inner .res body to the client
          return serviceData.res;
        }

        return serviceData;
      }),
    );
  }
}
