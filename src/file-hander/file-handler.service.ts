import { Injectable, NotFoundException } from '@nestjs/common';
import { Buffer } from 'buffer';
import * as moment from 'moment';
import * as fs from 'fs';

@Injectable()
export class FileHandlerService {
  handleFileUpload(file: string, path: string, name: string): string {
    const dir = `assets/${path}`;

    if (!fs.existsSync(dir)) {
      throw new NotFoundException(
        `Can't generate file, the '${dir}' directory does not exist`,
      );
    } else {
      const timestamp = moment().utc().format('YYYYMMDDHHmmss');

      const storedName = `${timestamp}_${name}`;
      const buff = Buffer.from(file, 'base64');

      fs.writeFileSync(dir + storedName, buff);

      return path + storedName;
    }
  }

  deleteFile(path: string) {
    const dir = `assets/${path}`;
    if (!fs.existsSync(dir)) {
      throw new NotFoundException(
        `Can't delete file, the file in '${path}' does not exist`,
      );
    } else {
      fs.unlinkSync(dir);
    }
  }
}
