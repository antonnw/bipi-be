export const Constants: any = {
  FTP_ASSET_HOST: process.env.FTP_ASSET_HOST,
  FTP_ASSET_USER: process.env.FTP_ASSET_USER,
  FTP_ASSET_PASSWORD: process.env.FTP_ASSET_PASSWORD,
  FTP_ASSET_DOMAIN: process.env.FTP_ASSET_DOMAIN,

  TRANSACTION_MAX_WAIT: 5000, // default: 2000
  TRANSACTION_TIMEOUT: 500000, // default: 5000

  FALLBACK_IMAGE_ARTICLE:
    // 'https://www.shutterstock.com/image-vector/default-ui-image-placeholder-wireframes-600nw-1037719192.jpg',
    'https://www.fivebranches.edu/wp-content/uploads/2021/08/default-image.jpg',
};
