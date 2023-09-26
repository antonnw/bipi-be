export function getFileName(url: string) {
  const matches = url.match(/\/([^/]+)$/);

  if (matches) {
    const fileNameWithExtension = matches[1];
    return fileNameWithExtension;
  }
  return '';
}
