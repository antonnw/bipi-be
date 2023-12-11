export function getFileName(url: string) {
  const matches = url.match(/\/([^/]+)$/);

  if (matches) {
    const fileNameWithExtension = matches[1];
    return fileNameWithExtension;
  }
  return '';
}

export function getUsername(username: string) {
  if (username.includes('@')) {
    const splitedUsername = username.split('@');
    const firstParts = splitedUsername[0];

    return firstParts.length > 5 ? firstParts.substring(0, 5) : firstParts;
  } else {
    return username.length > 5 ? username.substring(0, 5) : username;
  }
}

export function removeSpecialCharacters(filename: string) {
  // Menghilangkan semua karakter khusus menggunakan ekspresi reguler
  const cleanedFilename = filename.replace(/[^\w\s.]/g, '');

  // Memisahkan nama file dan ekstensi
  const dotIndex = cleanedFilename.lastIndexOf('.');
  const namePart = cleanedFilename.slice(0, dotIndex).replace(/\./g, '');
  const extensionPart = cleanedFilename.slice(dotIndex);

  return { namePart, extensionPart };
}
