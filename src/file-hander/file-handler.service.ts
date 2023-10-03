import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Buffer } from 'buffer';
import * as moment from 'moment';
import * as fs from 'fs';
import { randomString } from 'src/common/utils';

import { AssetsDirEnum } from 'src/common/enum';
import { Client, FTPError } from 'basic-ftp';
import { Constants } from 'src/common/utils';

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

  async connectToFTP(): Promise<Client> {
    const client = new Client();
    client.ftp.verbose = true;

    const ftpConfig = {
      host: Constants.FTP_ASSET_HOST,
      user: Constants.FTP_ASSET_USER,
      password: Constants.FTP_ASSET_PASSWORD,
    };

    await client.access(ftpConfig);
    return client;
  }

  async uploadAssetFTP(
    uploadedFileName: string,
    imagePath: string,
    remotePath: string,
  ) {
    const client = await this.connectToFTP();

    try {
      // Log progress for any transfer from now on.
      // client.trackProgress((info) => {
      //   console.log('File', info.name);
      //   console.log('Type', info.type);
      //   console.log('Transferred', info.bytes);
      //   console.log('Transferred Overall', info.bytesOverall);
      // });

      const resUpload = await client.uploadFrom(
        imagePath + uploadedFileName,
        remotePath + uploadedFileName,
      );

      client.trackProgress();
      client.close();
      // return resUpload;
      return { success: true, response: resUpload };
    } catch (error) {
      console.error('Error uploading file:', error);
      // throw new Error('Failed to upload file');
      return { success: false, error: error.message };
    }
  }

  async removeAssetFTP(path: string) {
    const client = await this.connectToFTP();

    try {
      const resRemove = await client.remove(path);
      client.close();
      return resRemove;
    } catch (error) {
      console.error('Error removing file:', error);
      throw new Error('Failed to remove file');
    }
  }

  async moveAssetFTP(sourcePath: string, fileName: string, isDelete = false) {
    const destinationPath = `${sourcePath}${
      isDelete && AssetsDirEnum.DELETED_FOLDER_FTP
    }`;
    const client = await this.connectToFTP();
    try {
      const resMoveFile = await client.rename(
        sourcePath + fileName,
        destinationPath + fileName,
      );
      console.log(resMoveFile);
      client.close();
      return resMoveFile;
    } catch (error) {
      console.error('Error moving file:', error);
      throw new Error('Failed to move file');
    }
  }

  async checkAssetFTPExist(path: string) {
    const client = await this.connectToFTP();
    try {
      const resCheckIfExist = await client.size(path);

      client.close();
      return resCheckIfExist >= 0;
    } catch (error) {
      if (error instanceof FTPError && error.code === 550) {
        return false; // Jika error adalah "FTPError: 550", file tidak ada di server FTP
      }
    }
  }
}
