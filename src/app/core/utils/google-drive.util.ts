export function extractGoogleDriveFileId(url: string): string {
  if (!url) {
    return '';
  }

  const fileMatch = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  const openMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return fileMatch?.[1] ?? openMatch?.[1] ?? '';
}

export function toGoogleDriveEmbedUrl(url: string): string {
  if (!url) {
    return '';
  }

  const fileId = extractGoogleDriveFileId(url);

  return fileId ? `https://drive.google.com/file/d/${fileId}/preview` : url;
}

export function toGoogleDriveThumbnailUrl(url: string): string {
  const fileId = extractGoogleDriveFileId(url);
  return fileId ? `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000` : '';
}
