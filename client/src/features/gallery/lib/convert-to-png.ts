import sharp from 'sharp';

export const PNG_CONTENT_TYPE = 'image/png';
export const PNG_EXTENSION = '.png';

export function convertToPng(image: ArrayBuffer): Promise<Buffer> {
  return sharp(Buffer.from(image)).png().toBuffer();
}
