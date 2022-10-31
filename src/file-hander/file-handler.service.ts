import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Buffer } from 'buffer';
import * as moment from 'moment';
import * as fs from 'fs';

@Injectable()
export class FileHandlerService {
  handleAssetUpload(base64: string, path: string, filename: string): string {
    const dir = `assets/${path}`;

    if (!fs.existsSync(dir)) {
      throw new InternalServerErrorException(
        `Can't generate file, the '${dir}' directory does not exist`,
      );
    } else {
      const timestamp = moment().utc().format('YYYYMMDDHHmmss');

      const storedName = `${timestamp}_${filename}`;
      const buff = Buffer.from(base64, 'base64');

      fs.writeFileSync(dir + storedName, buff);

      return storedName;
    }
  }

  // 'images/banners'
  moveAssetFile(path: string, filename: string, isDelete = false) {
    const oldDir = 'assets/' + path + filename;
    const newDir = `assets/${path}/${isDelete && 'deleted/'}`;

    if (!fs.existsSync(oldDir)) {
      throw new InternalServerErrorException(
        `Can't move file, the old '${oldDir}' directory does not exist`,
      );
    } else if (!fs.existsSync(newDir)) {
      throw new InternalServerErrorException(
        `Can't move file, the new '${newDir}' directory does not exist`,
      );
    } else {
      fs.renameSync(oldDir, newDir + filename);
    }
  }

  deleteAssetFile(path: string) {
    const dir = `assets/${path}`;

    if (!fs.existsSync(dir)) {
      throw new InternalServerErrorException(
        `Can't move file, the old '${dir}' directory does not exist`,
      );
    } else {
      fs.unlinkSync(dir);
    }
  }
}
