import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Buffer } from 'buffer';
import * as moment from 'moment';
import * as fs from 'fs';
import { randomString } from 'src/common/utils';

@Injectable()
export class FileHandlerService {
  handleAssetUpload(base64: string, path: string, filename: string): string {
    if (!fs.existsSync(path)) {
      throw new InternalServerErrorException(
        `Can't generate file, the '${path}' directory does not exist`,
      );
    } else {
      const timestamp =
        moment().utc().format('YYYYMMDDHHmmss') + randomString(6, true);

      // if filename is already include timestamp then remove it
      filename = filename.replace(/\d{20}____/, '');

      let storedName = `${timestamp}____${filename}`;

      // remove space from storedName
      storedName = storedName.replace(/\s/g, '');

      // modify string of "data:image/jpeg;base64,loremipsum" to loremipsum
      let formattedBase64 = base64;
      // remove characters from left until found coma
      formattedBase64 = formattedBase64.replace(/^.*?,/, '');

      const buff = Buffer.from(formattedBase64, 'base64');

      fs.writeFileSync(path + storedName, buff);

      return storedName;
    }
  }

  moveAssetFile(path: string, filename: string, isDelete = false) {
    const oldDir = path + filename;
    const newDir = `${path}/${isDelete && 'deleted/'}`;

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
    if (!fs.existsSync(path)) {
      console.warn(`Cannot delete the '${path}' directory does not exist`);
    } else {
      fs.unlinkSync(path);
    }
  }
}
