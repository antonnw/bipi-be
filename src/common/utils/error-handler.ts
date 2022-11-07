import { HttpStatus } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';

import { serviceData } from './service-data';

export function errorHandler(activity: string, error: any) {
  if (error instanceof PrismaClientKnownRequestError) {
    // error record  not found
    if (error.code === 'P2025') {
      return serviceData(
        activity,
        HttpStatus.NOT_FOUND,
        null,
        error.meta.cause,
      );
    }
  }

  if (error.name == 'NotFoundError') {
    return serviceData(activity, HttpStatus.NOT_FOUND, null, error.message);
  }

  return serviceData(
    activity,
    HttpStatus.INTERNAL_SERVER_ERROR,
    null,
    error.response ? error.response.message : error,
  );
}
